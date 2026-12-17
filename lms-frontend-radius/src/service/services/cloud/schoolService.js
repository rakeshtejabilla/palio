import { cloudAxiosInstance } from "../cloudMiddleware";
import {
  getAllSchoolsQuery,
  createSchoolQuery,
  updateSchoolQuery,
  deleteSchoolQuery,
  setSchoolCloudOnlyQuery,
  getSchoolSyncSummaryQuery,
} from "../../queries/cloudSchoolQuery";

export const getAllSchoolsAPI = async () => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: getAllSchoolsQuery(),
  });
  return data;
};

export const createSchoolAPI = async (name, cloudOnly) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: createSchoolQuery(name, cloudOnly),
  });
  return data;
};

export const updateSchoolAPI = async (id, name) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: updateSchoolQuery(id, name),
  });
  return data;
};

export const setSchoolCloudOnlyAPI = async (id, cloudOnly) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: setSchoolCloudOnlyQuery(id, cloudOnly),
  });
  return data;
};

export const getSchoolSyncSummaryAPI = async (id) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: getSchoolSyncSummaryQuery(id),
  });
  return data;
};

export const deleteSchoolAPI = async (id) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: deleteSchoolQuery(id),
  });
  return data;
};
