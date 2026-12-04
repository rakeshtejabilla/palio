import React, { useState, useEffect } from "react";
import styled from "./CourseSuggstionContainer.module.css";
import { Typography, Box, Button, Stack } from "@mui/material";
import DoneIcon from "@mui/icons-material/Done";
import logo from "../../assets/aidownload.jpeg";
import { getAllCourseApi } from "../../service/services/moduleApi";
import { useNavigate, useParams } from "react-router-dom";

function CourseSuggstionContainer({ courseData }) {
  const { id: courseId } = useParams();

  const navigate = useNavigate();
  const [allCourse, setAllCourse] = useState([]);
  useEffect(() => {
    if (courseData) {
      getAllCourseApi().then((data) => {
        if (data?.getAllCourse) {
          const filteredData = data.getAllCourse.filter(
            (item) => item.course_id !== courseData?.course_id
          );
          setAllCourse(filteredData);
        }
      });
    }
  }, [courseData]);

  // const handleStartCourse = () => {
  //   // window.location.
  // }

  const handleStartCourse = (courseId, firstTopic, firstSubTopic) => {
    localStorage.setItem("selectedTopic", JSON.stringify(firstTopic));
    localStorage.setItem("selectedSubTopic", JSON.stringify(firstSubTopic));
    navigate(`/course-view-page/${courseId}`, {
      state: {
        topicId: firstTopic,
        subTopicId: firstSubTopic,
      },
    });
  };

  return (
    <div className={styled.suggestion_main_container}>
      <Box
        className={styled.suggestion_container}
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
          display: "flex",
          flexDirection: {
            xs: "column",
            sm: "column",
            md: "row",
            lg: "flex",
            xl: "flex",
          },
          justifyContent: "space-between",
        }}
      >
        <Box
          className={styled.learn_container}
          sx={
            allCourse?.length
              ? {
                  width: {
                    xs: "100%",
                    sm: "100%",
                    md: "55%",
                    lg: "55%",
                    xl: "55%",
                  },
                }
              : { width: "100%" }
          }
        >
          <Typography variant="h4">What you will learn</Typography>
          <div className={styled.lear_content}>
            {courseData?.what_you_will_learn?.length > 0 &&
              courseData?.what_you_will_learn.map((item) => (
                <div className={styled.learn_content_item} key={item.id}>
                  <DoneIcon color="primary" />
                  <Typography variant="body1">{item.description}</Typography>
                </div>
              ))}
          </div>
        </Box>
        {courseData && courseData.is_subscribed ? (
          <Box
            className={styled.suggested_course_container}
            sx={{
              width: {
                xs: "100%",
                sm: "100%",
                md: "40%",
                lg: "40%",
                xl: "40%",
              },
            }}
          >
            <Typography variant="h4">Course</Typography>
            <div className={styled.courses_cointainer}>
              <Stack direction={"column"} gap={2}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() =>
                    handleStartCourse(
                      courseId,
                      courseData?.topic?.[0],
                      courseData?.topic?.[0]?.subTopic?.[0]
                    )
                  }
                >
                  Start Course
                </Button>
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={() => navigate("/courses")}
                >
                  Explore More
                </Button>
              </Stack>
            </div>
          </Box>
        ) : (
          ""
        )}
        <Box
          className={styled.suggested_course_container}
          sx={{
            width: { xs: "100%", sm: "100%", md: "45%", lg: "45%", xl: "45%" },
          }}
        >
          <Typography variant="h4" fontWeight="500">
            Suggested Courses
          </Typography>
          <div className={styled.courses_cointainer}>
            {allCourse.length ? (
              allCourse.slice(0, 3).map((item) => (
                <div
                  key={item.course_id}
                  className={styled.course_item}
                  onClick={() => handelCourseRoute(item.course_id)}
                >
                  <img
                    src={logo}
                    alt="img"
                    style={{ borderRadius: "5px", width: "60%" }}
                  ></img>

                  <div className={styled.course_item_content}>
                    <div className={styled.course_itemheading}>
                      <Typography variant="body1">
                        {item.course_title}
                      </Typography>
                    </div>
                    <Typography
                      variant="body2"
                      sx={{
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        WebkitLineClamp: 3,
                        lineHeight: "1.5",
                        maxHeight: "4.5em",
                      }}
                    >
                      {item.course_description}
                    </Typography>
                  </div>
                </div>
              ))
            ) : (
              <Typography variant="h6">No course are available</Typography>
            )}
          </div>
        </Box>
      </Box>
    </div>
  );
}

export default CourseSuggstionContainer;
