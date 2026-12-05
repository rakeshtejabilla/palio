import { axiosInstance } from "../middleware";
import { assignSubTopicToUserQuery, getAllSubTopicsByTopicIDQuery, getEnrolledUsersBySubTopicIdQuery } from "../queries/localSubTopicsPalioManagementQuery";

const baseUrl = import.meta.env;

let accessToken = window.localStorage.getItem("token");

export const getAllSubTopicsByTopicIDApi = async (topicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getAllSubTopicsByTopicIDQuery(topicId),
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

export const getEnrolledUsersBySubjectIdApi = async (topicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getEnrolledUsersBySubjectIdQuery(topicId),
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

export const getEnrolledUsersBySubTopicIdApi = async (subTopicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getEnrolledUsersBySubTopicIdQuery(subTopicId),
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



export const assignSubTopicToUserApi = async (userId, subTopicId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: assignSubTopicToUserQuery(userId, subTopicId),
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