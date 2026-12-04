import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Link,
  Snackbar,
  Alert,
} from "@mui/material";
import { useLocation, useNavigate} from "react-router-dom";
import { verifyAccountApi } from "../../service/services/loginApi";
import theme from "../../theme";
import logo from "../../assets/logo.png"

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

export default function EmailVerificationSucess() {
  const navigate = useNavigate();

  const query = useQuery();
  const token = query.get("token");

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "warning",
  });

  const handleCreateStudentEmailVerification = async () => {
    // console.log("Token:", token);
    let response;
    try {
      response = await verifyAccountApi(token);
    } catch (error) {
      throw error;
    } finally {
      // console.log(response.data.verifyAccount);
      if (response.data.verifyAccount === "Account successfully verified!") {
        navigate("/registration-success");
      } else {
      }
    }
  };

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      sx={{ backgroundColor: `${theme.palette.primary.dark}` }}
    >
      <Box sx={{ position: "absolute", top: "5%", left: "2%" }}>
        <img src={logo} alt="img" style={{ width: "150px" }}></img>
      </Box>
      <Card sx={{ maxWidth: 700, width: "100%", borderRadius: 2, p: 5 }}>
        <CardContent>
          <Typography
            variant="h5"
            align="center"
            fontWeight="600"
            // gutterBottom
          >
            Please click on verify for successful registration
          </Typography>

          {/* <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            Token Expired or Not Valid token?{" "}
            <Link href="#" color="primary">
              Resend link
            </Link>
          </Typography> */}

          <Box mt={3} display="flex" justifyContent="center">
            <Button
              variant="contained"
              onClick={handleCreateStudentEmailVerification}
              sx={{
                borderRadius: "6px",
                px: 4,
                boxShadow: 3,
              }}
            >
              <Typography textTransform="none" fontWeight="600">
                Verify
              </Typography>
            </Button>
          </Box>
        </CardContent>
      </Card>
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
  );
}
