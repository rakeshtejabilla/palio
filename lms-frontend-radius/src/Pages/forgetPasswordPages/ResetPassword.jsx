import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  IconButton,
  InputAdornment,
  Button,
  Link,
  LinearProgress,
} from "@mui/material";
import { Visibility, VisibilityOff, Lock } from "@mui/icons-material";
import CircleOutlinedIcon from "@mui/icons-material/CircleOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { resetPasswordApi } from "../../service/services/loginApi";
import { useLocation } from "react-router-dom";

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

export default function ResetPassword() {
  const query = useQuery();
  const token = query.get("token");

  const [showPassword, setShowPassword] = React.useState(false);
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [errors, setErrors] = React.useState({ confirmPassword: "" });

  const toggleVisibility = () => setShowPassword((prev) => !prev);

  const getPasswordStrength = (value) => {
    const checks = {
      length: value.length >= 8,
      uppercase: /[A-Z]/.test(value),
      lowercase: /[a-z]/.test(value),
      number: /\d/.test(value),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(value),
    };
    const passedChecks = Object.values(checks).filter(Boolean).length;
    const strength =
      passedChecks <= 2
        ? "Weak"
        : passedChecks === 3 || passedChecks === 4
          ? "Medium"
          : "Strong";
    return { strength, score: passedChecks, checks };
  };

  const handleSubmit = async () => {
    let confirmPasswordError = "";

    const { score } = getPasswordStrength(password);
    if (score < 5) {
      return;
    }

    if (password !== confirmPassword) {
      confirmPasswordError = "Passwords do not match.";
    }

    setErrors({ confirmPassword: confirmPasswordError });

    if (!confirmPasswordError) {
      let payload = {
        token: token,
        password: password,
      };
      let response;
      try {
        response = await resetPasswordApi(payload);
      } catch (error) {
        throw error;
      } 
      // finally {
      //   console.log(response, "Password reset successful");
      // }
    }
  };

  const { strength, score, checks } = getPasswordStrength(password);

  const getColor = () => {
    if (score <= 2) return "error";
    if (score === 3 || score === 4) return "warning";
    return "success";
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      bgcolor="#F0EAD6"
    >
      <Card sx={{ maxWidth: 500, width: "100%", borderRadius: 4, p: 3 }}>
        <CardContent>
          <Typography
            variant="h5"
            align="center"
            fontWeight="bold"
            gutterBottom
          >
            Reset Your Password
          </Typography>

          <Box mt={2}>
            <TextField
              // sx={{ height: "65px" }}
              type={showPassword ? "text" : "password"}
              label="New password*"
              variant="outlined"
              fullWidth
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="primary" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={toggleVisibility} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Password Strength Meter */}
            <Box mb={1}>
              <LinearProgress
                variant="determinate"
                value={(score / 5) * 100}
                color={getColor()}
                sx={{ height: 8, borderRadius: 5 }}
              />
              <Typography variant="body2" color={getColor()}>
                Strength: {strength}
              </Typography>
            </Box>

            {/* Password Requirement Checklist */}
            <Box ml={1} display="flex" flexDirection="column">
              <Box display="flex" alignItems="center" gap={0.3}>
                {checks.length ? (
                  <CheckCircleIcon fontSize="small" color="success" />
                ) : (
                  <CircleOutlinedIcon fontSize="small" color="text.secondary" />
                )}
                <Typography
                  variant="caption"
                  fontSize="15px"
                  fontWeight="500"
                  color={checks.length ? "success" : "text.secondary"}
                >
                  At least 8 characters
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={0.3}>
                {checks.uppercase ? (
                  <CheckCircleIcon fontSize="small" color="success" />
                ) : (
                  <CircleOutlinedIcon fontSize="small" color="text.secondary" />
                )}
                <Typography
                  variant="caption"
                  fontSize="15px"
                  fontWeight="500"
                  color={checks.uppercase ? "green" : "text.secondary"}
                >
                  One uppercase letter
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={0.3}>
                {checks.lowercase ? (
                  <CheckCircleIcon fontSize="small" color="success" />
                ) : (
                  <CircleOutlinedIcon fontSize="small" color="text.secondary" />
                )}
                <Typography
                  variant="caption"
                  fontSize="15px"
                  fontWeight="500"
                  color={checks.lowercase ? "green" : "text.secondary"}
                >
                  One lower case
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={0.3}>
                {checks.number ? (
                  <CheckCircleIcon fontSize="small" color="success" />
                ) : (
                  <CircleOutlinedIcon fontSize="small" color="text.secondary" />
                )}
                <Typography
                  variant="caption"
                  fontSize="15px"
                  fontWeight="500"
                  color={checks.number ? "success" : "text.secondary"}
                >
                  One number
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={0.3}>
                {checks.special ? (
                  <CheckCircleIcon fontSize="small" color="success" />
                ) : (
                  <CircleOutlinedIcon fontSize="small" color="text.secondary" />
                )}
                <Typography
                  variant="caption"
                  fontSize="15px"
                  fontWeight="500"
                  color={checks.special ? "green" : "text.secondary"}
                >
                  One special character
                </Typography>
              </Box>
              {/* <Typography
                variant="caption"
                fontSize="15px"
                fontWeight="500"
                color={checks.lowercase ? "success" : "text.secondary"}
              >
                One lowercase letter
              </Typography>
              <Typography
                variant="caption"
                fontSize="15px"
                fontWeight="500"
                color={checks.number ? "success" : "text.secondary"}
              >
                One number
              </Typography>
              <Typography
                variant="caption"
                fontSize="15px"
                fontWeight="500"
                color={checks.special ? "success" : "text.secondary"}
              >
                One special character
              </Typography> */}
            </Box>

            <TextField
              sx={{ height: "65px", mt: 2 }}
              type={showPassword ? "text" : "password"}
              label="Confirm password*"
              variant="outlined"
              fullWidth
              margin="normal"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="primary" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={toggleVisibility} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* <Typography variant="body2" align="center" mt={2}>
              Token Expired or Not Valid token?{" "}
              <Link href="#">Resend link</Link>
            </Typography> */}
            <Box width="100%" display="flex" justifyContent="center">
              <Button
                variant="contained"
                // fullWidth
                sx={{ borderRadius: 1, boxShadow: 2 }}
                onClick={handleSubmit}
              >
                <Typography textTransform="none" fontWeight="600">
                  Reset and Save
                </Typography>
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
