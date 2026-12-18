import { resolvePostApi, axiosInstance } from "../middleware";
import { cloudLoginQuery } from "../queries/cloudAuthQuery";
import { localLoginQuery } from "../queries/localAuthQuery";
import {
  createStudent,
  resendOtp,
  sendOtp,
  verifyOtp,
  createStudentQuery,
  loginUserQuery,
  // createStudentAccountVerificationQuery,
  forgotPasswordQuery,
  verifyAccountQuery,
  resetPasswordQuery,
  getMyAccountQuery,
  updateMyAccountQuery,
} from "../queries/loginService";
import axios from "axios";

const baseUrl = import.meta.env;
export const sendOtpApi = async (phoneNumber) => {
  const response = await resolvePostApi("", sendOtp(phoneNumber));
  return response;
};
export const resendOtpApi = async (phoneNumber) => {
  const response = await resolvePostApi("", resendOtp(phoneNumber));
  return response;
};
export const verifyOtpApi = async (otp, phoneNumber) => {
  const response = await resolvePostApi("", verifyOtp(otp, phoneNumber));
  return response;
};
export const createStudentApi = async (otp, phoneNumber) => {
  const response = await resolvePostApi("", createStudent(otp, phoneNumber));
  return response;
};

export const createStudentAPI = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: createStudentQuery(payload),
    });
    return data;
  } catch (e) {
    throw e;
  }
};

export const forgotPasswordApi = async (payload) => {
  try {
    // console.log(payload, "payload");
    const { data } = await axiosInstance.post("/", {
      query: forgotPasswordQuery(payload),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const verifyAccountApi = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: verifyAccountQuery(payload),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const resetPasswordApi = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: resetPasswordQuery(payload),
    });
    return data;
  } catch (error) {
    throw error;
  }
};

export const getMyAccountApi = async () => {
  const { data } = await axiosInstance.post("/", {
    query: getMyAccountQuery(),
  });
  return data?.data?.getMyAccount;
};

/** Change the logged-in user's own name, phone number or password */
export const updateMyAccountApi = async (input) => {
  const { data } = await axiosInstance.post("/", {
    query: updateMyAccountQuery(),
    variables: { input },
  });
  const token = data?.data?.updateMyAccount?.access_token;
  if (!token) {
    throw new Error(data?.errors?.[0]?.message || "Could not save the changes");
  }
  // The name shown on the pages comes from the token
  window.localStorage.setItem("token", token);
};

export const loginUserAPI = async (payload) => {
  try {
    const { data } = await axiosInstance.post("/", {
      query: localLoginQuery(payload),
    });
    return data;
  } catch (e) {
    throw e;
  }
};
