import { cloudAxiosInstance } from "../cloudMiddleware";
import {
  getAllSchoolsQuery,
  createSchoolQuery,
  updateSchoolQuery,
  deleteSchoolQuery,
} from "../../queries/cloudSchoolQuery";

export const getAllSchoolsAPI = async () => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: getAllSchoolsQuery(),
  });
  return data;
};

export const createSchoolAPI = async (name) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: createSchoolQuery(name),
  });
  return data;
};

export const updateSchoolAPI = async (id, name) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: updateSchoolQuery(id, name),
  });
  return data;
};

export const deleteSchoolAPI = async (id) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: deleteSchoolQuery(id),
  });
  return data;
};
