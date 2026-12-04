import { axiosInstance } from "../middleware";
import { submitAnswersQuery } from "../queries/localModuleQuery";

const baseUrl = import.meta.env;

let accessToken = window.localStorage.getItem("token");

export const submitAnswersApi = async (userId) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: submitAnswersQuery(userId),
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return data;
  } catch (error) {
    throw error;
  }
};