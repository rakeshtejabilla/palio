import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, CircularProgress, Button, Typography } from "@mui/material";
import QuizPage from "../coursesPage/QuizPage";
import AssignmentWrapper from "../assignmentPages/AssignmentWrapper";
import VideoCameraFrontOutlinedIcon from "@mui/icons-material/VideoCameraFrontOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import AssignmentManagement from "../../component/dashBoard/AssignmentManagement";
import RadiusIntroPage from "../radiusPracticeModulePages/RadiusIntroPage";
import {
  adminLiveSessionApi,
  studentLiveSessionApi,
} from "../../service/services/moduleApi";
// import CodeEditor from "./CodeEditor";

const CoursePdfPage = ({
  data,
  quizTopic,
  assignmentTopic,
  onAssignmentSubmit,
  onAssignmentTopicSubmit,
}) => {
  const { sub_topic_file, sub_topic_file_type, quiz, sub_topic_url } = data;
  const [mediaData, setMediaData] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [adminPage, setAdminPage] = useState(false);

  // console.log(data);

  const isQuizPresent = quiz?.length === 0;

  const studentName = window.localStorage.getItem("userName");

  // useEffect(() => {
  //   if (sub_topic_file) {
  //     const encodedUrl = encodeURI(sub_topic_file.replace(/ /g, "+"));
  //     setMediaData(encodedUrl);
  //   } else if (sub_topic_url) {
  //     if (sub_topic_url.includes("drive.google.com/file/d/")) {
  //       const fileId = sub_topic_url.match(/\/d\/(.*?)\//)?.[1];
  //       if (fileId) {
  //         const driveDirectLink = `https://drive.google.com/uc?export=download&id=${fileId}`;
  //         setMediaData(driveDirectLink);
  //       } else {
  //         setMediaData(sub_topic_url);
  //       }
  //     } else {
  //       setMediaData(sub_topic_url);
  //     }
  //   }
  // }, [sub_topic_file, sub_topic_url]);

  useEffect(() => {
    const getRole = window.localStorage.getItem("role");
    if (getRole === "admin") {
      setAdminPage(true);
    }
    let url = "";

    if (sub_topic_file) {
      url = encodeURI(sub_topic_file.replace(/ /g, "+"));
    } else if (sub_topic_url) {
      if (sub_topic_url.includes("drive.google.com/file/d/")) {
        const fileIdMatch = sub_topic_url.match(/\/d\/(.*?)(\/|$)/);
        if (fileIdMatch && fileIdMatch[1]) {
          url = `https://drive.google.com/uc?export=view&id=${fileIdMatch[1]}`;
        } else {
          url = sub_topic_url;
        }
      } else {
        url = sub_topic_url;
      }
    }

    if (
      url &&
      (sub_topic_file_type === "application/pdf" ||
        sub_topic_file_type?.startsWith("image/"))
    ) {
      setIsLoading(true);
    }

    setMediaData(url);
  }, [sub_topic_file, sub_topic_url]);

  const navigate = useNavigate();
  // const today = new Date().toISOString().split("T")[0];
  // console.log(today);
  // const endDate = new Date(data.end_date).toISOString().split("T")[0];

  // console.log(endDate, "data" );
  // console.log(today < data.end_date);
  // console.log(sub_topic_url);

  const handleClick = async (data) => {
    // console.log(data.sub_topic_id);
    let response;
    try {
      if (adminPage) {
        response = await adminLiveSessionApi(data?.sub_topic_id);
      } else {
        response = await studentLiveSessionApi(data?.sub_topic_id);
      }
    } catch (error) {
      throw error;
    } finally {
      // console.log(response);
      window.open(response, "_blank");
    }
  };

  return (
    <>
      <>
        {/* {mediaData && (sub_topic_file?.includes("pdf") || sub_topic_url) ? (
        <div style={{ width: "100%", height: "80vh" }}>
          <iframe
            style={{ width: "100%", height: "80vh" }}
            src={`https://docs.google.com/viewer?url=${encodeURIComponent(mediaData)}&embedded=true&chrome=false&disablePopups=true`}
            // src={`${mediaData}`}
            title="PDF Viewer"
          >
            <p>
              Your browser does not support PDF viewing.
              <a href={mediaData} target="_blank" rel="noopener noreferrer">
                Click here to view the PDF
              </a>
            </p>
          </iframe>
        </div>
      ) : data?.quiz_id ? (
        <QuizPage data={data} quizTopic={quizTopic} />
      ) : data?.assignment_id ? (
        <Box>
          <AssignmentWrapper
            data={data}
            assignmentTopic={assignmentTopic}
            onAssignmentSubmit={onAssignmentSubmit}
            onAssignmentTopicSubmit={onAssignmentTopicSubmit}
          />
        </Box>
      ) : (
        <Box display="flex">
          <img
            src={sub_topic_file}
            alt="Content"
            width="50%"
            height="auto"
            // style={{ borderRadius: "14px", marginBottom: "10px" }}
          />
        </Box>
      )} */}
      </>
      <>
        {isLoading && (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="80vh"
          >
            <CircularProgress />
          </Box>
        )}
        {/* {sub_topic_file_type === "radius-quiz" ? "Quiz 1" } */}
        {sub_topic_file_type === "radius-quiz" ? (
          <RadiusIntroPage />
        ) : mediaData && sub_topic_file_type === "application/pdf" ? (
          <iframe
            style={{
              width: "100%",
              height: "80vh",
              border: "none",
              display: isLoading ? "none" : "block",
            }}
            onLoad={() => setIsLoading(false)}
            src={`https://docs.google.com/viewer?url=${encodeURIComponent(mediaData)}&embedded=true&chrome=false&disablePopups=true`}
            title="PDF Viewer"
          >
            <p>
              Your browser does not support PDF viewing.
              <a href={mediaData} target="_blank" rel="noopener noreferrer">
                Click here to view the PDF
              </a>
            </p>
          </iframe>
        ) : mediaData && sub_topic_file_type?.startsWith("image/") ? (
          // <CodeEditor />
          <Box display="flex">
            <img
              src={mediaData}
              alt="Content"
              width="50%"
              height="auto"
              onLoad={() => setIsLoading(false)}
              style={{ display: isLoading ? "none" : "block" }}
              // style={{ borderRadius: "14px", marginBottom: "10px" }}
            />
          </Box>
        ) : data?.quiz_id ? (
          <QuizPage data={data} quizTopic={quizTopic} />
        ) : data?.assignment_id ? (
          adminPage ? (
            <Box>
              {/* <Button variant="contained">
                <Typography textTransform="none">Open</Typography>
              </Button> */}
              <AssignmentManagement assignData={data} />
            </Box>
          ) : (
            <Box>
              <AssignmentWrapper
                data={data}
                assignmentTopic={assignmentTopic}
                onAssignmentSubmit={onAssignmentSubmit}
                onAssignmentTopicSubmit={onAssignmentTopicSubmit}
              />
            </Box>
          )
        ) : data?.type === "live-class" ? (
          <Box
            display="flex"
            flexDirection="column"
            // justifyContent="center"
            // alignItems="center"
            sx={{
              backgroundColor: "#fff",
              borderRadius: "10px",
              // height: "20vh",
              padding: "20px",
            }}
            gap={2}
          >
            <Box>
              <Typography
                fontSize="21px"
                fontWeight="500"
                sx={{ marginBottom: "6px" }}
              >
                Hello {studentName},
              </Typography>
              <Typography fontSize="18px">
                To join the live session for your class, simply click the "Join
                Live Session" button below.
                <br />
                Once you click the button, you will be directed to the live
                video call where the class will take place.
              </Typography>
            </Box>
            <Box>
              <Typography
                fontSize="18px"
                fontWeight="500"
                sx={{ marginBottom: "8px" }}
              >
                Click the button below to join the session:
              </Typography>
              {/* <Typography sx={{ marginTop: "10px" }}>
                We look forward to seeing you in class!
              </Typography> */}
              <Button
                onClick={() => handleClick(data)}
                variant="contained"
                sx={{ borderRadius: "6px" }}
                startIcon={<VideocamOutlinedIcon />}
              >
                Join now
              </Button>
            </Box>
          </Box>
        ) : (
          <Typography>No content available</Typography>
        )}
      </>
    </>
  );
};

export default CoursePdfPage;
