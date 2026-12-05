import { axiosInstance } from "../middleware";
import {
  getAllSubjectsByClassIdQuery,
  getAllSubjectsQuery,
  getSubjectsByUserEnrolledClassesQuery,
} from "../queries/localSubjectsPalioManagementQuery";

const baseUrl = import.meta.env;

let accessToken = window.localStorage.getItem("token");

export const getAllSubjectsApi = async () => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getAllSubjectsQuery(),
      },
      {
        headers: {
          Authorization: `Bearer ${window.localStorage.getItem("token")}`,
        },
      }
    );
    return data;
  } catch (error) {
    throw error;
  }
};


export const getAllSubjectsByClassIdApi = async (topic_id) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getAllSubjectsByClassIdQuery(topic_id),
      },
      {
        headers: {
          Authorization: `Bearer ${window.localStorage.getItem("token")}`,
        },
      }
    );
    return data;
  } catch (error) {
    throw error;
  }
};

export const getSubjectsByUserEnrolledClassesApi = async (
  userId
) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getSubjectsByUserEnrolledClassesQuery(userId),
      },
      {
        headers: {
          Authorization: `Bearer ${window.localStorage.getItem("token")}`,
        },
      }
    );
    return data;
  } catch (error) {
    throw error;
  }
};