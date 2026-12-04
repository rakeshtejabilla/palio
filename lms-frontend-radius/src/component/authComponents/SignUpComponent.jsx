import { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  TextField,
  Tooltip,
  Typography,
  FormControl,
  MenuItem,
  Select,
  InputLabel,
  Chip,
  Snackbar,
  Alert,
} from "@mui/material";
import EmailIcon from "../../assets/Icons/EmailIcon";
import LockIcon from "../../assets/Icons/LockIcon";
import ProfileIcon from "../../assets/Icons/ProfileIcon";
import PhoneIcon from "../../assets/Icons/PhoneIcon";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import CachedIcon from "@mui/icons-material/Cached";
import theme from "../../theme";
import generateCaptcha from "../../utils/randomTextGenerator";
import { createStudentAPI } from "../../service/services/loginApi";
import { useNavigate } from "react-router-dom";
import VerifiedIcon from "@mui/icons-material/Verified";

const SignUpComponent = ({ handelSignUpLoginRoute }) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[6-9]\d{9}$/;

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [verificationSent, setVerificationSent] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const [userDetails, setUserDetails] = useState({
    email: "",
    phone: "",
    first_name: "",
    last_name: "",
    password: "",
  });

  // const [errorDetails, setErrorDetails] = useState({
  //   email: false,
  //   phone: false,
  //   first_name: false,
  //   last_name: false,
  //   password: false,
  // });

  const [errorDetails, setErrorDetails] = useState({
    email: "",
    phone: "",
    first_name: "",
    last_name: "",
    password: "",
  });
  const [isBtnLoading, setBtnloading] = useState(false);
  const [captchaCode, setCaptchaCode] = useState(generateCaptcha());
  const [userTypedCaptcha, setUserTypedCaptcha] = useState("");
  const [captchaError, setCaptchError] = useState("");

  const userRolesList = [
    {
      label: "Admin",
      value: "ADMIN",
    },
    {
      label: "Teacher",
      value: "TEACHER",
    },
    {
      label: "Student",
      value: "STUDENT",
    },
  ];

  const [userRole, setUserRole] = useState(userRolesList[2].value);

  const cleanInput = (value) => {
    return value ? value.trim() : value;
  };

  const handleRegenrateText = () => {
    setCaptchaCode(generateCaptcha());
    setUserTypedCaptcha("");
  };

  const validateCaptchaCode = () => {
    if (!userTypedCaptcha) {
      setCaptchError("Captcha is required");
      return false;
    }
    if (userTypedCaptcha !== captchaCode) {
      if (submitted) {
        // Only show incorrect message after submission
        setCaptchError("Incorrect captcha");
      }
      return false;
    }
    setCaptchError("");
    return true;
  };

  const handleTypedCaptcha = (event) => {
    setUserTypedCaptcha(event.target.value);
    // Clear error when typing
    if (submitted) {
      setCaptchError("");
    }
  };

  const validateUserDetails = (key = "") => {
    let isValid = true;

    const validatePassword = (password) => {
      if (!password) return "Password is required";
      if (password.length < 8) return "Password too short";
      const hasLower = /[a-z]/.test(password);
      const hasUpper = /[A-Z]/.test(password);
      const hasNumber = /[0-9]/.test(password);
      const hasSpecial = /[^A-Za-z0-9]/.test(password);
      if (!(hasLower && hasUpper && hasNumber && hasSpecial))
        return "Weak password";
      return "";
    };

    if (key) {
      const value = userDetails[key];
      const trimmedValue = value.trim();

      // if (!value && key !== "phone") {
      //   setErrorDetails((prev) => ({ ...prev, [key]: true }));
      //   isValid = false;
      // }
      if (
        (!trimmedValue && key !== "phone") ||
        (key === "first_name" && !trimmedValue) ||
        (key === "last_name" && !trimmedValue)
      ) {
        setErrorDetails((prev) => ({ ...prev, [key]: true }));
        isValid = false;
      }
      // else if (key === "email") {
      //   if (!emailRegex.test(value)) {
      //     setErrorDetails((prev) => ({ ...prev, email: true }));
      //     isValid = false;
      //   } else {
      //     // Reset email error if it's valid format
      //     setErrorDetails((prev) => ({ ...prev, email: false }));
      //   }
      // }
      else if (key === "email") {
        if (!trimmedValue) {
          setErrorDetails((prev) => ({ ...prev, email: true }));
          isValid = false;
        } else if (!emailRegex.test(trimmedValue)) {
          setErrorDetails((prev) => ({ ...prev, email: true }));
          isValid = false;
        } else {
          setErrorDetails((prev) => ({ ...prev, email: false }));
        }
      }
      // else if (key === "phone" && value && !phoneRegex.test(value)) {
      //   setErrorDetails((prev) => ({ ...prev, phone: true }));
      //   isValid = false;
      // }
      // else if (
      //   key === "phone" &&
      //   trimmedValue &&
      //   !phoneRegex.test(trimmedValue)
      // ) {
      //   setErrorDetails((prev) => ({ ...prev, phone: true }));
      //   isValid = false;
      // }
      else if (key === "phone") {
        if (trimmedValue && !phoneRegex.test(trimmedValue)) {
          setErrorDetails((prev) => ({
            ...prev,
            phone: "Enter a valid 10-digit mobile number",
          }));
          isValid = false;
        } else {
          setErrorDetails((prev) => ({ ...prev, phone: false }));
        }
      } else if (key === "password") {
        const error = validatePassword(value);
        if (error) {
          setErrorDetails((prev) => ({ ...prev, password: error }));
          isValid = false;
        } else {
          setErrorDetails((prev) => ({ ...prev, password: "" }));
        }
      } else {
        setErrorDetails((prev) => ({ ...prev, [key]: false }));
      }

      return isValid;
    }

    // Validate all fields (on submit)
    Object.entries(userDetails).forEach(([field, value]) => {
      const trimmedValue = value?.trim();

      // if (!value && field !== "phone") {
      //   if (field === "password") {
      //     setErrorDetails((prev) => ({
      //       ...prev,
      //       password: "Password is required",
      //     }));
      //   } else {
      //     setErrorDetails((prev) => ({ ...prev, [field]: true }));
      //   }
      //   isValid = false;
      // }
      if (
        (!trimmedValue && field !== "phone") ||
        (field === "first_name" && !trimmedValue) ||
        (field === "last_name" && !trimmedValue)
      ) {
        if (field === "password") {
          setErrorDetails((prev) => ({
            ...prev,
            password: "Password is required",
          }));
        } else {
          setErrorDetails((prev) => ({ ...prev, [field]: true }));
        }
        isValid = false;
      } else if (field === "email" && !emailRegex.test(value)) {
        setErrorDetails((prev) => ({ ...prev, email: true }));
        isValid = false;
      }
      // else if (field === "phone" && value && !phoneRegex.test(value)) {
      //   setErrorDetails((prev) => ({ ...prev, phone: true }));
      //   isValid = false;
      // }
      else if (key === "phone") {
        if (trimmedValue && !phoneRegex.test(trimmedValue)) {
          setErrorDetails((prev) => ({
            ...prev,
            phone: "Enter a valid 10-digit mobile number",
          }));
          isValid = false;
        } else {
          setErrorDetails((prev) => ({ ...prev, phone: false }));
        }
      } else if (field === "password") {
        const error = validatePassword(value);
        if (error) {
          setErrorDetails((prev) => ({ ...prev, password: error }));
          isValid = false;
        } else {
          setErrorDetails((prev) => ({ ...prev, password: "" }));
        }
      } else {
        setErrorDetails((prev) => ({ ...prev, [field]: false }));
      }
    });

    return isValid;
  };
 
  const handleTextField = (event, key) => {
    let newValue = event.target.value;

    // For all text fields except password, remove leading spaces
    if (key !== "password") {
      newValue = newValue.replace(/^\s+/, ""); // Remove leading spaces
    }

    // For email specifically, also prevent any spaces
    if (key === "email") {
      newValue = newValue.replace(/\s/g, ""); // Remove all spaces
    }

    setUserDetails((prev) => ({
      ...prev,
      [key]: newValue,
    }));

    // Clear the error when the user is typing
    setErrorDetails((prev) => ({
      ...prev,
      [key]: key === "password" ? "" : false,
    }));

    // Only validate phone number on blur or submission
    if (
      submitted ||
      ((key === "phone" || key === "first_name" || key === "last_name") &&
        event.type === "blur")
    ) {
      setTimeout(() => validateUserDetails(key), 0);
    }
  };

  const handleCreateAccount = async () => {
    setSubmitted(true);
    // console.log(data, "create");

    // Create cleaned payload
    const cleanedPayload = {
      email: cleanInput(userDetails.email),
      phone: cleanInput(userDetails.phone),
      firstName: cleanInput(userDetails.first_name),
      lastName: cleanInput(userDetails.last_name),
      password: userDetails.password,
      userRole: userRole,
      status: true,
    };

    try {
      if (validateUserDetails("") && validateCaptchaCode()) {
        setBtnloading(true);

        // const { data, errors } = await createStudentAPI({
        //   email: userDetails.email,
        //   phone: userDetails.phone,
        //   firstName: userDetails.first_name,
        //   lastName: userDetails.last_name,
        //   password: userDetails.password,
        //   userRole: userRole,
        //   status: true,
        // });

        const { data, errors } = await createStudentAPI({
          email: cleanedPayload.email,
          phone: cleanedPayload.phone,
          firstName: cleanedPayload.firstName,
          lastName: cleanedPayload.lastName,
          password: cleanedPayload.password,
          userRole: userRole,
          status: false,
        });
      
        if (errors && errors.length > 0) {
          const emailExists = errors.some((e) => e.code.includes("23505"));
          if (emailExists) {
            setErrorDetails((prev) => ({ ...prev, email: true }));
            setSnackbarMessage("Email already exists");
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
            return;
          } else {
            setSnackbarMessage("Please check your email account.");
            setSnackbarSeverity("success");
            setSnackbarOpen(true);
          }
        }

        if (data?.createStudent?.userData?.user_id) {
          try {
            // await sendVerificationEmailAPI(userDetails.email);
            setVerificationSent(true);

            setSnackbarMessage(
              "Account created! Please check your email to verify your account."
            );
            setSnackbarSeverity("success");
            setSnackbarOpen(true);

            setUserDetails({
              email: "",
              phone: "",
              first_name: "",
              last_name: "",
              password: "",
            });
            setCaptchaCode(generateCaptcha());
            setUserTypedCaptcha("");
            setSubmitted(false);

            // navigate("/");
          } catch (error) {
            setSnackbarMessage(
              "Failed to send verification email. Please contact support."
            );
            setSnackbarSeverity("error");
            setSnackbarOpen(true);
          }
        }
      }
    } catch (e) {
      setSnackbarMessage("Account creation failed. Please try again.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      throw e;
    } finally {
      // setSnackbarMessage(
      //   "Please check your email account."
      // );
      // setSnackbarSeverity("success");
      setBtnloading(false);
    }
  };

  return (
    <form id="signUp">
      <Box
        sx={{
          padding: { xs: "0px", sm: "0px", md: "10px" },
          display: "flex",
          flexDirection: "column",
          gap: "30px",
          width: { xs: "100%", sm: "100%", md: "400px", lg: "500px" },
        }}
      >
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={6000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: "top", horizontal: "left" }}
        >
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity={snackbarSeverity}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
        <TextField
          sx={{ height: "65px" }}
          id="emailId"
          label="Email Id*"
          type="email"
          error={submitted && Boolean(errorDetails.email)}
          // helperText={
          //   submitted && errorDetails.email
          //     ? !userDetails.email
          //       ? "Email is required"
          //       : !emailRegex.test(userDetails.email)
          //         ? "Invalid email format"
          //         : "Email already exists"
          //     : ""
          // }
          helperText={
            submitted && errorDetails.email
              ? !userDetails.email
                ? "Email is required"
                : !emailRegex.test(userDetails.email)
                  ? "Invalid email format (no spaces allowed)"
                  : "Email already exists"
              : ""
          }
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  {/* <EmailIcon /> */}
                  <EmailIcon color={verificationSent ? "success" : "inherit"} />
                </InputAdornment>
              ),
              endAdornment: verificationSent && (
                <InputAdornment position="end">
                  <Chip
                    icon={<VerifiedIcon color="info" />}
                    label="Verify Email"
                    color="info"
                    size="small"
                  />
                </InputAdornment>
              ),
            },
          }}
          variant="outlined"
          size="medium"
          autoComplete="off"
          value={userDetails.email}
          onChange={(event) => handleTextField(event, "email")}
          // onBlur={(event) => handleTextField(event, "email")}
        />

        <TextField
          id="mobileNo"
          sx={{ height: "65px" }}
          label="Mobile No*"
          type="tel"
          error={submitted && errorDetails.phone}
          helperText={
            submitted && errorDetails.phone
              ? "Enter a valid 10-digit mobile number"
              : ""
          }
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <PhoneIcon />
                </InputAdornment>
              ),
            },
          }}
          variant="outlined"
          size="medium"
          autoComplete="tel"
          value={userDetails.phone}
          onChange={(event) => handleTextField(event, "phone")}
          onBlur={(event) => handleTextField(event, "phone")}
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "3fr", sm: "3fr", md: "3fr 3fr" },
            gap: "20px",
          }}
        >
          <TextField
            id="firstName"
            label="First Name*"
            fullWidth
            sx={{ height: "65px" }}
            error={submitted && errorDetails.first_name}
            helperText={
              submitted && errorDetails.first_name
                ? "First name is required"
                : ""
            }
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <ProfileIcon />
                  </InputAdornment>
                ),
              },
            }}
            variant="outlined"
            size="medium"
            value={userDetails.first_name}
            onChange={(event) => handleTextField(event, "first_name")}
            onBlur={(event) => handleTextField(event, "first_name")}
          />
          <TextField
            id="lastName"
            sx={{ height: "65px" }}
            label="Last Name*"
            fullWidth
            error={submitted && errorDetails.last_name}
            helperText={
              submitted && errorDetails.last_name ? "Last name is required" : ""
            }
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <ProfileIcon />
                  </InputAdornment>
                ),
              },
            }}
            variant="outlined"
            size="medium"
            value={userDetails.last_name}
            onChange={(event) => handleTextField(event, "last_name")}
            onBlur={(event) => handleTextField(event, "last_name")}
          />
        </Box>

        <TextField
          id="password"
          label="Password*"
          sx={{ height: "65px" }}
          fullWidth
          error={submitted && Boolean(errorDetails.password)}
          helperText={
            submitted && errorDetails.password ? errorDetails.password : ""
          }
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
          variant="outlined"
          size="medium"
          type={showPassword ? "text" : "password"}
          // autoComplete="new-password"
          autoComplete="off"
          value={userDetails.password}
          onChange={(event) => handleTextField(event, "password")}
        />

        <Box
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
            error={submitted && Boolean(captchaError)}
            helperText={submitted ? captchaError : ""}
            value={userTypedCaptcha}
            onChange={handleTypedCaptcha}
          />
        </Box>

        <Button
          variant="contained"
          sx={{ marginX: "20px" }}
          disabled={isBtnLoading}
          onClick={handleCreateAccount}
        >
          {isBtnLoading ? (
            <CircularProgress size="24px" />
          ) : (
            <Typography sx={{ textTransform: "none" }}>
              Create Account
            </Typography>
          )}
        </Button>

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
          }}
        >
          Already have an account ?
          <Button
            variant="outlined"
            sx={{ marginX: { xs: "5px", sm: "5px", md: "20px" } }}
            onClick={() => handelSignUpLoginRoute(true)}
          >
            <Typography sx={{ textTransform: "none" }}>Login</Typography>
          </Button>
        </Box>
      </Box>
    </form>
  );
};

export default SignUpComponent;
