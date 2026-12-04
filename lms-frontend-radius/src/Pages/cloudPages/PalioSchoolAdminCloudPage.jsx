import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Snackbar,
  Typography,
  Card,
  CardContent,
  Chip,
  Grid,
} from "@mui/material";
import { CloudDownload, BookOpen } from "lucide-react";
import { useState, useEffect } from "react";
import { startPullSyncApi, getSyncJobApi } from "../../service/services/localSyncJobsApi";
import { getSchoolAllocatedSubjectsAPI } from "../../service/services/cloud/curriculumService";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../../utils/getCurrentUser";

const PalioSchoolAdminCloudPage = () => {
  const [isBtnLoading, setBtnloading] = useState(false);
  const [allocatedSubjects, setAllocatedSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const navigate = useNavigate();

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "warning",
  });

  const currentUser = getCurrentUser();

  useEffect(() => {
    if (currentUser?.school_id) {
      setLoadingSubjects(true);
      getSchoolAllocatedSubjectsAPI(currentUser.school_id)
        .then((res) => {
          setAllocatedSubjects(res?.data?.schoolAllocatedSubjects || []);
        })
        .catch((err) => console.error("Error loading allocated subjects:", err))
        .finally(() => setLoadingSubjects(false));
    }
  }, [currentUser?.school_id]);

  const handleCloudPull = async () => {
    try {
      setBtnloading(true);
      if (currentUser && currentUser.role === "admin") {
        // Pull all school data (School, Curriculum, Batches, Users, Enrollments, Stats, Summaries) into local offline DB
        const res = await startPullSyncApi([
          "SCHOOLS",
          "CURRICULUM",
          "BATCHES",
          "USERS",
          "USER_BATCH_ENROLLMENTS",
          "USER_CLASS_ENROLLMENTS",
          "USER_QUESTION_STATS",
          "USER_DEEP_TOPIC_SUMMARY",
        ]);
        const jobId = res?.data?.pullDataFromCloud?.id;

        setToast({
          open: true,
          message: "Syncing data to local LMS... Please wait.",
          severity: "info",
        });

        // Poll job status until complete or failed
        let isDone = false;
        let attempts = 0;
        while (!isDone && attempts < 15) {
          await new Promise((r) => setTimeout(r, 1000));
          attempts++;
          try {
            if (jobId) {
              const statusRes = await getSyncJobApi(jobId);
              const job = statusRes?.data?.getSyncJob;
              if (job?.status === "COMPLETED") {
                isDone = true;
                setToast({
                  open: true,
                  message: "Data pulled successfully! Redirecting to local login...",
                  severity: "success",
                });
                break;
              } else if (job?.status === "FAILED") {
                isDone = true;
                setToast({
                  open: true,
                  message: `Sync failed: ${job?.error_message || "Unknown error"}`,
                  severity: "error",
                });
                setBtnloading(false);
                return;
              }
            }
          } catch (e) {
            console.error("Polling error:", e);
          }
        }

        setTimeout(() => {
          navigate("/login");
          localStorage.removeItem("token");
        }, 1800);
      }
    } catch (error) {
      setToast({
        open: true,
        message: `${error?.message || error}`,
        severity: "error",
      });
    } finally {
      setBtnloading(false);
    }
  };

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{ maxWidth: 800, mx: "auto", textAlign: "center" }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: "#1976d2", mb: 1 }}>
          School Cloud Portal
        </Typography>
        <Typography variant="body1" sx={{ color: "#666", mb: 4 }}>
          Welcome, <b>{currentUser?.first_name} {currentUser?.last_name}</b>. Review your school's assigned curriculum and sync it to your local offline server.
        </Typography>

        {/* Allocated Subjects Card */}
        <Card sx={{ mb: 4, borderRadius: "12px", border: "1px solid #e0e0e0", textAlign: "left" }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <BookOpen size={22} color="#1976d2" />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Curriculum Allocated by Super Admin ({allocatedSubjects.length} Subjects)
              </Typography>
            </Box>

            {loadingSubjects ? (
              <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
                <CircularProgress size={24} />
              </Box>
            ) : allocatedSubjects.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No subjects have been allocated to your school yet. Please contact the platform Super Admin.
              </Typography>
            ) : (
              <Grid container spacing={1.5}>
                {allocatedSubjects.map((sub) => (
                  <Grid item key={sub.id}>
                    <Chip
                      color="primary"
                      variant="outlined"
                      label={`${sub.class?.name || "Class"}: ${sub.name}`}
                      sx={{ fontWeight: 500 }}
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </CardContent>
        </Card>

        {/* Sync Button */}
        <Box
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          sx={{ my: 3 }}
        >
          <Button
            onClick={() => handleCloudPull()}
            disabled={isBtnLoading}
            variant="contained"
            sx={{
              height: "65px",
              width: "360px",
              borderRadius: "10px",
              gap: "15px",
              background: "#1976d2",
              boxShadow: "0 4px 14px rgba(25, 118, 210, 0.3)",
            }}
          >
            {isBtnLoading ? (
              <CircularProgress size="26px" color="inherit" />
            ) : (
              <>
                <CloudDownload size={30} />
                <Typography textTransform="none" fontSize="22px" fontWeight="600">
                  Pull Data to Local LMS
                </Typography>
              </>
            )}
          </Button>
          <Typography fontSize="14px" sx={{ pt: 1.5, color: "gray" }}>
            Pulls allocated curriculum, questions, schools, and users into your local offline database.
          </Typography>
        </Box>
      </Box>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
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
};

export default PalioSchoolAdminCloudPage;
