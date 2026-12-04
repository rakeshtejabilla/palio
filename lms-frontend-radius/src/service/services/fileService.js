import axios from "axios";
const baseUrl = import.meta.env;

const getAuthToken = () => window.localStorage.getItem("token") || "";

// REST API instance for file endpoints
const restApiInstance = axios.create({
  baseURL: baseUrl.VITE_LLM_BACKEND_FETCH_BASE_URL,
  headers: {
    "Content-Type": "multipart/form-data",
  },
});

restApiInstance.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const uploadFileApi = async (formData) => {
  const { data } = await restApiInstance.post(
    "/files/upload",
    formData,
    {
      headers: {
        Authorization: `Bearer ${getAuthToken()}`,
      },
    }
  );
  return data;
};

export const getFilesApi = async ({ sub_topic_id, deep_topic_id, action_type }) => {
  const { data } = await restApiInstance.get(
    "/files",
    {
      params: { sub_topic_id, deep_topic_id, action_type },
      headers: {
        Authorization: `Bearer ${getAuthToken()}`,
      },
    }
  );
  return data;
};

// View file by opening the backend stream endpoint
export const viewFileApi = async ({ sub_topic_id, deep_topic_id, action_type, filename }) => {
  const token = getAuthToken();
  const url = `${baseUrl.VITE_LLM_BACKEND_FETCH_BASE_URL}/files/view?sub_topic_id=${sub_topic_id}&deep_topic_id=${deep_topic_id}&action_type=${action_type}&filename=${filename}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) throw new Error('Unable to fetch file');
  const blob = await response.blob();
  return window.URL.createObjectURL(blob);
};

// Delete file API
export const deleteFileApi = async ({ sub_topic_id, deep_topic_id, action_type, filename }) => {
  const { data } = await restApiInstance.post(
    '/files/delete',
    { sub_topic_id, deep_topic_id, action_type, filename },
    {
      headers: {
        Authorization: `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return data;
};
