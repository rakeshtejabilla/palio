import * as nodeCluster from 'cluster';
import * as fs from 'fs';
import * as os from 'os';
import { Logger } from '@nestjs/common';

/**
 * Several backend processes on one server, so every CPU is used.
 *
 * BACKEND_WORKERS sets how many: "auto" (default) = one per CPU this container
 * may use, or a number such as 2. The school (local) server always runs one
 * process: its sync timers must not run twice.
 *
 * The main process only starts and watches the worker processes; the workers
 * share port 3502 and answer the requests. Work that must happen once (the
 * daily backup, logouts, the backup lock) is shared through Redis.
 */
// (no esModuleInterop here, so take the module object itself)
const cluster = ((nodeCluster as any).default ?? nodeCluster) as import('cluster').Cluster;
const logger = new Logger('Cluster');
const RESTART_ALL = 'palio:restart-all';

/** CPUs this container may use (a Docker CPU limit counts, not the host's CPUs) */
function cpuLimit(): number {
  const cpus = (os as any).availableParallelism?.() ?? os.cpus().length;
  const read = (file: string) => fs.readFileSync(file, 'utf8').trim();
  let quota = NaN;
  let period = NaN;
  try {
    // cgroup v2 (e.g. recent Ubuntu): "200000 100000" or "max 100000"
    [quota, period] = read('/sys/fs/cgroup/cpu.max').split(/\s+/).map(Number);
  } catch {
    try {
      // cgroup v1: quota is -1 when there is no limit
      quota = Number(read('/sys/fs/cgroup/cpu/cpu.cfs_quota_us'));
      period = Number(read('/sys/fs/cgroup/cpu/cpu.cfs_period_us'));
    } catch {
      /* not limited, or not Linux */
    }
  }
  if (quota > 0 && period > 0) return Math.max(1, Math.min(cpus, Math.floor(quota / period)));
  return cpus;
}

export function workerCount(): number {
  if (process.env.IS_LOCAL_SERVER === 'true') return 1;
  const setting = (process.env.BACKEND_WORKERS || 'auto').trim().toLowerCase();
  const n = setting === 'auto' ? cpuLimit() : parseInt(setting, 10);
  return Number.isFinite(n) ? Math.max(1, Math.min(n, 16)) : 1;
}

export const isWorker = () => cluster.isWorker;

/**
 * Whether this process runs the timed jobs (the daily backup). With several
 * processes exactly one worker is the job runner, chosen by the main process,
 * so this needs neither Redis nor anything else to be up. A single process
 * (and the school server) is always the job runner.
 */
export const isJobRunner = () => !cluster.isWorker || process.env.PALIO_JOB_RUNNER === '1';

/**
 * Restarts the backend cleanly (after a restore). With several processes the
 * main process restarts all of them; with one, the process exits and Docker
 * starts it again (restart: unless-stopped).
 */
export function restartBackend(): void {
  if (cluster.isWorker && process.send) {
    process.send(RESTART_ALL);
    return;
  }
  process.exit(0);
}

/** Main process: starts the workers one after another, then keeps them running */
export function runPrimary(count: number): void {
  logger.log(`Starting ${count} backend processes`);
  let restarting = false;
  let starting = false;
  // Processes stopped on purpose (restart all): not replaced one by one
  const planned = new Set<number>();
  const queue: number[] = [];
  // The one worker that runs the timed jobs; a replacement takes over its role
  let runnerId: number | null = null;

  // One at a time: the first sets up tables and seed data before the others start
  const startNext = () => {
    if (starting || !queue.length) return;
    starting = true;
    queue.shift();
    const runner = runnerId === null;
    const worker = cluster.fork({ PALIO_JOB_RUNNER: runner ? '1' : '0' });
    if (runner) {
      runnerId = worker.id;
      logger.log(`Backend process ${worker.process.pid} runs the timed jobs (daily backup)`);
    }
    const done = () => {
      starting = false;
      worker.removeListener('exit', done);
      startNext();
    };
    worker.once('listening', done);
    worker.once('exit', done);
  };
  const start = (n: number) => {
    for (let i = 0; i < n; i++) queue.push(i);
    startNext();
  };

  cluster.on('message', (_worker, msg) => {
    if (msg !== RESTART_ALL || restarting) return;
    restarting = true;
    logger.warn('Restarting all backend processes...');
    const workers = Object.values(cluster.workers ?? {});
    let left = workers.length;
    for (const w of workers) {
      if (w) planned.add(w.id);
      if (w && w.id === runnerId) runnerId = null;
      w?.once('exit', () => {
        if (--left === 0) {
          restarting = false;
          start(count);
        }
      });
      w?.kill();
    }
  });

  cluster.on('exit', (worker, code, signal) => {
    if (worker.id === runnerId) runnerId = null; // its replacement takes over
    if (planned.delete(worker.id) || restarting) return;
    logger.warn(`Backend process ${worker.process.pid} stopped (${signal || code}); starting a new one`);
    setTimeout(() => start(1), 1000);
  });

  start(count);
}
