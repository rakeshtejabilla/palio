import { jwtDecode } from "jwt-decode";

export const getCurrentUser = () => {
  const token = window.localStorage.getItem("token"); 
  let userInfo = null;
  if (token) {
    try {
      userInfo = jwtDecode(token);;
    } catch (e) {
      userInfo = null;
    }
  }
  return { ...userInfo };
};
