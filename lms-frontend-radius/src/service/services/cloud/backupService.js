import { cloudAxiosInstance } from "../cloudMiddleware";

const run = async (query) => {
  const { data } = await cloudAxiosInstance.post("/", { query });
  if (data?.errors?.length) {
    throw new Error(data.errors.map((e) => e.message).join("; "));
  }
  return data.data;
};

/** Is backup on, is one running, and the backups in Google Drive (newest first) */
export const getBackupStatusAPI = async () =>
  (await run(`query { cloudBackupStatus { enabled running schedule keep backups } }`)).cloudBackupStatus;

/** Runs one backup now; resolves when it has finished (about a minute) */
export const runBackupNowAPI = async () =>
  (await run(`mutation { triggerCloudBackup { success message fileName deletedOldBackups } }`)).triggerCloudBackup;

/** "palio_cloud_2026-12-22T11-58-09.zip" -> local date and time */
export const backupTime = (fileName) => {
  const m = /palio_cloud_(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})/.exec(fileName || "");
  if (!m) return fileName;
  return new Date(`${m[1]}T${m[2]}:${m[3]}:${m[4]}Z`).toLocaleString();
};
