import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Box, Typography, CircularProgress, Alert } from "@mui/material";

const EmailVerificationPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [loading, setLoading] = useState(true);
  const [verificationStatus, setVerificationStatus] = useState(null);

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const res = await verifyEmailTokenAPI(token);
        if (res.success) {
          setVerificationStatus("success");
        } else {
          setVerificationStatus("error");
        }
      } catch (e) {
        setVerificationStatus("error");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      verifyEmail();
    } else {
      setVerificationStatus("error");
      setLoading(false);
    }
  }, [token]);

  return (
    <Box sx={{ p: 4, textAlign: "center" }}>
      {loading ? (
        <CircularProgress />
      ) : verificationStatus === "success" ? (
        <Alert severity="success">
          Email verified successfully! .
        </Alert>
      ) : (
        <Alert severity="error">
          Invalid or expired verification link.
        </Alert>
      )}
    </Box>
  );
};

export default EmailVerificationPage;
