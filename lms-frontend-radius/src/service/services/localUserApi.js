import axios from "axios";
import { axiosInstance } from "../middleware";
import {
  // allLocalUsersQuery,
  createTeacherQuery,
  createStudentsQuery,
  roleLocalUsersQuery,
  StudentLocalUsersQuery,
  TeacherLocalUsersQuery,
  getStudentsWithEnrollmentsInfoQuery,
  getLocalStudentAnalysisQuery,
  assignTeacherCurriculumQuery,
  assignStudentCurriculumQuery,
  getUserEnrollmentsQuery,
} from "../queries/localUserQuery";

const baseUrl = import.meta.env;

let accessToken = window.localStorage.getItem("token");

export const createTeacherApi = async (payload) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: createTeacherQuery(payload),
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

// export const allLocalUsersApi = async () => {
//   try {
//     const { data } = await axiosInstance.post(
//       "/",
//       {
//         query: allLocalUsersQuery(),
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${window.localStorage.getItem("token")}`,
//         },
//       }
//     );
//     return data;
//   } catch (error) {
//     throw error;
//   }
// };

export const StudentLocalUsersApi = async (role) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: StudentLocalUsersQuery(role),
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

export const roleLocalUsersApi = async (role) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: roleLocalUsersQuery(role),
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

export const TeacherLocalUsersApi = async (role) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: TeacherLocalUsersQuery(role),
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

export const createStudentsApi = async (studentsData) => {
  const { data } = await axiosInstance.post(
    "/",
    {
      query: createStudentsQuery(studentsData),
    },
    {
      headers: {
        Authorization: `Bearer ${window.localStorage.getItem("token")}`,
      },
    }
  );
  return data;
};

export const uploadStudentsCsvApi = async (formData) => {
  // Create a separate axios instance for REST endpoints
  const restApiInstance = axios.create({
    baseURL: baseUrl.VITE_LLM_BACKEND_FETCH_BASE_URL,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  
  const { data } = await restApiInstance.post(
    "/users/upload-csv",
    formData,
    {
      headers: {
        Authorization: `Bearer ${window.localStorage.getItem("token")}`,
      },
    }
  );
  return data;
};


export const getStudentsWithEnrollmentsInfoApi = async (filters) => {
  try {
    const { data } = await axiosInstance.post(
      "/",
      {
        query: getStudentsWithEnrollmentsInfoQuery(filters),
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

export const getLocalStudentAnalysisAPI = async (userId) => {
  const { data } = await axiosInstance.post("/", {
    query: getLocalStudentAnalysisQuery(userId),
  });
  return data;
};

export const assignTeacherCurriculumApi = async (userId, classIds = [], subjectIds = []) => {
  const { data } = await axiosInstance.post("/", {
    query: assignTeacherCurriculumQuery(userId, classIds, subjectIds),
  });
  return data;
};

export const assignStudentCurriculumApi = async (userId, classIds = [], subjectIds = []) => {
  const { data } = await axiosInstance.post("/", {
    query: assignStudentCurriculumQuery(userId, classIds, subjectIds),
  });
  return data;
};

export const getUserEnrollmentsApi = async (userId) => {
  const { data } = await axiosInstance.post("/", {
    query: getUserEnrollmentsQuery(userId),
  });
  return data;
};