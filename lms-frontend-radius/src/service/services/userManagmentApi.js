import { axiosInstance, resolvePostApiWithHeaders } from "../middleware";
import {
  createUserQuery,
  getAllUsersQuery,
  removeUserQuery,
  updateUserQuery,
  updateUserPasswordQuery,
  softDeleteUserQuery,
  updateUserActiveQuery,
  updateUserInactiveQuery,
  updateUserAssignCourseQuery,
} from "../queries/userManagmentService";

// const baseUrl = import.meta.env;

export const getAllUsers = async (role) => {
  // const response = await resolvePostApiWithHeaders(getAllUsersQuery(),"");
  // return response;
  try {
    const { data } = await axiosInstance.post("/", {
      query: getAllUsersQuery(role),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const createUser = async (payload) => {
  // const response = await resolvePostApiWithHeaders(getAllUsersQuery(),"");
  // return response;
  try {
    // if (payload.role === "STUDENT") {
    //   console.log(payload, "api");
    // }
    const { data } = await axiosInstance.post("/", {
      query: createUserQuery(payload),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

// export const createUser = async (payload) => {
//   // const response = await resolvePostApiWithHeaders(getAllUsersQuery(),"");
//   // return response;
//   // console.log(payload);
//   try {
//     const { data } = await axiosInstance.post("/", {
//       query: createUserQuery(payload),
//     });
//     return data;
//   } catch (e) {
//     throw e;
//   }
// };

export const removeUser = async (payload) => {
  // const response = await resolvePostApiWithHeaders(getAllUsersQuery(),"");
  // return response;
  try {
    const { data } = await axiosInstance.post("/", {
      query: removeUserQuery(payload),
    });
    if (data?.errors && data.errors.length > 0) {
      throw new Error(data.errors[0]?.message || "Failed to remove user");
    }
    return data;
  } catch (e) {
    throw e;
  }
};

// Returns how many users were deleted
export const softDeleteUsersApi = async (ids) => {
  const { data } = await axiosInstance.post("/", {
    query: `mutation DeleteUsers($ids: [String!]!) { softDeleteUsers(user_ids: $ids) }`,
    variables: { ids },
  });
  if (data?.errors?.length) {
    throw new Error(data.errors[0]?.message || "Failed to delete users");
  }
  return data.data.softDeleteUsers;
};

export const softDeleteUserApi = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: softDeleteUserQuery(payload),
    });
    if (data?.errors && data.errors.length > 0) {
      throw new Error(data.errors[0]?.message || "Failed to delete user");
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateUser = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: updateUserQuery(payload),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const updateUserAssignCourseApi = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: updateUserAssignCourseQuery(payload),
    });
    return data;
  } catch (e) {
    throw e;
  }
};


export const updateUserActiveApi = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: updateUserActiveQuery(payload),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateUserInactiveApi = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: updateUserInactiveQuery(payload),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const updateUserPasswordApi = async (payload) => {
  try {
    // console.log(payload.confirmPassword);
    const { data } = await axiosInstance.post("/", {
      query: updateUserPasswordQuery(payload),
    });
    if (data?.errors && data.errors.length > 0) {
      throw new Error(data.errors[0]?.message || "Failed to update password");
    }
    return data;
  } catch (e) {
    throw e;
  }
};

// export const generateAssessmentToken = async () => {
//   try {
//     // let accessToken = window.localStorage.getItem("assessment_token");
//     // console.log("api");

//     const response = await axiosInstance.post(
//       // `${baseUrl.VITE_RADIUS_BACKEND_BASE_URL}/auth/token`,
//       'https://exam.radiusedutech.com/api/v1/auth/token',
//       {
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: {
//           "email": "nagamallika.valluru@gmail.com",
//           "password": "reap@2320",
//           "institute": "5fb7d295f213130cb5b8a689",
//         },
//       }
//     );
//     return response.data;
//   } catch (e) {
//     throw e;
//   }
// };
