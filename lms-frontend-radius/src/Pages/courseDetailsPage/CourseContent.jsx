import { Stack, Typography, Box } from "@mui/material";
import React, { useState, useEffect } from "react";
import CourseSyllabusAccordion from "../../component/accordation/CourseSyllubsAccordation";
import styled from "./CourseContent.module.css";
import logo from "../../assets/aidownload.jpeg";
import { getAllCourseApi } from "../../service/services/moduleApi";
import { useNavigate } from "react-router-dom";

function CourseContent({ courseData }) {
  const navigate = useNavigate();
  const [allCourse, setAllCourse] = useState([]);
  const [totalCourseTime, setTotalCourseTime] = useState(0);

  // useEffect(() => {
  //   if (courseData) {
  //     getAllCourseApi().then((data) => {
  //       if (data?.getAllCourse) {
  //         const filteredData = data.getAllCourse.filter(
  //           (item) => item.course_id !== courseData?.course_id
  //         );
  //         setAllCourse(filteredData);
  //       }
  //       console.log(courseData);
  //     });
  //   }
  // }, [courseData]);

  useEffect(() => {
    if (courseData) {
      getAllCourseApi().then((data) => {
        if (data?.getAllCourse) {
          const filteredData = data.getAllCourse.filter(
            (item) => item.course_id !== courseData?.course_id
          );
          setAllCourse(filteredData);
        }

        let totalTime = 0;

        courseData?.topic?.forEach((topic) => {
          const subTopicTime = topic?.subTopic?.reduce((sum, sub) => {
            return sum + (sub?.time || 0);
          }, 0);

          const quizTime = topic?.quiz?.reduce((sum, quiz) => {
            return sum + (quiz?.time || 0);
          }, 0);

          totalTime += subTopicTime + quizTime;
        });

        const formatTime = (minutes) => {
          const hrs = Math.floor(minutes / 60);
          const mins = minutes % 60;
          return `${hrs > 0 ? `${hrs}h` : ""} ${mins}m`;
        };

        setTotalCourseTime(totalTime === 0 ? "3hrs" : formatTime(totalTime));
        // setTotalCourseTime(formatTime(totalTime));
      });
    }
  }, [courseData]);

  const handelCourseRoute = (id) => {
    navigate(`/courses/${id}`);
  };

  const topicsData = [
    {
      title: "Module 1: Introduction to React",
      subtopics: [
        {
          title: "What is React?",
          items: [
            "Definition of React",
            "Key features of React",
            "Advantages of using React",
          ],
        },
        {
          title: "Setting up a React project",
          items: [
            "Installing Node.js and npm",
            "Creating a new React app with Create React App",
            "Understanding the project structure",
            "Running the development server",
            "Building the production app",
          ],
        },
        {
          title: "JSX in React",
          items: [
            "What is JSX?",
            "JSX vs HTML",
            "Embedding expressions in JSX",
            "JSX attributes and children",
          ],
        },
      ],
    },
    {
      title: "Module 2: React Components",
      subtopics: [
        {
          title: "Functional Components",
          items: [
            "Definition of functional components",
            "Creating functional components",
            "Props in functional components",
            "Returning JSX from functional components",
          ],
        },
        {
          title: "Class Components",
          items: [
            "Understanding class components",
            "Creating class components",
            "Component lifecycle methods",
            "State in class components",
          ],
        },
        {
          title: "Component Communication",
          items: [
            "Passing data between components using props",
            "Lifting state up",
            "Parent-child communication",
          ],
        },
      ],
    },
    {
      title: "Module 3: React State and Lifecycle",
      subtopics: [
        {
          title: "State in React",
          items: [
            "What is state?",
            "Managing state in functional components with useState",
            "Updating and reading state",
            "Complex state management",
          ],
        },
        {
          title: "React Lifecycle Methods",
          items: [
            "Introduction to lifecycle methods",
            "Mounting phase methods",
            "Updating phase methods",
            "Unmounting phase methods",
          ],
        },
        {
          title: "React Hooks",
          items: [
            "What are hooks?",
            "Using useState and useEffect hooks",
            "Rules of hooks",
            "Custom hooks in React",
          ],
        },
      ],
    },
    {
      title: "Module 4: Advanced React Concepts",
      subtopics: [
        {
          title: "Context API",
          items: [
            "What is the Context API?",
            "Using the Context API to avoid prop drilling",
            "Creating and consuming context",
          ],
        },
        {
          title: "Higher-Order Components (HOCs)",
          items: [
            "What are HOCs?",
            "Creating reusable HOCs",
            "Examples of HOCs in React",
          ],
        },
        {
          title: "React Performance Optimization",
          items: [
            "Using React.memo for optimization",
            "Code-splitting with React.lazy and Suspense",
            "Avoiding unnecessary re-renders",
          ],
        },
      ],
    },
  ];
  return (
    <Box className={styled.suggestion_main_container}>
      <Stack
        className={styled.suggestion_container}
        // justifyContent={"center"}
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%" },
          display: "flex",
          flexDirection: {
            xs: "column",
            sm: "column",
            md: "row",
            lg: "flex",
            xl: "flex",
          },
        }}
      >
        <Stack
          direction={"column"}
          gap={3}
          sx={{
            width: { xs: "100%", sm: "100%", md: "100%" },
            padding: "30px",
            backgroundColor: "white",
            borderRadius: "50px",
          }}
        >
          <Typography variant="h5" fontWeight="600">Course Content</Typography>
          <Stack direction={"column"}>
            <Typography variant="h6" fontWeight={500}>
              {courseData?.course_title}
            </Typography>
            <Stack direction={"row"} gap={3}>
              <Typography variant="body2">
                {courseData?.course_content[0]?.value}{" "}
                {courseData?.course_content[0]?.title}
              </Typography>
              <Typography variant="body2">{totalCourseTime}</Typography>
              <Typography variant="body2">
                {courseData?.skill_level}
              </Typography>
            </Stack>
          </Stack>
          <CourseSyllabusAccordion
            courseDetail={{
              topics: courseData?.topic,
              courseId: courseData?.course_id,
              courseData: courseData,
            }}
          />
        </Stack>
        {/* <Box
          className={styled.suggested_course_container}
          sx={{
            width: { xs: "100%", sm: "100%", md: "40%" },
          }}
        >
          <Typography variant="h4">Suggested course</Typography>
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
        </Box> */}
      </Stack>
    </Box>
  );
}

export default CourseContent;
