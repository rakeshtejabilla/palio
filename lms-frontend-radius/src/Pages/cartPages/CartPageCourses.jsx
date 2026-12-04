import React, { useState, useEffect } from "react";
import styled1 from "../cartPages/CartPageCourses.module.css";
import { Box, Button, Divider, Typography } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";

import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import StepConnector, {
  stepConnectorClasses,
} from "@mui/material/StepConnector";
import { styled } from "@mui/material/styles";

import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import CommentIcon from "@mui/icons-material/Comment";

import BrainPng from "../../../src/assets/BrainPng.png";

import TextField from "@mui/material/TextField";
import { useNavigate } from "react-router-dom";
import displayRazorpay from "../RazorPayPaymentGateway";
import { getCoursesApi } from "../../service/services/moduleApi";

const steps = ["Cart", "Payment", "Confirmation"];

function CartPageCourses() {
  const navigate = useNavigate();

  const [courseData, setCourseData] = useState([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchCoursesData();
  }, []);

  const fetchCoursesData = async () => {
    const getCourseItems = localStorage.getItem("cartItems");
    if (getCourseItems) {
      const {
        data: { getCourses },
      } = await getCoursesApi(getCourseItems);
      setCourseData(getCourses);
      let total = 0;
      for (let eachCourse of getCourses) {
        const { course_discount_price } = eachCourse;
        total += JSON.parse(course_discount_price);
      }
      setTotal(total);
    }
  };

  const handlePayment = async () => {
    try {
      if (!window.localStorage.getItem("userName")) {
        navigate("/login");
      } else {
        const getCourses = localStorage.getItem("cartItems");
        if (total && window.localStorage.getItem("studentId") && getCourses) {
          await displayRazorpay(
            total,
            window.localStorage.getItem("studentId"),
            getCourses
          );
        }
      }
    } catch (e) {
      throw e;
    }
  };
  const handleRemoveCartCourse = ({ currentTarget }) => {
    let cartItems = localStorage.getItem("cartItems");
    if (cartItems) {
      cartItems = JSON.parse(cartItems);
      localStorage.setItem(
        "cartItems",
        JSON.stringify(
          cartItems.filter((eachItem) => eachItem != currentTarget.value)
        )
      );
      window.location.reload();
    }
  };

  // const handleToggle = (value) => () => {
  //   const currentIndex = checked.indexOf(value);
  //   const newChecked = [...checked];

  //   if (currentIndex === -1) {
  //     newChecked.push(value);
  //   } else {
  //     newChecked.splice(currentIndex, 1);
  //   }

  //   setChecked(newChecked);
  // };

  return (
    <div>
      <HeaderComponent selectedTab={""} hideTabs={false} />
      <div className={styled1.cart_page_courses_main_container}>
        <Box
          sx={{
            width: { xs: "100%", sm: "100%", md: "80%", lg: "55%", xl: "52%" },
          }}
          className={styled1.cart_page_courses_top_container}
        >
          <Box sx={{ paddingX: "20px" }}>
            <Typography variant="h5" sx={{ fontWeight: "600" }}>
              Course cart
            </Typography>
            <Typography>
              <span style={{ fontWeight: "600" }}>
                {courseData.length} course
              </span>{" "}
              in your cart
            </Typography>
          </Box>
          <Box
            className={styled1.cart_page_courses_list_container}
            sx={{
              width: { xs: "100%", sm: "100%", md: "100%" },
            }}
          >
            <Box
              sx={{
                display: "flex",
                width: "100%",
                justifyContent: "space-between",
                paddingX: "30px",
                paddingTop: "15px",
              }}
            >
              <Box>
                <Typography variant="h6" fontWeight="600">
                  Courses
                </Typography>
              </Box>
              <Box>
                <Typography variant="h6" fontWeight="600">
                  Price
                </Typography>
              </Box>
            </Box>
            <Box>
              <Box>
                <List sx={{ width: "100%", paddingX:"10px"}}>
                  {courseData.map((eachCourse) => {
                    const {
                      course_id,
                      course_title,
                      course_price,
                      course_discount_price,
                      course_image,
                    } = eachCourse;
                    return (
                      <ListItem
                        key={course_id}
                        secondaryAction={
                          <Box
                            display="flex"
                            flexDirection="column"
                            alignItems="flex-end"
                          >
                            <Typography
                              variant="p"
                              color="#919191"
                              sx={{ textDecoration: "line-through" }}
                            >
                              {course_price}
                            </Typography>
                            <Typography variant="h6" fontWeight="600">
                              {course_discount_price}
                            </Typography>
                            <Box>
                              {/* <Button variant="outlined" color="#919191" sx={{borderRadius: "6px",borderColor:"#D9D9D9", paddingX:"5px"}}>
                                     <Typography variant="p" fontSize="11px" color="#919191" textTransform="none">
                                      Save for later
                                      </Typography> 
                                      </Button> */}
                              <Button
                                value={course_id}
                                key={course_id}
                                variant="outlined"
                                sx={{
                                  borderRadius: "6px",
                                  borderColor: "#D9D9D9",
                                  paddingX: "5px",
                                  marginLeft: "5px",
                                }}
                                onClick={handleRemoveCartCourse}
                              >
                                <Typography
                                  variant="p"
                                  fontSize="11px"
                                  color="#919191"
                                  textTransform="none"
                                  value={course_id}
                                  key={course_id}
                                >
                                  Remove
                                </Typography>
                              </Button>
                            </Box>
                            {/* <IconButton edge="end" aria-label="comments">
                                    <CommentIcon />
                                </IconButton> */}
                          </Box>
                        }
                        disablePadding
                      >
                        <ListItem>
                          <Box sx={{ marginRight: "10px" }} height="100px">
                            <img src={BrainPng} alt="image" height="100px" />
                          </Box>
                          <Box
                            display="flex"
                            flexDirection="column"
                            height="100px"
                            justifyContent="space-between"
                          >
                            <Box>
                              <Typography
                                variant="h6"
                                fontSize="19px"
                                fontWeight="600"
                              >
                                {course_title}
                              </Typography>
                              <Box display="flex" alignItems="center">
                                <Box
                                  sx={{ paddingTop: "1px", marginRight: "8px" }}
                                >
                                  <svg
                                    width="12"
                                    height="14"
                                    viewBox="0 0 12 14"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M1.58222 14C1.31396 14 1.0457 13.9289 0.799887 13.7856C0.555737 13.6457 0.352737 13.4415 0.212052 13.1941C0.0713671 12.9467 -0.00184969 12.6653 3.55065e-05 12.3791V1.62095C3.55065e-05 1.03139 0.298953 0.505655 0.799887 0.214515C1.30027 -0.0771848 1.89482 -0.0710262 2.39028 0.230752L11.2275 5.61013C11.7109 5.90462 12 6.4242 12 7.00032C12 7.57644 11.7109 8.09601 11.2275 8.39051L2.39083 13.7699C2.14653 13.9198 1.86712 13.9993 1.58222 14ZM1.58441 1.12153C1.499 1.1223 1.41517 1.14522 1.34079 1.18815C1.26537 1.23087 1.20266 1.29364 1.15929 1.36983C1.11592 1.44602 1.09351 1.53279 1.09443 1.62095V12.3797C1.09443 12.6412 1.26633 12.7694 1.34079 12.8125C1.4153 12.8569 1.50019 12.88 1.58646 12.8791C1.67272 12.8782 1.75715 12.8534 1.83077 12.8074L10.6675 7.42807C10.8821 7.29762 10.9056 7.08542 10.9056 7.00032C10.9056 6.91522 10.8826 6.70302 10.6675 6.57257L1.83022 1.19319C1.75634 1.14653 1.67125 1.12172 1.58441 1.12153Z"
                                      fill="#919191"
                                    />
                                  </svg>
                                </Box>
                                <Box>
                                  <Typography color="#919191" fontSize="13px">
                                    127 videos
                                  </Typography>
                                </Box>
                                <Box
                                  sx={{
                                    paddingTop: "1px",
                                    marginLeft: "15px",
                                    marginRight: "8px",
                                  }}
                                >
                                  <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 14 14"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M7 14C3.12722 14 0 10.8521 0 7C0 3.12722 3.14793 0 7 0C10.8521 0 14 3.14793 14 7C14 10.8521 10.8728 14 7 14ZM7 0.745562C3.56213 0.745562 0.745562 3.54142 0.745562 6.97929C0.745562 10.4172 3.54142 13.2337 7 13.2337C10.4586 13.2337 13.2544 10.4379 13.2544 6.97929C13.2544 3.54142 10.4379 0.745562 7 0.745562Z"
                                      fill="#919191"
                                    />
                                    <path
                                      d="M9.48494 9.83658C9.38139 9.83658 9.29855 9.79516 9.21571 9.73303L6.7305 7.24783C6.66837 7.1857 6.62695 7.08215 6.62695 6.9786V2.44309C6.62695 2.23599 6.79263 2.07031 6.99973 2.07031C7.20683 2.07031 7.37252 2.23599 7.37252 2.44309V6.83363L9.73346 9.19457C9.87843 9.33954 9.87843 9.58806 9.73346 9.73303C9.67133 9.79516 9.56778 9.83658 9.48494 9.83658Z"
                                      fill="#919191"
                                    />
                                  </svg>
                                </Box>
                                <Box>
                                  <Typography color="#919191" fontSize="13px">
                                    45h 23m
                                  </Typography>
                                </Box>
                              </Box>
                            </Box>
                            {/* <Box>
                                    <Typography color="primary" variant="p" fontWeight="500" fontSize="14px">Remaining for 10 students</Typography>
                                  </Box> */}
                            {/* <Box>
                                    <Box>
                                      <Typography>127 videos</Typography>
                                    </Box>
                                    <Box>
                                      <Typography>45h 23 min</Typography>
                                    </Box>
                                  </Box> */}
                          </Box>
                          {/* <ListItemText id={labelId} primary={`Artificial intelligence`} /> */}
                        </ListItem>
                        <ListItemButton
                          role={undefined}
                          //  onClick={handleToggle(value)}
                        >
                          {/* <ListItemIcon>
                                    <Checkbox
                                    edge="start"
                                    checked={checked.includes(value)}
                                    tabIndex={-1}
                                    disableRipple
                                    inputProps={{ 'aria-labelledby': labelId }}
                                    />
                                </ListItemIcon> */}
                        </ListItemButton>
                      </ListItem>
                    );
                  })}
                </List>
                {/* <Typography>Hi</Typography> */}
              </Box>
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <Typography
                  variant="p"
                  color="primary"
                  fontSize="15px"
                  fontWeight="500"
                  onClick={() => navigate("/courses")}
                  sx={{
                    textDecoration: "underline",
                    cursor: "pointer",
                    marginY: "30px",
                  }}
                >
                  Continue adding
                </Typography>
              </Box>
            </Box>
          </Box>
          {/* <Box sx={{ width: '45%' }}>
                        <Stepper activeStep={1} alternativeLabel>
                            {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                            ))}
                        </Stepper>
                    </Box> */}
        </Box>
        <Box
          className={styled1.cart_page_courses_cards_container}
          sx={{
            width: { xs: "85%", sm: "70%", md: "50%", lg: "30%", xl: "22%" },
            marginY: "15px",
          }}
        >
          <Box sx={{ width: "100%", paddingX: "20px" }}>
            <Stepper activeStep={1} alternativeLabel>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>
          <Box
            className={styled1.cart_page_payment_container}
            sx={{
              width: { xs: "100%", sm: "100%", md: "100%" },
            }}
          >
            <Box>
              {/* <Typography variant="h6" sx={{fontWeight:"600"}}>Promotions</Typography> */}
              {/* <Typography sx={{fontWeight: "400", color:"#919191"}}>Apply coupon code here</Typography> */}
            </Box>
            {/* <Box display="flex" flexDirection="row" sx={{marginTop:"14px", marginBottom:"30px"}}>
                      <Box
                        component="form"
                        sx={{ '& > :not(style)': { width: '35ch' }, display:"flex",flexDirection:"column",}}
                        noValidate
                        autoComplete="off"
                      >
                        <TextField
                          id="outlined-basic" 
                          label="Coupon code" 
                          variant="outlined" 
                          slotProps={{
                            input: {
                              endAdornment:(
                                <Button variant="contained" sx={{borderRadius: "5px", height:"43px", width:"120px", marginRight:"-10px"}}>
                                  <Typography textTransform="none" fontWeight="400" fontSize="14px">
                                    Apply
                                  </Typography>
                                </Button>
                              )
                            }
                          }}
                        />
                        <Box display="flex" sx={{marginY:"10px"}}>
                          <Box sx={{paddingTop:"3px", marginRight:"5px"}}>
                            <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M12.7959 0.855407L12.8943 1.05193L13.6369 3.02658C13.6952 3.18209 13.8179 3.30479 13.9734 3.36313L15.8799 4.07839C16.7166 4.39226 17.1661 5.28626 16.9432 6.13211L16.8896 6.30045L16.0026 8.26203C15.9339 8.41324 15.9339 8.58676 16.0026 8.73797L16.8449 10.5918C17.2146 11.4054 16.9003 12.3554 16.1446 12.7959L15.9481 12.8943L13.9734 13.6369C13.8179 13.6952 13.6952 13.8179 13.6369 13.9734L12.9216 15.8799C12.6077 16.7166 11.7137 17.1661 10.8679 16.9432L10.6995 16.8896L8.73797 16.0026C8.58676 15.9339 8.41324 15.9339 8.26203 16.0026L6.40816 16.8449C5.59463 17.2146 4.64457 16.9003 4.20411 16.1446L4.10567 15.9481L3.36313 13.9734C3.30479 13.8179 3.18209 13.6952 3.02658 13.6369L1.12008 12.9216C0.283444 12.6077 -0.166138 11.7137 0.0568016 10.8679L0.110441 10.6995L0.997395 8.73797C1.0661 8.58676 1.0661 8.41324 0.997395 8.26203L0.155055 6.40816C-0.21459 5.59463 0.0996607 4.64457 0.855407 4.20411L1.05193 4.10567L3.02658 3.36313C3.18209 3.30479 3.30479 3.18209 3.36313 3.02658L4.07839 1.12008C4.39226 0.283444 5.28626 -0.166138 6.13211 0.0568016L6.30045 0.110441L8.26203 0.997395C8.41324 1.0661 8.58676 1.0661 8.73797 0.997395L10.5918 0.155055C11.4054 -0.21459 12.3554 0.0996607 12.7959 0.855407ZM11.2873 5.54495L7.18386 10.2346L5.68649 8.73728C5.46183 8.51262 5.09759 8.51262 4.87293 8.73728C4.64827 8.96194 4.64827 9.32618 4.87293 9.55084L6.8051 11.483C7.04041 11.7183 7.42569 11.7055 7.64482 11.4551L12.1532 6.30259C12.3624 6.06349 12.3382 5.70005 12.0991 5.49083C11.86 5.28161 11.4966 5.30584 11.2873 5.54495Z" fill="#14BB75"/>
                            </svg>
                          </Box>
                          <Box>
                            <Typography color="#14BB75">Coupon code applied ABCD1234</Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Box> */}
            <Box
            // sx={(theme) => ({
            //     boxShadow: 2,
            //     bgcolor: '#fff',
            //     color: 'grey.800',
            //     m: 0,
            //     borderRadius: 2,
            //     textAlign: 'center',
            //     fontSize: '0.875rem',
            //     fontWeight: '700',
            //     ...theme.applyStyles('dark', {
            //       bgcolor: '#101010',
            //       color: 'grey.300',
            //     }),border:"1px solid rgb(223, 223, 223)",
            //     padding:"20px 15px",
            //   })}
            >
              <Box sx={{ marginBottom: "40px" }}>
                {/* <Box display="flex" justifyContent="space-between" sx={{marginBottom:"12px"}}>
                            <Typography fontWeight="700" fontSize="15px">Artificial intelligence</Typography>
                            <Typography fontSize="15px" fontWeight="500" color="#6E6E6E">Price</Typography>
                        </Box> */}
                {/* <Box display="flex" justifyContent="space-between">
                          <Typography fontSize="16px" color="#919191">Original price</Typography>
                          <Typography fontWeight="600">₹2000</Typography>
                        </Box> */}
                {/* <Box display="flex" justifyContent="space-between" sx={{marginY:"6px"}}>
                            <Typography fontSize="16px" fontWeight="400" color="#919191">Discount price</Typography>
                            <Typography fontWeight="600">₹1000</Typography>
                        </Box> */}
                {/* <Box display="flex" justifyContent="space-between">
                            <Typography fontSize="16px" fontWeight="400" color="#919191">Coupon price</Typography>
                            <Typography fontWeight="600">-₹200</Typography>
                        </Box> */}
                {/* <Divider sx={{ marginY: "5px", backgroundColor:"#919191" }}></Divider> */}
                <Box display="flex" justifyContent="space-between">
                  <Typography fontWeight="700" variant="h6">
                    Total:
                  </Typography>
                  <Typography fontWeight="700" variant="h6">
                    {total}
                  </Typography>
                </Box>
              </Box>
              <Box>
                <Button
                  variant="contained"
                  sx={{ borderRadius: "10px", width: "100%" }}
                  onClick={() => handlePayment()}
                >
                  <Typography
                    fontWeight="600"
                    textTransform="none"
                    fontSize="18px"
                  >
                    Proceed to payment
                  </Typography>
                </Button>
              </Box>
            </Box>
          </Box>
        </Box>
      </div>
      <FooterComponent />
    </div>
  );
}

export default CartPageCourses;
