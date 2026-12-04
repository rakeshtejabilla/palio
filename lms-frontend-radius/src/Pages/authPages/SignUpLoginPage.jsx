import { useEffect, useState } from "react";
import HeaderComponent from "../../component/header/HeaderComponent";
import styled from "./Login.module.css";
import { Box, Typography } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import LoginComponent from "../../component/authComponents/LoginComponent";
import SignUpComponent from "../../component/authComponents/SignUpComponent";
// import LoginSignUpImg from "../../assets/imgs/loginSignup.png";
import Palio from "../../assets/imgs/Palio.jpeg"
import logo from "../../assets/RadiusLogo.png";

const SignUpLoginPage = () => {
  const location = useLocation();

  const [isLoginPage, setIsLoginPage] = useState(
    location.pathname === "/login" ? true : false
  );

  const navigate = useNavigate();

  const handelSignUpLoginRoute = (value) => {
    setIsLoginPage(value);
    if (value) {
      navigate("/login");
    } else {
      navigate("/signup");
    }
  };

  useEffect(() => {
    setIsLoginPage(location.pathname === "/login");
  }, [location.pathname]);
  
  return (
    <>
      {/* <HeaderComponent position="login" hideTabs={true} /> */}
      <Box className={styled.main_container_login}>
        <Box
          className={styled.login_container}
          sx={{
            width: { xs: "auto", sm: "auto", md: "85%" },
            display: "grid",
            gridTemplateColumns: { xs: "8fr", sm: "8fr", md: "1fr 1fr" },
            boxShadow:3,
          }}
        >
          <Box sx={{ display:{xs:"flex", md:"none"}}} justifyContent="center" paddingY={1} >
            <img src={logo} height="auto" width="220px" />
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px",
              // height:"400px",
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: "600" }}>
              {/* Login */}
              {/* {isLoginPage ? "Login" : "Create Account"} */}
            </Typography>
              <LoginComponent handelSignUpLoginRoute={handelSignUpLoginRoute} />
            {/* {isLoginPage ? (
              <LoginComponent handelSignUpLoginRoute={handelSignUpLoginRoute} />
            ) : (
              <SignUpComponent
                handelSignUpLoginRoute={handelSignUpLoginRoute}
              />
            )} */}
          </Box>
          <Box sx={{ display: { xs: "none", sm: "none", md: "contents" } }}>
            <img src={Palio}  style={{width:"100%",height:"auto"}}/>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default SignUpLoginPage;
