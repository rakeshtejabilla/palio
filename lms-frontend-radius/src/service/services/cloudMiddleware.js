import axios from "axios";

const baseUrl = import.meta.env;

export const resolvePostApi = async (URL, query) => {
  try {
    const {
      data: { data: response, errors },
    } = await axios.post(baseUrl.VITE_LLM_BACKEND_BASE_URL, { query });

    return response;
  } catch ({ message }) {
    throw { message };
  }
};
export const resolvePostApiWithHeaders = async (query, Token) => {
  const config = { headers: { Authorization: `Bearer ${Token}` } };
  const {
    data: { data: response, errors },
  } = await axios.post(baseUrl.VITE_LLM_CLOUD_BACKEND_BASE_URL, { query }, config);

  return response;
};

export const cloudAxiosInstance = axios.create({
  baseURL: baseUrl.VITE_LLM_CLOUD_BACKEND_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  crossdomain: true,
});

cloudAxiosInstance.interceptors.request.use(
  (config) => {
    const storedToken = window.localStorage.getItem("token");
    if (storedToken) {
      config.headers["Authorization"] = `Bearer ${storedToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

cloudAxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      return Promise.reject(error.response);
    }
    return Promise.reject(error);
  }
);
