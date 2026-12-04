import React, { useEffect, useState } from "react";
import HeaderComponent from "../../component/header/HeaderComponent";
import { Button, Stack, TextField, Typography, Box } from "@mui/material";
import styled from "./Login.module.css";
import MainModel from "../../component/model/MainModel";
import {
  createStudentApi,
  sendOtpApi,
  verifyOtpApi,
} from "../../service/services/loginApi";
import { json, useNavigate } from "react-router-dom";

function Login() {
  const [mobileNumber, setMobileNumber] = useState("");
  const [error, setError] = useState(false);
  const [focused, setFocused] = useState(false);
  const [otpModelOpen, setOtpModelOpen] = useState(false);
  const [otpNumber, setOtpNumber] = useState();
  const [errorOtp, setErrorOtp] = useState(false);
  const [focusedOtp, setFocusedOtp] = useState(false);
  const [username, setUserName] = useState();
  const [userError, setUserError] = useState(false);
  const [showVerifyOptField, setshowVerifyOptField] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {}, [showVerifyOptField]);

  const handelOtpModelClose = () => {
    setOtpModelOpen(false);
  };

  const hadelMobileInputChange = (e) => {
    setMobileNumber(e.target.value);
  };

  const handelLoginInput = async () => {
    if (mobileNumber?.length == 10) {
      const response = await sendOtpApi(mobileNumber);
      if (response?.sendOtp?.code === 201) {
        setshowVerifyOptField(true);
      }
      setError(false);
      setFocused(false);
    } else {
      setError(true);
      setFocused(true);
    }
  };

  const handelUserNameInput = (e) => {
    setUserName(e.target.value);
  };

  const handelOtpInput = (e) => {
    setOtpNumber(e.target.value);
  };

  const handelOtpSubmit = () => {
    if (otpNumber) {
      verifyOtpApi(otpNumber, mobileNumber).then((data) => {
        if (data?.verifyOtp.code === 202) {
          if (!data?.verifyOtp?.studentData) {
            setshowVerifyOptField(false);
            setOtpModelOpen(true);
          } else {
            window.localStorage.setItem("token", data.verifyOtp.access_token);
            window.localStorage.setItem("phoneNumber", mobileNumber);
            window.localStorage.setItem(
              "userName",
              data.verifyOtp.studentData.name
            );
            window.localStorage.setItem(
              "studentId",
              data.verifyOtp.studentData.student_id
            );
            if (
              data?.verifyOtp?.studentData?.course_id &&
              data?.verifyOtp?.studentData?.course_id.length
            ) {
              window.localStorage.setItem(
                "courseIds",
                JSON.stringify(data.verifyOtp.studentData.course_id)
              );
            }

            navigate("/");
          }
        }
      });
      setErrorOtp(false);
      setFocusedOtp(false);
    } else {
      setErrorOtp(true);
      setFocusedOtp(true);
    }
  };

  const handelUserNameSubmit = () => {
    if (otpNumber && username) {
      createStudentApi(mobileNumber, username).then((res) => {
        window.localStorage.setItem("token", res.createStudent.access_token);
        window.localStorage.setItem("userName", username);
        window.localStorage.setItem(
          "studentId",
          res.createStudent.studentData.student_id
        );
        if (
          res?.createStudent?.studentData?.course_id &&
          res?.createStudent?.studentData?.course_id.length
        ) {
          window.localStorage.setItem(
            "courseIds",
            JSON.stringify(res.verifyOtp.studentData.course_id)
          );
        }
        setErrorOtp(false);
        setFocusedOtp(false);
        navigate("/");
      });
    } else {
      setErrorOtp(false);
      setFocusedOtp(false);
    }
  };
  return (
    <>
      <HeaderComponent position="login" hideTabs={false} />
      <div className={styled.main_container_login}>
        <Box
          className={styled.login_container}
          sx={{
            width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
            display: "flex",
            justifyContent: { xs: "center", sm: "center", md: "start" },
          }}
        >
          <div className={styled.login_box}>
            <Typography variant="h3">
              Start Learning Now <br></br>To Be Skilled Professional
            </Typography>
            <Typography variant="h6">
              Over 10 million people using it
            </Typography>
            <div>
              <TextField
                sx={{ width: "100%" }}
                focused={focused}
                error={error}
                type="tel"
                variant="outlined"
                label="Mobile Number"
                placeholder="Enter your mobile Number"
                onChange={hadelMobileInputChange}
                value={mobileNumber}
              ></TextField>
              {!error && (
                <Typography variant="caption" sx={{ color: "darkgray" }}>
                  We Will Send OTP for Verification
                </Typography>
              )}
              {error && (
                <Typography variant="caption" sx={{ color: "red" }}>
                  Enter valid mobile number
                </Typography>
              )}

              {!showVerifyOptField && !otpModelOpen && (
                <Button
                  variant="outlined"
                  color="primary"
                  size="small"
                  sx={{
                    width: "40%",
                    height: "50px",
                    display: "flex",
                    marginTop: "5px",
                  }}
                  onClick={handelLoginInput}
                >
                  Verify mobile number
                </Button>
              )}
              {showVerifyOptField ? (
                <Stack>
                  <TextField
                    id="modal-modal-description"
                    sx={{ mt: 2 }}
                    error={errorOtp}
                    focused={focusedOtp}
                    type="text"
                    variant="standard"
                    placeholder="Enter the OTP "
                    label="Enter the OTP"
                    onChange={handelOtpInput}
                  />
                  {errorOtp && (
                    <Typography variant="caption" sx={{ color: "red" }}>
                      Otp field must not be empty{" "}
                    </Typography>
                  )}
                </Stack>
              ) : (
                ""
              )}
            </div>
            <Button
              variant="contained"
              color="primary"
              sx={{ width: "100%", height: "50px" }}
              onClick={handelOtpSubmit}
              disabled={!mobileNumber || !otpNumber}
            >
              {" "}
              Login
            </Button>
          </div>
        </Box>
      </div>
      <MainModel open={otpModelOpen} handleClose={handelOtpModelClose}>
        <div className={styled.login_otpModelDescription}>
          <Stack direction={"column"} gap={1}>
            <TextField
              error={userError}
              focused={focusedOtp}
              type="text"
              variant="standard"
              placeholder="Enter the UserName "
              label="Enter the UserName"
              onChange={handelUserNameInput}
            />
            {userError && (
              <Typography variant="caption" sx={{ color: "red" }}>
                Enter the Username
              </Typography>
            )}
          </Stack>
          <Stack
            direction={"row"}
            alignItems={"center"}
            justifyContent={"center"}
          >
            <Button
              variant="contained"
              color="primary"
              sx={{ width: "50%", justifySelf: "center" }}
              onClick={handelUserNameSubmit}
            >
              Submit
            </Button>
          </Stack>
        </div>
      </MainModel>
    </>
  );
}

export default Login;
