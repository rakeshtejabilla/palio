import {
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  Alert,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import EmailIcon from "../../assets/Icons/EmailIcon";
import LockIcon from "../../assets/Icons/LockIcon";
import { Visibility, VisibilityOff, Person } from "@mui/icons-material";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginCloudUserAPI } from "../../service/services/cloud/userService";

const CLOUD_GRAPHQL_URL =
  import.meta.env.VITE_LLM_CLOUD_BACKEND_BASE_URL ||
  "http://localhost:3502/graphql";

const CloudLoginComponent = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [checkingSetup, setCheckingSetup] = useState(true);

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

  const [userDetails, setUserDetails] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });

  const [isBtnLoading, setBtnloading] = useState(false);

  useEffect(() => {
    const checkInitialSetup = async () => {
      try {
        const res = await fetch(CLOUD_GRAPHQL_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: "query { isCloudSetupRequired }" }),
        });
        const json = await res.json();
        if (json?.data?.isCloudSetupRequired === true) {
          setSetupRequired(true);
        }
      } catch (err) {
        console.warn("Could not check cloud setup status:", err);
      } finally {
        setCheckingSetup(false);
      }
    };
    checkInitialSetup();
  }, []);

  const handleTextField = (event, key) => {
    setUserDetails((prev) => ({
      ...prev,
      [key]: event.target.value,
      errorMessage: "",
    }));
  };

  const handleInitialSetup = async () => {
    if (
      !userDetails.first_name.trim() ||
      !userDetails.last_name.trim() ||
      !userDetails.email.trim() ||
      userDetails.password.length < 6
    ) {
      setToast({
        open: true,
        severity: "warning",
        message:
          "Please enter first name, last name, valid email, and password (min 6 chars).",
      });
      return;
    }

    try {
      setBtnloading(true);
      const res = await fetch(CLOUD_GRAPHQL_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `
            mutation SetupInitialSuperAdmin($input: CreateSuperAdminInput!) {
              setupInitialSuperAdmin(input: $input) {
                id
                email
              }
            }
          `,
          variables: {
            input: {
              first_name: userDetails.first_name.trim(),
              last_name: userDetails.last_name.trim(),
              email: userDetails.email.trim(),
              password: userDetails.password,
            },
          },
        }),
      });
      const json = await res.json();
      if (json?.errors?.length > 0) {
        throw new Error(json.errors[0].message);
      }

      // Auto-login as the newly created Super Admin
      const { data, errors } = await loginCloudUserAPI({
        email: userDetails.email.trim(),
        password: userDetails.password,
      });

      if (errors && errors.length > 0) {
        throw new Error(errors[0].message);
      }

      if (data?.cloudLogin?.access_token) {
        localStorage.setItem("token", data.cloudLogin.access_token);
        navigate("/cloud/dashboard");
      } else {
        setSetupRequired(false);
        setToast({
          open: true,
          severity: "success",
          message: "Super Admin created! Please log in.",
        });
      }
    } catch (e) {
      setToast({
        open: true,
        severity: "error",
        message: e?.message || "Failed to create Super Admin.",
      });
    } finally {
      setBtnloading(false);
    }
  };

  const handleLogin = async () => {
    try {
      setBtnloading(true);
      const { data, errors } = await loginCloudUserAPI({
        email: userDetails.email,
        password: userDetails.password,
      });

      if (errors && errors.length > 0) {
        throw errors;
      }

      if (data?.cloudLogin && data?.cloudLogin?.access_token) {
        const { access_token, role } = data.cloudLogin;
        if (role === "superadmin" || role === "admin") {
          localStorage.setItem("token", access_token);
          navigate("/cloud/dashboard");
        } else if (role === "teacher") {
          localStorage.setItem("token", access_token);
          navigate("/teacher/palio_management");
        } else if (role === "student") {
          localStorage.setItem("token", access_token);
          navigate("/student/subjects");
        } else {
          throw [
            { message: "Unauthorized: You do not have access to this portal." },
          ];
        }
      }
    } catch (e) {
      setToast({
        open: true,
        severity: "error",
        message:
          e?.[0]?.message ||
          "An error occurred during login. Please try again.",
      });
    } finally {
      setBtnloading(false);
    }
  };

  if (checkingSetup) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <form id="login">
      <Box
        sx={{
          padding: { xs: "10px", sm: "20px 10px", md: "10px" },
          display: "grid",
          flexDirection: "column",
          gap: "22px",
          width: { xs: "400px", sm: "450px", md: "400px", lg: "500px" },
        }}
      >
        {setupRequired && (
          <Box>
            <Typography variant="h5" fontWeight={700} color="primary">
              First-Time Cloud Setup
            </Typography>
            <Typography variant="body2" color="text.secondary">
              No backup or Super Admin found. Create your initial Super Admin
              account to get started.
            </Typography>
          </Box>
        )}

        {setupRequired && (
          <Box display="flex" gap={2}>
            <TextField
              id="firstNameId"
              label="First Name*"
              fullWidth
              variant="outlined"
              size="medium"
              autoComplete="off"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person />
                    </InputAdornment>
                  ),
                },
              }}
              value={userDetails.first_name}
              onChange={(event) => handleTextField(event, "first_name")}
            />
            <TextField
              id="lastNameId"
              label="Last Name*"
              fullWidth
              variant="outlined"
              size="medium"
              autoComplete="off"
              value={userDetails.last_name}
              onChange={(event) => handleTextField(event, "last_name")}
            />
          </Box>
        )}

        <TextField
          sx={{ height: "65px" }}
          id="emailId"
          label={
            setupRequired
              ? "Super Admin Email Id*"
              : "Login ID (e.g. GW-S0001) or Email Id*"
          }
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
          value={userDetails.email}
          onChange={(event) => handleTextField(event, "email")}
        />

        <Box display="flex" flexDirection="column" gap={1}>
          <Box>
            <TextField
              id="passwordId"
              label={setupRequired ? "Password (min 6 chars)*" : "Password*"}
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
                  setupRequired ? handleInitialSetup() : handleLogin();
                }
              }}
              variant="outlined"
              size="medium"
              type={showPassword ? "text" : "password"}
              autoComplete="off"
              value={userDetails.password}
              onChange={(event) => handleTextField(event, "password")}
            />
          </Box>
        </Box>

        <Box display="flex" justifyContent="center">
          <Button
            variant="contained"
            sx={{ borderRadius: "4px", padding: "10px 20px" }}
            disabled={isBtnLoading}
            onClick={setupRequired ? handleInitialSetup : handleLogin}
          >
            {isBtnLoading ? (
              <CircularProgress size="24px" />
            ) : (
              <Typography
                sx={{
                  textTransform: "none",
                  fontWeight: "500",
                  fontSize: "20px",
                }}
              >
                {setupRequired ? "Create Super Admin & Login" : "Login"}
              </Typography>
            )}
          </Button>
        </Box>

        <Snackbar
          open={toast.open}
          autoHideDuration={4000}
          onClose={handleCloseToast}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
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

export default CloudLoginComponent;
