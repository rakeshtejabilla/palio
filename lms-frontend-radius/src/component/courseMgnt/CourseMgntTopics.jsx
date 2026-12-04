import React, { useState } from "react";
import { Button, Typography, Box, CircularProgress } from "@mui/material";
import styled from "./CourseMgntWrapper.module.css";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate, useParams } from "react-router-dom";
import theme from "../../theme";
import CourseTopicsComponent from "./CourseTopicsComponent";
import { updateCourseTopicApi } from "../../service/services/moduleApi";

const CourseMgntTopics = ({
  handleNextAndBack,
  storedCourseInfo,
  getCourseDataReload,
  saveCourseData,
  handleSaveChanges,
}) => {
  const navigate = useNavigate();
  const navigateBack = () => {
    navigate(`/dashboard/edit/course/${storedCourseInfo.course_id}`);
    handleNextAndBack("back");
  };

  const [savedTopicData, setSavedTopicData] = useState();
  const [isBtnLoading, setBtnloading] = useState(false);

  const handleSaveTopicData = (key, value) => {
    setSavedTopicData(value);
    saveCourseData(key, value);
  };

  const generateOrder = (data) => {
    return data.map((topic, topicIndex) => ({
      topic_id: topic.topic_id,
      order: topicIndex + 1,
      subTopic: topic.subTopic.map((subTopic, subIndex) => ({
        sub_topic_id: subTopic.sub_topic_id,
        order: subIndex + 1,
      })),
    }));
  };

  const handleOrderChange = async () => {
    try {
      // console.log(savedTopicData,"order");
      setBtnloading(true);
      const payload = generateOrder(savedTopicData);
      await updateCourseTopicApi(payload);
    } catch (e) {
      console.log(e);
    } finally {
      setBtnloading(false);
      // navigate('/dashboard');
    }
  };

  // const handleSaveTopicData = (key, value) => {
  //   const updatedData = generateOrder(value);
  //   setSavedTopicData(updatedData);
  //   saveCourseData(key, updatedData);
  // };

  // const generateOrder = (data) => {
  //   return data.map((topic, topicIndex) => ({
  //     topic_id: topic.topic_id,
  //     order: topicIndex + 1,
  //     subTopic: topic.subTopic?.map((subTopic, subIndex) => ({
  //       sub_topic_id: subTopic.sub_topic_id,
  //       order: subIndex + 1,
  //     })) || [],
  //     quiz: topic.quiz?.map((quiz, quizIndex) => ({
  //       quiz_id: quiz.quiz_id,
  //       order: quizIndex + 1,
  //     })) || [],
  //     assignment: topic.assignment?.map((assignment, assignmentIndex) => ({
  //       assignment_id: assignment.assignment_id,
  //       order: assignmentIndex + 1,
  //     })) || [],
  //   }));
  // };

  // const handleOrderChange = async () => {
  //   try {
  //     setBtnloading(true);
  //     const orderedData = generateOrder(savedTopicData);

  //     console.log("Updated Order Payload:", orderedData);

  //     await updateCourseTopicApi(orderedData);
  //   } catch (e) {
  //     console.error("Error updating order:", e);
  //   } finally {
  //     setBtnloading(false);
  //   }
  // };

  const handleDashboard = () => {
    navigate("/dashboard");
  };

  return (
    <div className={styled.course_mgnt_main_conatiner}>
      <Box
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
          display: "grid",
          gap: "20px",
        }}
      >
        <Box>
          <Button onClick={() => navigateBack()}>
            <Typography
              component="div"
              sx={{
                textTransform: "none",
                display: "flex",
                alignItems: "center",
              }}
              color="primary"
            >
              <ArrowBackIcon sx={{ marginRight: "5px" }} /> Back
            </Typography>
          </Button>
        </Box>

        <Box
          className={styled.course_mgnt_conatiners}
          sx={{
            padding: "20px",
            gap: "20px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            sx={{
              background: theme.palette.primary.main,
              padding: "15px",
              borderRadius: "20px",
            }}
          >
            <Typography variant="h6" color="white">
              {storedCourseInfo.course_title}
            </Typography>
          </Box>

          <CourseTopicsComponent
            getCourseDataReload={getCourseDataReload}
            storedCourseInfo={storedCourseInfo}
            handleSaveTopicData={handleSaveTopicData}
          />
        </Box>

        <Box
          className={styled.course_mgnt_details_conatiners}
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "30px",
          }}
        >
          <Button
            variant="contained"
            size="large"
            disabled={isBtnLoading}
            onClick={handleOrderChange}
          >
            {isBtnLoading ? (
              <CircularProgress size="24px" />
            ) : (
              <Typography textTransform="none" fontWeight="500">
                Save
              </Typography>
            )}
          </Button>
          <Button
            size="large"
            variant="outlined"
            sx={{ borderWidth: "2px" }}
            onClick={handleDashboard}
          >
            <Typography textTransform="none" fontWeight="500">
              Dashboard
            </Typography>
          </Button>
          {/* <Button variant="contained" size="large" color="white" onClick={handleSaveChanges}>
            <Typography sx={{ textTransform: "none", color: "black" }}>
              Save & Publish
            </Typography>
          </Button> */}
        </Box>
      </Box>
    </div>
  );
};

export default CourseMgntTopics;
