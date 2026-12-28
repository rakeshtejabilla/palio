import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  InputAdornment,
  Alert,
  Snackbar,
  // Link,
  TextField,
  // Tooltip,
  Typography,
} from "@mui/material";
import { useRef, useState } from "react";
import EmailIcon from "../../assets/Icons/EmailIcon";
import LockIcon from "../../assets/Icons/LockIcon";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
// import generateCaptcha from "../../utils/randomTextGenerator";
// import CachedIcon from "@mui/icons-material/Cached";
// import theme from "../../theme";
import {
  forgotPasswordApi,
  loginUserAPI,
} from "../../service/services/loginApi";

const LoginComponent = ({ handelSignUpLoginRoute }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [forgotPasswordEmailError, setForgotPasswordEmailError] = useState("");

  // const [captchaCode, setCaptchaCode] = useState(generateCaptcha());
  // const [userTypedCaptcha, setUserTypedCaptcha] = useState("");
  // const [captchaError, setCaptchError] = useState(false);
  const [forgotPasswordDialogOpen, setForgotPasswordDialogOpen] =
    useState(false);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "warning",
  });

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  const navigate = useNavigate();
  const passwordRef = useRef(null);
  // const captchaRef = useRef(null);

  const [userDetails, setUserDetails] = useState({
    email: "",
    password: "",
  });

  // const [errorDetails, setErrorDetails] = useState({
  //   email: false,
  //   password: false,
  // });

  const [errorDetails, setErrorDetails] = useState({
    email: "",
    password: "",
  });

  // const [captchaError, setCaptchError] = useState("");

  // const handleRegenrateText = () => {
  //   setCaptchaCode(generateCaptcha());
  //   setUserTypedCaptcha("");
  // };

  const [isBtnLoading, setBtnloading] = useState(false);

  const validateForgotPasswordEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!forgotPasswordEmail) {
      setForgotPasswordEmailError("Email is required");
      return false;
    } else if (!emailRegex.test(forgotPasswordEmail)) {
      setForgotPasswordEmailError("Invalid email format");
      return false;
    } else {
      setForgotPasswordEmailError("");
      return true;
    }
  };

  const validateUserDetails = (key = "") => {
    // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let isValid = true;

    // If specific field validation is requested
    if (key) {
      const value = userDetails[key];
      if (key === "email" && submitted) {
        if (!value) {
          setErrorDetails((prev) => ({
            ...prev,
            email: "User id is required",
          }));
          isValid = false;
        }
        // else if (!emailRegex.test(value)) {
        //   setErrorDetails((prev) => ({
        //     ...prev,
        //     email: "Invalid email format",
        //   }));
        //   isValid = false;
        // }
        else {
          setErrorDetails((prev) => ({ ...prev, email: "" }));
        }
      } else if (key === "password" && submitted) {
        if (!value) {
          setErrorDetails((prev) => ({
            ...prev,
            password: "Password is required",
          }));
          isValid = false;
        } else {
          setErrorDetails((prev) => ({ ...prev, password: "" }));
        }
      }
      return isValid;
    }

    // Validate all fields (for form submission)
    const newErrors = {
      email: "",
      password: "",
    };

    if (!userDetails.email) {
      newErrors.email = "User id is required";
      isValid = false;
    }
    // else if (!emailRegex.test(userDetails.email)) {
    //   newErrors.email = "Invalid email format";
    //   isValid = false;
    // }

    if (!userDetails.password) {
      newErrors.password = "Password is required";
      isValid = false;
    }

    setErrorDetails(newErrors);
    return isValid;
  };

  const handleTextField = (event, key) => {
    setUserDetails((prev) => ({
      ...prev,
      [key]: event.target.value,
      errorMessage: "", // Clear any previous error message when typing
    }));
    validateUserDetails(key);
  };

  // const validateCaptchaCode = () => {
  //   if (!userTypedCaptcha) {
  //     setCaptchError("Captcha is required");
  //     return false;
  //   } else if (userTypedCaptcha !== captchaCode) {
  //     setCaptchError("Captcha mismatch");
  //     return false;
  //   } else {
  //     setCaptchError("");
  //     return true;
  //   }
  // };

  // const handleTypedCaptcha = (event) => {
  //   setUserTypedCaptcha(event.target.value);
  //   if (submitted) {
  //     setCaptchError("");
  //   }
  // };

  const handleLogin = async () => {
    // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // if (!emailRegex.test(userDetails.email)) {
    //   setErrorDetails((prev) => ({
    //     ...prev,
    //     email: true,
    //   }));
    //   return;
    // } else {
    //   setErrorDetails((prev) => ({
    //     ...prev,
    //     email: false,
    //   }));
    // }

    setSubmitted(true);

    setUserDetails((prev) => ({ ...prev, errorMessage: "" }));
    setErrorDetails({ email: "", password: "" });
    // setCaptchError("");

    if (!validateUserDetails()) {
      return; // Don't proceed if validation fails
    }

    // if (!validateCaptchaCode()) {
    //   return; // Don't proceed if captcha is invalid
    // }

    try {
      // if (validateUserDetails("") && validateCaptchaCode()) {
      setBtnloading(true);
      const { data, errors } = await loginUserAPI({
        email: userDetails.email,
        password: userDetails.password
      });

      if (errors && errors[0]) {
        setUserDetails((prev) => ({
          ...prev,
          errorMessage: errors[0].message,
        }));
        return;
      }

      // console.log(data?.cloudLogin?.user_id);
      if (
        data?.localLogin &&
        data?.localLogin?.access_token &&
        data?.localLogin.user_id
      ) {
        if (data.localLogin.role === "admin") {
          window.localStorage.setItem("token", data.localLogin.access_token);
          window.localStorage.setItem("role", data.localLogin.role);
          window.localStorage.setItem("school_id", data.localLogin.school_id);
          navigate("/dashboard");
        } else if (data.localLogin.role === "student") {
          window.localStorage.setItem("token", data.localLogin.access_token);
          window.localStorage.setItem("role", data.localLogin.role);
          console.log(data);
          navigate("/student/dashboard");
        } else if (data.localLogin.role === "teacher") {
          window.localStorage.setItem("token", data.localLogin.access_token);
          window.localStorage.setItem("role", data.localLogin.role);
          console.log(data);
          navigate("/teacher/dashboard");
        }
      }

      // if (data?.userLogin?.access_token && data?.userLogin?.userData?.user_id) {
      //   window.localStorage.setItem("token", data.userLogin.access_token);
      //   window.localStorage.setItem(
      //     "phoneNumber",
      //     data.userLogin.userData.phone_number
      //   );
      //   window.localStorage.setItem("emailId", userDetails.email);
      //   window.localStorage.setItem(
      //     "userName",
      //     `${data.userLogin.userData?.first_name} ${data.userLogin.userData.last_name}`
      //   );
      //   window.localStorage.setItem(
      //     "firstName",
      //     `${data.userLogin.userData?.first_name}`
      //   );
      //   window.localStorage.setItem(
      //     "lastName",
      //     `${data.userLogin.userData?.last_name}`
      //   );
      //   window.localStorage.setItem(
      //     "studentId",
      //     data.userLogin.userData.user_id
      //   );

      //   window.localStorage.setItem(
      //     "is_active",
      //     data.userLogin.userData.is_active
      //   );
      //   window.localStorage.setItem(
      //     "role",
      //     data.userLogin.userData.role.role_name
      //   );
      //   setUserDetails({ email: "", password: "" });
      //   if (data.userLogin.userData.role.role_name === "student") {
      //     navigate("/student/dashboard");
      //   } else if (data.userLogin.userData.role.role_name === "teacher") {
      //     navigate("/teacher/dashboard");
      //   } else {
      //     navigate("/dashboard");
      //   }
      // }
    } catch (e) {
      setUserDetails((prev) => ({
        ...prev,
        errorMessage: "An error occurred during login",
      }));
      throw e;
    } finally {
      setBtnloading(false);
    }
  };

  const handleForgotPassword = (event) => {
    event.preventDefault();
    // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // if (!emailRegex.test(userDetails.email)) {
    //   setErrorDetails((prev) => ({
    //     ...prev,
    //     email: true,
    //   }));
    //   return;
    // }

    // setErrorDetails((prev) => ({
    //   ...prev,
    //   email: false,
    // }));

    setForgotPasswordDialogOpen(true);
    // console.log("forgot password");
  };

  const handleForgotPasswordDialogClose = () => {
    setForgotPasswordEmail("");
    setForgotPasswordEmailError("");
    setForgotPasswordDialogOpen(false);
  };

  // const handleForgotPasswordDialogClose = () => {
  //   setForgotPasswordDialogOpen(false);
  // };

  const handleSendResetLink = async () => {
    let response;

    try {
      response = await forgotPasswordApi(forgotPasswordEmail);

      // if (validateForgotPasswordEmail()) {
      //   setToast({
      //     open: true,
      //     message: "Reset link sent to your email.",
      //     severity: "success",
      //   });
      // }
    } catch (error) {
      throw error;
    } finally {
      setForgotPasswordDialogOpen(false);
      setForgotPasswordEmail("");
      setForgotPasswordEmailError("");
      if (response?.data?.sendVerificationEmail === "Email sent successfully") {
        setToast({
          open: true,
          message: "Reset link sent to your email.",
          severity: "success",
        });
      } else if (response?.errors[0]?.message === "Email id not found") {
        setToast({
          open: true,
          message: "User not found.",
          severity: "error",
        });
      }
      // console.log(response.data.sendEmail);
    }

    // if (validateForgotPasswordEmail()) {
    //   // setToast({
    //   //   open: true,
    //   //   message: "Reset link sent to your email.",
    //   //   severity: "success",
    //   // });

    //   // console.log("Valid email for reset:", forgotPasswordEmail);
    //   // Here you would typically call your API to send the reset link
    // }
  };

  return (
    <form id="login">
      <Box
        sx={{
          padding: { xs: "10px", sm: "20px 10px", md: "10px" },
          display: "grid",
          flexDirection: "column",
          gap: "30px",
          width: { xs: "400px", sm: "450px", md: "400px", lg: "500px" },
        }}
      >
        <TextField
          sx={{ height: "65px" }}
          id="emailId"
          label="Login ID*"
          placeholder="e.g. GW-S0001 (super admin: email)"
          fullWidth={true}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <EmailIcon />
                </InputAdornment>
              ),
            },
          }}
          variant="outlined"
          size="medium"
          autoComplete="off"
          error={submitted && !!errorDetails.email}
          helperText={submitted ? errorDetails.email : ""}
          // error={!!errorDetails.email}
          // helperText={errorDetails.email}
          // error={errorDetails.email ? true : false}
          // helperText={errorDetails.email ? "Enter a valid Email ID" : ""}
          value={userDetails.email}
          onChange={(event) => handleTextField(event, "email")}
          onBlur={(event) => handleTextField(event, "email")}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              passwordRef.current?.focus();
            }
          }}
        />
        <Box display="flex" flexDirection="column" gap={1}>
          <Box>
            <TextField
              id="passwordId"
              label="Password*"
              fullWidth
              sx={{ height: "55px" }}
              inputRef={passwordRef}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment
                      position="end"
                      onClick={() => setShowPassword((prev) => !prev)}
                      sx={{ cursor: "pointer" }}
                    >
                      {showPassword ? <Visibility /> : <VisibilityOff />}
                    </InputAdornment>
                  ),
                },
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleLogin();
                }
              }}
              //  onKeyDown={(e) => {
              //   if (e.key === "Enter") {
              //     e.preventDefault();
              //     captchaRef.current?.focus();
              //   }
              // }}
              variant="outlined"
              size="medium"
              type={showPassword ? "text" : "password"}
              autoComplete="off"
              // error={!!errorDetails.password}
              // helperText={errorDetails.password}
              // error={errorDetails.password || userDetails.errorMessage}
              // helperText={
              //   errorDetails.password
              //     ? "Password is required"
              //     : userDetails.errorMessage && userDetails.errorMessage
              // }
              error={!!errorDetails.password || !!userDetails.errorMessage}
              helperText={
                errorDetails.password || userDetails.errorMessage || ""
              }
              value={userDetails.password}
              onChange={(event) => handleTextField(event, "password")}
            />
            {/* <Box display="flex" justifyContent="flex-end" marginRight="5px">
              <Button
                component="button"
                type="button"
                underline="hover"
                onClick={handleForgotPassword}
              >
                <Typography
                  variant="body2"
                  fontWeight="500"
                  textTransform="none"
                >
                  Forgot Password?
                </Typography>
              </Button>
            </Box> */}
          </Box>
        </Box>
        {/* <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "0.5fr 0.2fr 3fr",
            gap: "10px",
            placeItems: "center",
            paddingY: "10px",
          }}
        >
          <Typography
            variant="h5"
            sx={{
              background: theme.palette.primary.main,
              padding: "10px",
              borderRadius: "10px",
              userSelect: "none",
              color: "white",
            }}
          >
            {captchaCode}
          </Typography>
          <Tooltip title="refresh">
            <CachedIcon
              sx={{ cursor: "pointer" }}
              onClick={handleRegenrateText}
            />
          </Tooltip>
          <TextField
            sx={{ height: "50px" }}
            placeholder="Enter Captcha"
            error={!!captchaError}
            inputRef={captchaRef}
            helperText={captchaError}
            // error={captchaError ? true : false}
            // helperText={captchaError ? "Incorrect captcha" : ""}
            value={userTypedCaptcha}
            onChange={handleTypedCaptcha}
            autoComplete="off"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleLogin();
              }
            }}
          ></TextField>
        </Box> */}
        {/* <Box display="flex" flexDirection="column" gap={2}> */}
        <Box display="flex" justifyContent="center">
          <Button
            variant="contained"
            sx={{ borderRadius: "4px", padding: "10px 20px" }}
            disabled={isBtnLoading}
            onClick={handleLogin}
          >
            {isBtnLoading ? (
              <CircularProgress size="24px" />
            ) : (
              <Typography
                sx={{
                  textTransform: "none",
                  fontWeight: "500",
                  fontSize: "21px",
                }}
              >
                Login
              </Typography>
            )}
          </Button>
        </Box>

        {/* </Box> */}

        {/* <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
          }}
        >
          Don't have an account ?
          <Button
            variant="outlined"
            sx={{ marginX: { xs: "5px", sm: "5px", md: "20px" } }}
            onClick={() => handelSignUpLoginRoute(false)}
          >
            <Typography sx={{ textTransform: "none" }}>Create</Typography>
          </Button>
        </Box> */}
        <Dialog
          open={forgotPasswordDialogOpen}
          // onClose={handleForgotPasswordDialogClose}
          onClose={(_event, reason) => {
            if (reason === "backdropClick" || reason === "escapeKeyDown") {
              return;
            }
            handleForgotPasswordDialogClose();
          }}
          aria-labelledby="forgot-password-title"
          aria-describedby="forgot-password-description"
          maxWidth="sm"
          fullWidth
          PaperProps={{
            style: {
              borderRadius: "8px",
              padding: "10px",
            },
          }}
        >
          <DialogTitle id="forgot-password-dialog-title">
            <Typography fontSize="20px" fontWeight="500">
              {/* Forgot Password */}
              Please provide your registerd email.
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Box display="flex" flexDirection="column">
              <Box>
                {/* <Typography fontWeight="300">
                  Please provide your registerd email
                </Typography> */}
              </Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  marginTop: "11px",
                  // gap: "20px",
                  // width: { xl: "700px" },
                }}
              >
                <Box>
                  {/* <Typography
                  variant="body2"
                  fontWeight="600"
                  sx={{ marginBottom: "5px" }}
                >
                  *
                  </Typography> */}
                  {/* <TextField
                    label="Email ID"
                    required
                    type="text"
                    variant="outlined"
                    fullWidth
                    value=""
                    // onChange={}
                    // value={quizDetails.title}
                    // onChange={handleQuizInputChange}
                    name="otp"
                  /> */}
                  {/* <TextField
                    sx={{ height: "65px" }}
                    id="emailId"
                    label="Email Id*"
                    type="email"
                    fullWidth
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon />
                          </InputAdornment>
                        ),
                      },
                    }}
                    variant="outlined"
                    size="medium"
                    autoComplete="off"
                  /> */}
                  <TextField
                    sx={{ height: "65px" }}
                    id="forgotEmailId"
                    label="Email Id*"
                    type="email"
                    fullWidth
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon />
                          </InputAdornment>
                        ),
                      },
                    }}
                    variant="outlined"
                    size="medium"
                    autoComplete="off"
                    error={!!forgotPasswordEmailError}
                    helperText={forgotPasswordEmailError}
                    value={forgotPasswordEmail}
                    onChange={(e) => {
                      setForgotPasswordEmail(e.target.value);
                      if (forgotPasswordEmailError) {
                        validateForgotPasswordEmail();
                      }
                    }}
                    onBlur={validateForgotPasswordEmail}
                  />
                </Box>
                <Box></Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions>
            <Box display="flex" gap={2}>
              <Box>
                <Button
                  size="small"
                  onClick={handleForgotPasswordDialogClose}
                  color="primary"
                  variant="outlined"
                  sx={{ borderRadius: "10px" }}
                >
                  <Typography textTransform="none" fontSize="15px">
                    Cancel
                  </Typography>
                </Button>
              </Box>
              <Box>
                {/* <Button
                  // onClick={handleSendResetLink}
                  size="small"
                  color="primary"
                  sx={{ borderRadius: "10px" }}
                  variant="contained"
                >
                  <Typography textTransform="none" fontSize="15px">
                    Send Reset Link
                  </Typography>
                </Button> */}
                <Button
                  onClick={handleSendResetLink}
                  size="small"
                  color="primary"
                  sx={{ borderRadius: "10px" }}
                  variant="contained"
                  disabled={!!forgotPasswordEmailError || !forgotPasswordEmail}
                >
                  <Typography textTransform="none" fontSize="15px">
                    Send Reset Link
                  </Typography>
                </Button>
              </Box>
            </Box>
          </DialogActions>
        </Dialog>
        <Snackbar
          open={toast.open}
          autoHideDuration={4000}
          onClose={handleCloseToast}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Alert
            onClose={handleCloseToast}
            severity={toast.severity}
            variant="filled"
            sx={{ width: "100%" }}
          >
            {toast.message}
          </Alert>
        </Snackbar>
      </Box>
    </form>
  );
};

export default LoginComponent;
