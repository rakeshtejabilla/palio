import {axiosInstance} from "../middleware";

const chatServiceAPI = async (payload) => {
  try {
    return await axiosInstance.post("/chat", payload);
  } catch (e) {
    throw e;
  }
};

const chatHistoryAPI = async (payload) => {
    try {
      return await axiosInstance.get("/history", payload);
    } catch (e) {
      throw e;
    }
  };

export const chatService = {
  chatServiceAPI,
  chatHistoryAPI
};
