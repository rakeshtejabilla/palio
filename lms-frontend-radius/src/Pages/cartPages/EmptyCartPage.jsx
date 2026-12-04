import React from "react";
import { Box, Typography } from "@mui/material";
import styled from "../../Pages/cartPages/CartPage.module.css";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import { useNavigate } from "react-router-dom";

const EmptyCartPage = () => {
  const navigate = useNavigate();
  return (
    <div>
      <HeaderComponent selectedTab={""} hideTabs={false} />
      <div className={styled.cart_page_main_container}>
        <Box
          className={styled.cart_page_container}
          sx={{
            width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
          }}
        >
          <Box sx={{}}>
            <svg
              width="61"
              height="64"
              viewBox="0 0 61 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M43.5415 15.4441C43.5415 8.01928 37.5225 2.00012 30.0976 2.00012C26.5222 1.98509 23.0881 3.39481 20.5545 5.91767C18.021 8.44053 16.5968 11.8687 16.5968 15.4441M43.1143 61.8142H17.1379C7.59619 61.8142 0.276104 58.3678 2.35535 44.4966L4.77639 25.698C6.05812 18.7766 10.473 16.1277 14.3466 16.1277H46.0195C49.9502 16.1277 54.1087 18.976 55.5898 25.698L58.0108 44.4966C59.7767 56.8012 52.656 61.8142 43.1143 61.8142Z"
                stroke="#4a90e2"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M39.3256 29.459H39.1855"
                stroke="#4a90e2"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M21.1837 29.459H21.0405"
                stroke="#4a90e2"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Box>
          <Box sx={{ textAlign: "center" }}>
            <Typography variant="h5" sx={{ fontWeight: "600" }}>
              Your cart is empty
            </Typography>
            <Typography
              variant="p"
              sx={{ fontWeight: "400", color: "#919191", fontSize: "14px" }}
            >
              You have no items in your shopping cart, <br /> Let's go buy
              something!
            </Typography>
          </Box>
          <div onClick={() => navigate("/courses")}>
            <Typography
              variant="p"
              color="primary"
              sx={{
                textDecoration: "underline",
                fontWeight: "500",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              Check all Subjects
            </Typography>
          </div>
        </Box>
      </div>
      <FooterComponent />
    </div>
  );
};

export default EmptyCartPage;
