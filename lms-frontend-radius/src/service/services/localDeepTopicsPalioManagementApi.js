import { axiosInstance } from "../middleware";
import {
  assignDeepTopicToUserQuery,
  getAllDeepTopicsBySubTopicIdQuery,
  getEnrolledUsersByDeepTopicIdQuery,
} from "../queries/localDeepTopicsPalioManagementQuery";

const baseUrl = import.meta.env;

let accessToken = window.localStorage.getItem("token");

export const getAllDeepTopicsBySubTopicIdApi = async (subTopicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getAllDeepTopicsBySubTopicIdQuery(subTopicId),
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

export const getEnrolledUsersByDeepTopicIdApi = async (deepTopicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getEnrolledUsersByDeepTopicIdQuery(deepTopicId),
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

export const assignDeepTopicToUserApi = async (userId, deepTopicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: assignDeepTopicToUserQuery(userId, deepTopicId),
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
