import { axiosInstance } from "../middleware";
import {
  getSyncJobQuery,
  startPullSyncQuery,
  startPushSyncQuery,
} from "../queries/localSyncJobsQuery";

export const startPullSyncApi = async (payload) => {
    if(!payload || payload.length ===0){
      throw new Error("Payload must be a non-empty array of entities to sync.");
    }
    const { data } = await axiosInstance.post(
      "/",
      {
        query: startPullSyncQuery(payload),
      },
    );
    return data;
};

export const startPushSyncApi = async (payload) => {
    if(!payload || payload.length ===0){
      throw new Error("Payload must be a non-empty array of entities to sync.");
    }
    const { data } = await axiosInstance.post(
      "/",
      {
        query: startPushSyncQuery(payload),
      },
    );
    return data;
};

export const getSyncJobApi = async (id) => {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getSyncJobQuery(id),
      },

    );
    return data;
};

/**
 * Poll a sync job until it finishes or `seconds` pass. Returns the last known
 * job, which may still be PENDING/RUNNING.
 */
export const waitForSyncJobApi = async (id, seconds = 25) => {
  let job = null;
  for (let i = 0; id && i < seconds; i++) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    try {
      const res = await getSyncJobApi(id);
      job = res?.data?.getSyncJob || job;
    } catch (e) {
      console.error("Polling error:", e);
    }
    if (job?.status === "COMPLETED" || job?.status === "FAILED") break;
  }
  return job;
};

/**
 * Toast for a job returned by waitForSyncJobApi. On the cloud site the job is
 * run by the school's local server, so it can still be waiting.
 */
export const describeSyncJob = (job, action, isCloudSession) => {
  if (job?.status === "FAILED") {
    return { severity: "error", message: `${action} failed: ${job.error_message || "Unknown error"}` };
  }
  if (job?.status === "COMPLETED") {
    // COMPLETED jobs can still carry errors for individual entities
    return job.error_message
      ? { severity: "error", message: `${action} finished with errors: ${job.error_message}` }
      : { severity: "success", message: `${action} completed successfully!` };
  }
  if (isCloudSession && job?.status !== "RUNNING") {
    return {
      severity: "info",
      message: `${action} request saved. It will run automatically once the school's local server is online and its admin has logged in there.`,
    };
  }
  return { severity: "info", message: `${action} is still running. Please check again in a minute.` };
};
