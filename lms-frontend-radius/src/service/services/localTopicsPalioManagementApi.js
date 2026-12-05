import { axiosInstance } from "../middleware";
import {
  assignTopicToUserQuery,
  getAllTopicsBySubjectIdQuery,
  getAllTopicsQuery,
  getEnrolledUsersBySubjectIdQuery,
  getEnrolledUsersByTopicIdQuery,
} from "../queries/localTopicsPalioManagementQuery";

const baseUrl = import.meta.env;

let accessToken = window.localStorage.getItem("token");

export const getAllTopicsApi = async () => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getAllTopicsQuery(),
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

export const getAllTopicsBySubjectIdApi = async (subjectId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getAllTopicsBySubjectIdQuery(subjectId),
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

export const getEnrolledUsersBySubjectIdApi = async (subjectId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getEnrolledUsersBySubjectIdQuery(subjectId),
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

export const getEnrolledUsersByTopicIdApi = async (topicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getEnrolledUsersByTopicIdQuery(topicId),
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

export const assignTopicToUserApi = async (userId, topicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      { query: assignTopicToUserQuery(userId, topicId) },
      { headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` } }
    );
    return data;
  } catch (error) {
    throw error;
  }
};
