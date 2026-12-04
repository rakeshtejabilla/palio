import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  List,
  ListItemIcon,
  ListItemButton,
  ListItemText,
  Button,
  CircularProgress,
  Backdrop,
  InputAdornment,
  TextField,
  Drawer,
  IconButton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import styled1 from "../coursesPage/CourseViewPage.module.css";
import FooterComponent from "../../component/footer/FooterComponent";
import { styled } from "@mui/material/styles";
import ArrowForwardIosSharpIcon from "@mui/icons-material/ArrowForwardIosSharp";
import MuiAccordion from "@mui/material/Accordion";
import MuiAccordionSummary, {
  accordionSummaryClasses,
} from "@mui/material/AccordionSummary";
import MuiAccordionDetails from "@mui/material/AccordionDetails";
import CourseVideoPage from "../coursesPage/CourseVideoPage";
import CoursePdfPage from "./CoursePdfPage";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { getCourseApi } from "../../service/services/moduleApi";
import CheckIcon from "@mui/icons-material/Check";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import {
  updateAssignmentViewed,
  updateSubTopicProgressApi,
  updateAssignmentProgress,
  updateTopicProgressApi,
} from "../../service/services/moduleApi";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import { getCurrentUser } from "../../utils/getCurrentUser";

const Accordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  "&:not(:last-child)": {
    borderBottom: `1px solid ${theme.palette.divider}`,
  },
  "&::before": {
    display: "none",
  },
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: "0.9rem" }} />}
    {...props}
  />
))(({ theme }) => ({
  flexDirection: "row-reverse",
  [`& .${accordionSummaryClasses.expandIconWrapper}.${accordionSummaryClasses.expanded}`]:
    {
      transform: "rotate(90deg)",
    },
  [`& .${accordionSummaryClasses.content}`]: {
    marginLeft: theme.spacing(1),
  },
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({}));

const CourseViewPage = () => {
  const currentUser = getCurrentUser();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [courseData, setCourseData] = useState([]);
  const [selectedTabItem, setSelectedTabItem] = useState("");
  const [completedSubtopics, setCompletedSubtopics] = useState([]);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState("");
  const [completedAssignments, setCompletedAssignments] = useState([]);
  const [completedQuiz, setCompletedQuiz] = useState([]);
  const [selectedQuizTopic, setSelectedQuizTopic] = useState("");
  const [selectedAssignmentTopic, setSelectedAssignmentTopic] = useState("");
  const [adminPage, setAdminPage] = useState(false);
  const location = useLocation().state;
  let { topicId, subTopicId } = useLocation().state || {};
  const [assignmentProgress, setAssignmentProgress] = useState(false);
  const { id: courseId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);

    const savedTopic = JSON.parse(localStorage.getItem("selectedTopic"));
    const savedSubTopic = JSON.parse(localStorage.getItem("selectedSubTopic"));

    const getRole = currentUser.role;
    if (getRole === "admin") {
      setAdminPage(true);
    }

    if (savedTopic && savedSubTopic) {
      setExpanded(savedTopic.topic_id);
      setSelectedTabItem(savedSubTopic);
      setSelectedQuizTopic(savedTopic);
      setSelectedAssignmentTopic(savedTopic);
    } else if (location?.topicId && location?.subTopicId) {
      setExpanded(location.topicId.topic_id);
      setSelectedTabItem(location.subTopicId);
      setSelectedQuizTopic(location.topicId);
      setSelectedAssignmentTopic(location.topicId);

      localStorage.setItem("selectedTopic", JSON.stringify(location.topicId));
      localStorage.setItem(
        "selectedSubTopic",
        JSON.stringify(location.subTopicId)
      );
    } else if (courseData?.topic?.length > 0) {
      const firstTopic = courseData?.topic?.[0];
      const firstSubTopic = firstTopic?.subTopic?.[0];
      setExpanded(firstTopic?.topic_id);
      setSelectedTabItem(firstSubTopic);
    }

    fetchData();
  }, []);

  const fetchData = async () => {
    const courseData = await getCourseApi(courseId);

    if (courseData?.data?.getCourse) {
      const course = courseData.data.getCourse;
      setCourseData(course);

      course.topic = course.topic.map((eachTopic) => {
        const subTopicTime =
          eachTopic.subTopic?.reduce((sum, sub) => sum + (sub.time || 0), 0) ||
          0;

        const quizTime =
          eachTopic.quiz?.reduce((sum, quiz) => sum + (quiz.time || 0), 0) || 0;

        return {
          ...eachTopic,
          totalTime: subTopicTime + quizTime,
        };
      });

      // if (course?.topic?.length > 0) {
      //   course.topic.forEach((topic) => {
      //     const topicTime = topic.subTopic?.reduce(
      //       (sum, sub) => sum + (sub.time || 0),
      //       0
      //     );
      //     console.log(
      //       `Time for "${topic.topic_title}": ${topicTime} minutes`
      //     );
      //   });
      // }

      const savedTopic = JSON.parse(localStorage.getItem("selectedTopic"));
      const savedSubTopic = JSON.parse(
        localStorage.getItem("selectedSubTopic")
      );

      if (savedTopic && savedSubTopic) {
        setExpanded(savedTopic.topic_id);
        setSelectedTabItem(savedSubTopic);
      } else if (location?.topicId && location?.subTopicId) {
        setExpanded(location.topicId.topic_id);
        setSelectedTabItem(location.subTopicId);

        localStorage.setItem("selectedTopic", JSON.stringify(location.topicId));
        localStorage.setItem(
          "selectedSubTopic",
          JSON.stringify(location.subTopicId)
        );
      } else if (course.topic?.length > 0) {
        const firstTopic = course.topic[0];
        const firstSubTopic = firstTopic.subTopic?.[0];

        setExpanded(firstTopic.topic_id);
        setSelectedTabItem(firstSubTopic);
      }

      if (
        savedSubTopic &&
        savedSubTopic?.sub_topic_id &&
        course.topic?.[0]?.subTopic?.[0] &&
        // !savedSubTopic.sub_topic_file_type.includes("mp4") &&
        !course.topic[0].subTopic[0].sub_topic_file_type.includes("mp4") &&
        !(currentUser.role === "admin")
      ) {
        setCompletedSubtopics((prev) => [
          ...new Set([...prev, savedSubTopic.sub_topic_id]),
        ]);
        await updateSubTopicProgressApi(savedSubTopic);
      }

      const completed = course.topic
        .filter((topic) => isTopicViewed(topic))
        .map((topic) => topic.topic_id);
      setCompletedTopics(completed);
    }
  };
  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  const isTopicViewed = (topic) => {
    const allSubtopicsViewed =
      topic.subTopic?.every((sub) => sub.is_viewed) ?? true;
    const allQuizzesViewed =
      topic.quiz?.every((quiz) => quiz.is_viewed) ?? true;
    const allAssignmentsViewed =
      topic.assignment?.every((assignment) => assignment.is_viewed) ?? true;

    return allSubtopicsViewed && allQuizzesViewed && allAssignmentsViewed;
  };

  const markTopicComplete = (topicId) => {
    setCompletedTopics((prev) => [...new Set([...prev, topicId])]);
  };

  // const checkAndUpdateTopicCompletion = (topic) => {
  //   const allSubtopicsViewed = topic.subTopic?.every((sub) => sub.is_viewed || completedSubtopics.includes(sub.sub_topic_id)) ?? true;
  //   const allQuizzesViewed = topic.quiz?.every((quiz) => quiz.is_viewed || completedQuiz.includes(quiz.quiz_id)) ?? true;
  //   const allAssignmentsViewed = topic.assignment?.every((assignment) => assignment.is_viewed || completedAssignments.includes(assignment.assignment_id)) ?? true;

  //   if (allSubtopicsViewed && allQuizzesViewed && allAssignmentsViewed) {
  //     setCompletedTopics((prev) => {
  //       if (!prev.includes(topic.topic_id)) {
  //         console.log(`✅ Topic Completed: ${topic.topic_title}`);
  //         updateTopicProgressApi(topic.topic_id);
  //         return [...prev, topic.topic_id];
  //       }
  //       return prev;
  //     });
  //   }
  // };

  const today = new Date().toISOString().split("T")[0];

  const handleListItemClick = async (item, topic) => {
    if (isMobile) {
      setDrawerOpen(false);
    }

    if (
      item?.assignment_id &&
      today < new Date(item?.start_date).toISOString().split("T")[0]
    ) {
      alert(
        `Cannot view this assignment it opens on ${new Date(item.start_date).toISOString().split("T")[0]}`
      );
    } else {
      localStorage.setItem("selectedTopic", JSON.stringify(topic));
      localStorage.setItem("selectedSubTopic", JSON.stringify(item));
      setSelectedTabItem(item);
      setSelectedAssignmentTopic(topic);
      setSelectedQuizTopic(topic);
      setSelectedTopicId(topic);

      let response;
      let response2;
      let viewResponse;
      try {
        if (item?.assignment_id && !adminPage) {
          response = await updateAssignmentViewed(item.assignment_id);
          if (response) {
            if (response.assignment_submission_stage === "submitted") {
              setCompletedAssignments((prev) => [
                ...new Set([...prev, item.assignment_id]),
              ]);
              response2 = await updateAssignmentProgress(item.assignment_id);
            }
            window.sessionStorage.setItem(
              "assignment_submission_id",
              response.assignment_submission_id
            );
          }
        } else if (item?.quiz_id) {
          // console.log("quiz");
          return;
        } else if (!item?.sub_topic_file_type?.includes("mp4") && !adminPage) {
          setCompletedSubtopics((prev) => [
            ...new Set([...prev, item.sub_topic_id]),
          ]);
          if (!item.is_viewed && !adminPage) {
            viewResponse = await updateSubTopicProgressApi(item);
          }
          // setScreenLoader(true);
          // viewResponse = await updateSubTopicViewedApi(item);
        }
        // checkAndUpdateTopicCompletion(topic);
      } catch (error) {
        throw error;
      }
    }
    // finally{
    //   setScreenLoader(false);
    //   return viewResponse();
    // }
  };

  const markSubtopicComplete = async (subTopicId, topicId) => {
    setCompletedSubtopics((prev) => [...new Set([...prev, subTopicId])]);

    const topic = courseData.topic.find((t) => t.topic_id === topicId);
    if (
      topic &&
      topic.subTopic.every(
        (sub) =>
          completedSubtopics.includes(sub.sub_topic_id) ||
          sub.sub_topic_id === subTopicId
      )
    ) {
      setCompletedTopics((prev) => [...new Set([...prev, topicId])]);
    }
  };

  const handleVideoEnd = async () => {
    if (!selectedTabItem) return;

    markSubtopicComplete(
      selectedTabItem.sub_topic_id,
      selectedTopicId.topic_id
    );

    const currentTopicIndex = courseData.topic.findIndex((topic) =>
      topic.subTopic.some(
        (sub) => sub.sub_topic_id === selectedTabItem.sub_topic_id
      )
    );

    const currentSubTopicIndex = courseData.topic[
      currentTopicIndex
    ].subTopic.findIndex(
      (sub) => sub.sub_topic_id === selectedTabItem.sub_topic_id
    );

    if (
      currentSubTopicIndex <
      courseData.topic[currentTopicIndex].subTopic.length - 1
    ) {
      const nextSubTopic =
        courseData.topic[currentTopicIndex].subTopic[currentSubTopicIndex + 1];

      if (
        nextSubTopic.sub_topic_file?.toLowerCase().includes("mp4") ||
        nextSubTopic.sub_topic_file_type?.toLowerCase().includes("mp4") ||
        nextSubTopic.sub_topic_file_type?.toLowerCase().includes("image") ||
        nextSubTopic.sub_topic_file_type?.toLowerCase().includes("pdf") ||
        nextSubTopic.sub_topic_file?.toLowerCase().includes("pdf") ||
        nextSubTopic.sub_topic_type === "quiz"
      ) {
        setSelectedTabItem(nextSubTopic);
      }
    } else if (currentTopicIndex < courseData.topic.length - 1) {
      const nextTopic = courseData.topic[currentTopicIndex + 1];
      if (nextTopic.subTopic && nextTopic.subTopic[0]) {
        setExpanded(courseData.topic[currentTopicIndex + 1].topic_id);
        setSelectedTabItem(nextTopic.subTopic[0]);
        setCompletedSubtopics((prev) => [
          ...new Set([...prev, nextTopic.subTopic[0].sub_topic_id]),
        ]);
        if (!adminPage) {
          try {
            await updateSubTopicProgressApi(nextTopic.subTopic[0]);
          } catch (error) {
            throw error;
          }
        }
      }
    }
  };

  const markAssignmentComplete = (assignmentId) => {
    setCompletedAssignments((prev) => [...new Set([...prev, assignmentId])]);
  };

  const handleVideoCompletion = async (selectedTabItem) => {
    let response;
    if (
      selectedTabItem?.sub_topic_file?.toLowerCase().includes("mp4") ||
      selectedTabItem.sub_topic_file_type?.toLowerCase().includes("mp4")
    ) {
      handleVideoEnd();
    }
    if (completedSubtopics && !adminPage) {
      try {
        response = await updateSubTopicProgressApi(selectedTabItem);
      } catch (error) {
        throw error;
      }
    }
  };

  const handleBackButton = () => {
    localStorage.removeItem("selectedSubTopic");
    localStorage.removeItem("selectedTopic");
    if (adminPage) {
      navigate(`/dashboard/edit/course/${courseId}`);
    } else {
      navigate(`/courses/${courseId}`);
    }
  };

  const handleEditCourse = () => {
    navigate(`/dashboard/edit/course/${courseId}`, {
      state: {
        showTopics: true,
        activeTab: 1,
        selectedComponent: "topics",
      },
    });
  };

  const renderContentList = () => (
    <List component="nav" className={styled1.dashboard_main_menu_container}>
      {courseData &&
        courseData.topic &&
        courseData.topic.map((eachTopic) => (
          <Accordion
            expanded={expanded === eachTopic.topic_id}
            onChange={handleChange(eachTopic.topic_id)}
            key={eachTopic.topic_id}
          >
            <AccordionSummary
              aria-controls="panel1d-content"
              id={eachTopic.topic_id}
            >
              <Box
                sx={{
                  display: "flex",
                  width: "100%",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Box>
                  <Box>
                    <Typography
                      fontWeight="500"
                      sx={{
                        // textOverflow: "ellipsis",
                        // whiteSpace: "nowrap",
                        // overflow: "hidden",
                        // display: "inline-block",
                        width: "120%",
                      }}
                      title={eachTopic.topic_title}
                    >
                      {eachTopic.topic_title}
                    </Typography>
                  </Box>
                  {eachTopic.totalTime > 0 && (
                    <Box display="flex" alignItems="center" marginTop="5px">
                      <AccessTimeOutlinedIcon
                        color="primary"
                        fontSize="small"
                        sx={{ marginRight: "6px" }}
                      />
                      <Typography variant="body2">
                        {eachTopic.totalTime} min
                      </Typography>
                    </Box>
                  )}
                  {/* {eachTopic.subTopic?.reduce(
                    (sum, sub) => sum + (sub.time || 0),
                    0
                  ) === 0 ? (
                    ""
                  ) : (
                    <Box display="flex" alignItems="center" marginTop="5px">
                      <AccessTimeOutlinedIcon
                        color="primary"
                        fontSize="small"
                        sx={{ marginRight: "6px" }}
                      />
                      <Typography variant="body2">
                        {eachTopic.subTopic?.reduce(
                          (sum, sub) => sum + (sub.time || 0),
                          0
                        ) +
                          eachTopic.quiz?.reduce(
                            (sum, quiz) => sum + (quiz.time || 0),
                            0
                          ) || 0}
                      </Typography>
                    </Box>
                  )} */}
                </Box>
                {!adminPage && (
                  <Box>
                    <ListItemIcon
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                      }}
                    >
                      {(eachTopic?.is_viewed ||
                        completedTopics.includes(eachTopic?.topic_id)) && (
                        <CheckCircleIcon color="success" />
                      )}
                    </ListItemIcon>
                  </Box>
                )}
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {eachTopic.subTopic.map((eachSubTopic) => (
                <ListItemButton
                  key={eachSubTopic.sub_topic_id}
                  selected={
                    selectedTabItem?.sub_topic_id === eachSubTopic.sub_topic_id
                  }
                  onClick={() => handleListItemClick(eachSubTopic, eachTopic)}
                  sx={{
                    borderRadius: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                    // width:"10%",
                  }}
                >
                  <Box>
                    <ListItemText>
                      <Typography
                        fontWeight={
                          eachSubTopic.sub_topic_id ===
                          selectedTabItem?.sub_topic_id
                            ? "600"
                            : "400"
                        }
                        color={
                          eachSubTopic.sub_topic_id ===
                          selectedTabItem?.sub_topic_id
                            ? "primary"
                            : ""
                        }
                        sx={{
                          // textOverflow: "ellipsis",
                          // whiteSpace: "nowrap",
                          // overflow: "hidden",
                          // display: "inline-block",
                          width: "120%",
                        }}
                        title={eachSubTopic.sub_topic_title}
                      >
                        {eachSubTopic.sub_topic_title}
                      </Typography>
                    </ListItemText>
                    {eachSubTopic?.time === undefined ? (
                      ""
                    ) : eachSubTopic?.time === 0 ? (
                      ""
                    ) : (
                      <Box display="flex" alignItems="center">
                        <ListItemIcon sx={{ minWidth: "30px" }}>
                          <AccessTimeOutlinedIcon
                            color="primary"
                            fontSize="small"
                            sx={{ paddingRight: "0px" }}
                          />
                        </ListItemIcon>
                        <ListItemText>
                          <Typography variant="body2">
                            {eachSubTopic?.time} min
                          </Typography>
                        </ListItemText>
                      </Box>
                    )}
                  </Box>
                  {!adminPage && (
                    <Box>
                      <ListItemIcon
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                        }}
                      >
                        {eachSubTopic?.is_viewed ||
                        completedSubtopics.includes(
                          eachSubTopic.sub_topic_id
                        ) ? (
                          <CheckCircleIcon color="success" />
                        ) : (
                          ""
                        )}
                      </ListItemIcon>
                    </Box>
                  )}
                </ListItemButton>
              ))}
              {eachTopic?.quiz?.map((eachQuizTopic) => (
                <ListItemButton
                  key={eachQuizTopic.quiz_id}
                  selected={selectedTabItem?.quiz_id === eachQuizTopic.quiz_id}
                  onClick={() => handleListItemClick(eachQuizTopic, eachTopic)}
                  sx={{
                    borderRadius: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <Box>
                    <ListItemText>
                      <Typography
                        fontWeight={
                          eachQuizTopic.quiz_id === selectedTabItem?.quiz_id
                            ? "600"
                            : "400"
                        }
                        color={
                          eachQuizTopic.quiz_id === selectedTabItem?.quiz_id
                            ? "primary"
                            : ""
                        }
                        sx={{
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          display: "inline-block",
                        }}
                        title={eachQuizTopic.quiz_title}
                      >
                        {eachQuizTopic.quiz_title}
                      </Typography>
                    </ListItemText>
                    {eachQuizTopic?.time === undefined ? (
                      ""
                    ) : eachQuizTopic?.time === 0 ? (
                      ""
                    ) : (
                      <Box display="flex" alignItems="center">
                        <ListItemIcon sx={{ minWidth: "30px" }}>
                          <AccessTimeOutlinedIcon
                            color="primary"
                            fontSize="small"
                            sx={{ paddingRight: "0px" }}
                          />
                        </ListItemIcon>
                        <ListItemText>
                          <Typography variant="body2">
                            {eachQuizTopic?.time} min
                          </Typography>
                        </ListItemText>
                      </Box>
                    )}
                  </Box>
                  {!adminPage && (
                    <Box>
                      <ListItemIcon
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                        }}
                      >
                        {(eachQuizTopic?.is_viewed ||
                          completedQuiz.includes(eachQuizTopic.quiz_id)) && (
                          <CheckCircleIcon color="success" />
                        )}
                      </ListItemIcon>
                    </Box>
                  )}
                </ListItemButton>
              ))}
              {eachTopic?.assignment?.map((eachAssignmentTopic) => (
                <ListItemButton
                  key={eachAssignmentTopic.assignment_id}
                  selected={
                    selectedTabItem?.assignment_id ===
                    eachAssignmentTopic.assignment_id
                  }
                  onClick={() =>
                    handleListItemClick(eachAssignmentTopic, eachTopic)
                  }
                  sx={{
                    borderRadius: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <Box>
                    <ListItemText>
                      <Typography
                        fontWeight={
                          eachAssignmentTopic.assignment_id ===
                          selectedTabItem?.assignment_id
                            ? "600"
                            : "400"
                        }
                        color={
                          eachAssignmentTopic.assignment_id ===
                          selectedTabItem?.assignment_id
                            ? "primary"
                            : ""
                        }
                        sx={{
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          display: "inline-block",
                        }}
                        title={eachAssignmentTopic.assignment_title}
                      >
                        {eachAssignmentTopic.assignment_title}
                      </Typography>
                    </ListItemText>
                  </Box>
                  {!adminPage && (
                    <Box>
                      <ListItemIcon
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                        }}
                      >
                        {(eachAssignmentTopic?.is_viewed ||
                          completedAssignments.includes(
                            eachAssignmentTopic.assignment_id
                          )) && <CheckCircleIcon color="success" />}
                      </ListItemIcon>
                    </Box>
                  )}
                </ListItemButton>
              ))}
            </AccordionDetails>
          </Accordion>
        ))}
    </List>
  );

  return (
    <>
      <HeaderComponent hideTabs={true} />
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          sx={{
            width: { xs: "100%", sm: "100%", md: "98%", lg: "98%", xl: "98%" },
            paddingX: "10px",
          }}
        >
          <Box
            width={!adminPage ? "100%" : "auto"}
            display="flex"
            gap={2}
            justifyContent={isMobile ? "space-between" : "left"}
            alignItems="center"
          >
            <Box>
              {isMobile && (
                <Button
                  variant="outlined"
                  onClick={() => setDrawerOpen(true)}
                  sx={{ padding: 0, borderRadius: "5px" }}
                >
                  <MenuIcon fontSize="large" />
                </Button>
              )}
            </Box>
            <Box>
              <Button
                variant="contained"
                onClick={() => handleBackButton()}
                startIcon={<ArrowBackOutlinedIcon fontSize="medium" />}
                sx={{
                  fontWeight: "600",
                  fontSize: "18px",
                  textTransform: "none",
                  borderRadius: "5px",
                }}
              >
                Back
              </Button>
            </Box>
          </Box>
          {adminPage && (
            <Button
              variant="contained"
              onClick={() => handleEditCourse()}
              sx={{
                fontWeight: "600",
                fontSize: "18px",
                textTransform: "none",
                paddingX: "10px",
                borderRadius: "5px",
              }}
            >
              Edit Course
            </Button>
          )}
        </Box>
      </Box>
      {/* {isMobile && (
        <Button  variant="outlined" onClick={() => setDrawerOpen(true)} sx={{ padding: 0, borderRadius:"5px" }}>
          <MenuIcon fontSize="large" />
        </Button>
      )} */}
      <div className={styled1.dashboard_main_conatiner}>
        <Box
          sx={{
            width: { xs: "100%", sm: "100%", md: "98%", lg: "98%", xl: "98%" },
            display: "grid",
            gridTemplateColumns: {
              md: "1fr 3fr",
              xl: "1.3fr 5fr",
            },
            gap: "20px",
          }}
        >
          {/* Mobile Drawer */}
          {isMobile && (
            <Drawer
              anchor="left"
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              sx={{
                "& .MuiDrawer-paper": {
                  width: "80%",
                  maxWidth: "300px",
                  padding: "10px",
                },
              }}
            >
              {renderContentList()}
            </Drawer>
          )}

          {/* Desktop Accordion */}
          {!isMobile && (
            <Box
              className={styled1.dashboard_menu_conatiner}
              sx={{
                display: "flex",
                flexDirection: "column",
                maxHeight: "80vh",
                overflowY: "scroll",
              }}
            >
              {renderContentList()}
            </Box>
          )}

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            {selectedTabItem &&
              (selectedTabItem.sub_topic_file?.toLowerCase().includes("mp4") ||
              selectedTabItem.sub_topic_file_type
                ?.toLowerCase()
                .includes("mp4") ? (
                <Box>
                  <CourseVideoPage
                    key={selectedTabItem.sub_topic_id}
                    data={selectedTabItem}
                    onVideoEnd={() => handleVideoCompletion(selectedTabItem)}
                  />
                </Box>
              ) : (
                <Box
                  sx={{
                    borderRadius: "30px",
                  }}
                  display="flex"
                  flexDirection="column"
                >
                  <Box>
                    <CoursePdfPage
                      key={selectedTabItem.sub_topic_id}
                      data={selectedTabItem}
                      quizTopic={selectedQuizTopic}
                      assignmentTopic={selectedAssignmentTopic}
                      onAssignmentSubmit={markAssignmentComplete}
                      onAssignmentTopicSubmit={markTopicComplete}
                    />
                  </Box>
                  <Box display="flex" justifyContent="end"></Box>
                </Box>
              ))}
          </Box>
        </Box>
      </div>
      <FooterComponent />
    </>
  );
};

export default CourseViewPage;
