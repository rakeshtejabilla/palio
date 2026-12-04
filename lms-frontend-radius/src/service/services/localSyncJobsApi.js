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
