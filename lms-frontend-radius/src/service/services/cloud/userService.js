import { cloudAxiosInstance } from "../cloudMiddleware";
import {
  createSchoolAdminQuery,
  cloudUsersQueryByRole,
  cloudAllUsersQuery,
  cloudLogoutQuery,
  getStudentsQuery,
  getStudentAnalysisQuery,
} from "../../queries/cloudUserQuery";
import { cloudLoginQuery } from "../../queries/cloudAuthQuery";

export const getAllUsersAPI = async () => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: cloudAllUsersQuery(),
  });
  return data;
};

export const getAllAdminUserAPI = async () => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: cloudUsersQueryByRole("admin"),
  });
  return data;
};

export const createSchoolAdminAPI = async (payload) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: createSchoolAdminQuery(payload),
  });
  return data;
};

export const cloudUserLogoutAPI = async () => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: cloudLogoutQuery(),
  });
  return data;
};

export const loginCloudUserAPI = async (payload) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: cloudLoginQuery(payload),
  });
  return data;
};

export const getStudentsAPI = async (filters) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: getStudentsQuery(filters),
  });
  return data;
};

export const getStudentAnalysisAPI = async (userId) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: getStudentAnalysisQuery(userId),
  });
  return data;
};

export const createCloudUserAPI = async ({ email, password, first_name, last_name, role_name, school_id }) => {
  const schoolArg = school_id ? `, school_id: "${school_id}"` : "";
  const query = `
    mutation {
      createCloudUser(
        email: "${email}",
        password: "${password}",
        first_name: "${first_name}",
        last_name: "${last_name}",
        role_name: "${role_name}"
        ${schoolArg}
      ) {
        id
        email
        first_name
        last_name
        is_active
        role { id name }
        school { id name }
      }
    }
  `;
  const { data } = await cloudAxiosInstance.post("/", { query });
  return data;
};

export const updateCloudUserStatusAPI = async (id, is_active) => {
  const query = `
    mutation {
      updateCloudUserStatus(id: "${id}", is_active: ${is_active}) {
        id
        is_active
      }
    }
  `;
  const { data } = await cloudAxiosInstance.post("/", { query });
  return data;
};

// Returns how many users were deleted
export const deleteCloudUsersAPI = async (ids) => {
  const { data } = await cloudAxiosInstance.post("/", {
    query: `mutation DeleteUsers($ids: [ID!]!) { deleteCloudUsers(ids: $ids) }`,
    variables: { ids },
  });
  if (data?.errors?.length) throw new Error(data.errors[0].message);
  return data.data.deleteCloudUsers;
};

export const deleteCloudUserAPI = async (id) => {
  const query = `
    mutation {
      deleteCloudUser(id: "${id}")
    }
  `;
  const { data } = await cloudAxiosInstance.post("/", { query });
  return data;
};

export const updateCloudUserAPI = async ({ id, first_name, last_name, email, password, role_name, school_id, is_active }) => {
  const args = [`id: "${id}"`];
  if (first_name !== undefined) args.push(`first_name: "${first_name}"`);
  if (last_name !== undefined) args.push(`last_name: "${last_name}"`);
  if (email !== undefined) args.push(`email: "${email}"`);
  if (password) args.push(`password: "${password}"`);
  if (role_name !== undefined) args.push(`role_name: "${role_name}"`);
  if (school_id !== undefined) args.push(school_id ? `school_id: "${school_id}"` : `school_id: ""`);
  if (is_active !== undefined) args.push(`is_active: ${is_active}`);
  const query = `
    mutation {
      updateCloudUser(${args.join(", ")}) {
        id
        email
        first_name
        last_name
        is_active
        role { id name }
        school { id name }
      }
    }
  `;
  const { data } = await cloudAxiosInstance.post("/", { query });
  return data;
};
