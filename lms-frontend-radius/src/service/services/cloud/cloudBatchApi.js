import { cloudAxiosInstance } from "../cloudMiddleware";
import {
  getAllBatchesQuery,
  getAllAcademicYearsQuery,
} from "../../queries/cloudBatchQuery";

export const getAllBatchesAPI = async () => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: getAllBatchesQuery(),
  });
  return data;
};

export const getAllAcademicYearsAPI = async (batchIds) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: getAllAcademicYearsQuery(batchIds),
  });
  return data;
};