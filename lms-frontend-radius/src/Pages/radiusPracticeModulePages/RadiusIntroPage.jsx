import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import React, { useState } from "react";
import styles from "./Radius_Quiz_Instructions.module.css";
import { useNavigate, useParams } from "react-router-dom";

export default function RadiusIntroPage({ deepTopicId }) {
  const [isChecked, setIsChecked] = useState(false);
  const navigate = useNavigate();
  const topic = useParams().topic;

  const handleCheckBoxChange = (e) => {
    setIsChecked(e.target.checked);
  };

  const handleQuizButton = () => {
    navigate(`/RadiusQuizPage/topicId/${topic}/deepTopicId/${deepTopicId}`);
  };

  return (
    <Box sx={{ backgroundColor: "#f5f7fa", minHeight: "100vh", py: 4 }}>
      <Container maxWidth="md">
        <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "poppins",
              fontWeight: 600,
              color: "primary.main",
              mb: 3,
              textAlign: "center",
            }}
          >
            Instructions
          </Typography>

          <Box
            sx={{ backgroundColor: "#e3f2fd", p: 3, borderRadius: 2, mb: 3 }}
          >
            <Typography
              variant="body1"
              sx={{ fontStyle: "italic", color: "primary.dark" }}
            >
              Here are the Adaptive Learning Test Instructions to help you
              understand the practice test process:
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {/* Before You Start */}
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 500, color: "text.primary", mb: 1 }}
              >
                Before You Start:
              </Typography>
              {/* <Box component="ul" sx={{ pl: 3, "& li": { mb: 1 } }}>
                <Typography component="li">
                  Ensure a <strong>quiet environment</strong> where you can
                  focus without distractions.
                </Typography>
                <Typography component="li">
                  Use a <strong>supported device</strong> (laptop, desktop, or
                  tablet) with a stable internet connection.
                </Typography>
                <Typography component="li">
                  Login using your <strong>assigned student account</strong>.
                </Typography>
              </Box> */}

              <Box component="ul" sx={{ pl: 3, "& li": { mb: 1 } }}>
                <Typography component="li">
                  Ensure a{" "}
                  <Typography component="span" sx={{ fontWeight: 600 }}>
                    quiet environment
                  </Typography>{" "}
                  where you can focus without distractions.
                </Typography>
                <Typography component="li">
                  Use a{" "}
                  <Typography component="span" sx={{ fontWeight: 600 }}>
                    supported device
                  </Typography>{" "}
                  (laptop, desktop, or tablet) with a stable internet
                  connection.
                </Typography>
                <Typography component="li">
                  Login using your{" "}
                  <Typography component="span" sx={{ fontWeight: 600}}>
                    assigned student account
                  </Typography>
                  .
                </Typography>
              </Box>
            </Box>

            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 500, color: "text.primary" }}
              >
                Test Format:
              </Typography>
              <Box component="ul" sx={{ pl: 3, "& li": { mb: 1 } }}>
                {/* <Typography component="li">
                  The test is <strong>adaptive</strong>: the next question's difficulty depends on your response.
                </Typography> */}

                <Typography component="li">
                  The test is{" "}
                  <Typography component="span" sx={{ fontWeight: 600 }}>
                    adaptive
                  </Typography>{" "}
                  the next question's difficulty depends on your response.
                </Typography>
                <Typography component="li">
                  Questions span Bloom's levels: Remember, Understand, Apply,
                  Analyze, Evaluate, and Create.
                </Typography>
              </Box>
            </Box>

            {/* Time Management */}
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 500, color: "text.primary", mb: 1 }}
              >
                Time Management:
              </Typography>
              <Box component="ul" sx={{ pl: 3, "& li": { mb: 1 } }}>
                <Typography component="li">
                  There is no strict time limit unless specified.
                </Typography>
                <Typography component="li">
                  Try to complete the test in one sitting and think carefully
                  about each question.
                </Typography>
              </Box>
            </Box>

            {/* Do's */}
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 500, color: "success.main", mb: 1 }}
              >
                Do's:
              </Typography>
              <Box component="ul" sx={{ pl: 3, "& li": { mb: 1 } }}>
                <Typography component="li">
                  Read each question carefully before answering.
                </Typography>
                <Typography component="li">
                  Try your best on every question.
                </Typography>
                <Typography component="li">
                  Use reasoning — this is about learning, not just scoring.
                </Typography>
              </Box>
            </Box>

            {/* Don'ts */}
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 500, color: "error.main", mb: 1 }}
              >
                Don'ts:
              </Typography>
              <Box component="ul" sx={{ pl: 3, "& li": { mb: 1 } }}>
                <Typography component="li">
                  Don't use calculators or search unless allowed.
                </Typography>
                <Typography component="li">
                  Don't panic if questions seem difficult — that's part of the
                  learning process.
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ mt: 0, mb: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={isChecked}
                  onChange={handleCheckBoxChange}
                  color="primary"
                  sx={{ "& .MuiSvgIcon-root": { fontSize: 28 } }}
                />
              }
              label={
                <Typography
                  variant="body1"
                  sx={{ fontFamily: "poppins", fontWeight: 500 }}
                >
                  I have read and understood the instructions given above
                </Typography>
              }
            />
          </Box>

          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Button
              disabled={!isChecked}
              variant="contained"
              size="large"
              onClick={handleQuizButton}
              sx={{
                px: 6,
                py: 1.5,
                borderRadius: 2,
                fontSize: "1.1rem",
                fontWeight: 600,
                textTransform: "none",
                boxShadow: 2,
                "&:hover": {
                  boxShadow: 4,
                  transform: "translateY(-2px)",
                },
                transition: "all 0.2s",
              }}
            >
              Start Practice
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
