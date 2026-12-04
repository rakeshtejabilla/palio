import React, { useState, useEffect } from "react";
import styled from "../../Pages/cartPages/CartPageSuccess.module.css";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import { Box, Typography } from "@mui/material";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import { useNavigate } from "react-router-dom";

const steps = ["Cart", "Payment", "Confirmation"];

function CartPageSuccess() {
  const [seconds, setSeconds] = useState(5);
  const navigate = useNavigate();

  useEffect(() => {
   localStorage.removeItem("cartItems");
    if (seconds === 0) {
      navigate('/student/dashboard');
      return;
    }

    const timer = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds, navigate]);

  return (
    <div>
      <HeaderComponent selectedTab={""} hideTabs={false} />
      <div className={styled.cart_page_success_container}>
        <Box className={styled.cart_page_success_top_container}>
          <Box>
            <Typography variant="h5" fontWeight="600">
              Confirmation
            </Typography>
          </Box>
          <Box
            sx={{ paddingX: "20px" }}
            className={styled.cart_page_success_stepper}
          >
            <Stepper activeStep={2} alternativeLabel>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>
        </Box>
        <Box
          sx={{ display: "flex", justifyContent: "center", marginTop: "30px" }}
        >
          <Box
            className={styled.cart_page_success_payment_container}
            sx={{
              width: { xs: "80%", sm: "80%", md: "75%" },
              paddingTop: "25px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-evenly",
                alignItems: "center",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <Box sx={{ marginBottom: "10px" }}>
                  <svg
                    width="77"
                    height="77"
                    viewBox="0 0 77 77"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M57.9579 3.87449L58.4037 4.76461L61.767 13.7086C62.0312 14.413 62.587 14.9688 63.2914 15.233L71.9267 18.4727C75.7162 19.8944 77.7525 23.9437 76.7427 27.7749L76.4998 28.5373L72.4824 37.4221C72.1712 38.107 72.1712 38.893 72.4824 39.5779L76.2977 47.9748C77.972 51.6596 76.5486 55.9628 73.1255 57.9579L72.2354 58.4037L63.2914 61.767C62.587 62.0312 62.0312 62.587 61.767 63.2914L58.5273 71.9267C57.1056 75.7162 53.0563 77.7525 49.2251 76.7427L48.4627 76.4998L39.5779 72.4824C38.893 72.1712 38.107 72.1712 37.4221 72.4824L29.0252 76.2977C25.3404 77.972 21.0372 76.5486 19.0421 73.1255L18.5963 72.2354L15.233 63.2914C14.9688 62.587 14.413 62.0312 13.7086 61.767L5.0733 58.5273C1.28384 57.1056 -0.752506 53.0563 0.257278 49.2251L0.500233 48.4627L4.51761 39.5779C4.82881 38.893 4.82881 38.107 4.51761 37.4221L0.702309 29.0252C-0.971966 25.3404 0.451404 21.0372 3.87449 19.0421L4.76461 18.5963L13.7086 15.233C14.413 14.9688 14.9688 14.413 15.233 13.7086L18.4727 5.0733C19.8944 1.28384 23.9437 -0.752506 27.7749 0.257278L28.5373 0.500233L37.4221 4.51761C38.107 4.82881 38.893 4.82881 39.5779 4.51761L47.9748 0.702309C51.6596 -0.971966 55.9628 0.451404 57.9579 3.87449ZM51.1251 25.1154L32.5387 46.3569L25.7565 39.5747C24.7389 38.5571 23.0891 38.5571 22.0715 39.5747C21.0539 40.5923 21.0539 42.2421 22.0715 43.2597L30.8231 52.0113C31.8889 53.0771 33.634 53.019 34.6266 51.8846L55.047 28.547C55.9946 27.464 55.8849 25.8179 54.8018 24.8702C53.7188 23.9226 52.0727 24.0323 51.1251 25.1154Z"
                      fill="#14BB75"
                    />
                  </svg>
                </Box>
                <Typography variant="h4">Payment Successful</Typography>
                <Typography
                  maxWidth="56%"
                  textAlign="center"
                  variant="p"
                  color="#919191"
                >
                  Thank you for purchasing this course! We appreciate your trust
                  in us. More details will be sent to your email shortly.
                </Typography>
              </Box>
              <Box marginTop="25px">
                <Typography
                  color="primary"
                  variant="h6"
                  sx={{ textDecoration: "underline" }}
                >
                  Redirecting to dashboard in {seconds} seconds...
                </Typography>
              </Box>
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                sx={{
                  border: "1px solid #919191",
                  padding: "20px 55px",
                  borderRadius: "20px",
                  marginY: "40px",
                }}
              >
                <Box>
                  <Typography variant="h6" fontWeight="500">
                    For any queries
                  </Typography>
                </Box>
                <Box
                  display="flex"
                //   minWidth="300px"
                  flexDirection={{xs:"column", sm:"row"}}
                  justifyContent="space-between"
                  alignItems="center"
                  marginTop="35px"
                  gap={2}
                >
                  <Box>
                    <Typography fontWeight="500">Contact us at:</Typography>
                    <Typography color="primary" fontWeight="600">
                      +91 0987654321
                    </Typography>
                  </Box>
                  <Box>
                    <Typography fontWeight="500" variant="p">
                      or
                    </Typography>
                  </Box>
                  <Box>
                    <Typography fontWeight="500">Email:</Typography>
                    <Typography color="primary" fontWeight="600">
                      help@commonsCollective
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </div>
      <FooterComponent />
    </div>
  );
}

export default CartPageSuccess;
