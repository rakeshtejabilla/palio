import {
  Box,
  Grid2,
  Stack,
  Typography,
  Button,
  Popover,
  Divider,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import styled from "./PalioStudentDashBoard.module.css";
import { useEffect, useState } from "react";
import theme from "../../theme";
import { getSubjectImage } from "../../utils/getSubjectImage";
import PopupState, { bindPopover, bindTrigger } from "material-ui-popup-state";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
// import {
//   getAllClassSubjectsApi,
//   getAllSubjectTopicsApi,
//   getAllSubTopicDeepTopicsApi,
//   getAllTopicSubTopicsApi,
//   getStdAssignedClassApi,
// } from "../../service/services/palioManagementApi";
import no_file_found_svg from "../../assets/palio/no_file_found_svg.svg";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { getAllClassesApi } from "../../service/services/localClassesPalioManagementApi";
import { getAllSubjectsApi } from "../../service/services/localSubjectsPalioManagementApi";
import { getAllTopicsBySubjectIdApi } from "../../service/services/localTopicsPalioManagementApi";
import { getAllSubTopicsByTopicIDApi } from "../../service/services/localSubTopicsPalioManagementApi";
import { getAllDeepTopicsBySubTopicIdApi } from "../../service/services/localDeepTopicsPalioManagementApi";
import { getCurrentUser } from "../../utils/getCurrentUser";

import ViewOnlyInfo from "../cloudComponents/ViewOnlyInfo";
import { useSchoolStatus } from "../../hooks/useSchoolStatus";

export default function PalioStudentDashBoard() {
  const { viewOnly, showViewOnlyInfo } = useSchoolStatus();
  const navigate = useNavigate();

  const currentUser = getCurrentUser();

  const getUserName = currentUser.first_name;
  const [screenLoader, setScreenLoader] = useState(false);
  const [getassignClassData, setGetassignClassData] = useState(false);
  const [selectedSubBtn, setSelectedSubBtn] = useState(true);
  const [selectedSubTopicBtn, setSelectedSubTopicBtn] = useState(false);
  const [selectedDeepSubTopicBtn, setSelectedDeepSubTopicBtn] = useState(false);
  const [selectedCls, setselectedCls] = useState("");
  const [selectedSub, setSelectedSub] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedSubTopic, setSelectedSubTopic] = useState("");
  const [selectedSubName, setSelectedSubName] = useState("");
  const [selectedTopicName, setSelectedTopicName] = useState("");
  const [selectedSubtopicName, setSelectedSubTopicName] = useState("");
  const [deepSubTopicCount, setDeepSubTopicCount] = useState("");

  const [subjectsData, setSubjectsData] = useState("");
  const [topicsData, setTopicsData] = useState("");
  const [subTopicsData, setSubTopicsData] = useState("");
  const [deepTopicsData, setDeepTopicsData] = useState("");
  // Study PDF of the open subject; shown below the deep topics on "Learn"
  const [subjectPdf, setSubjectPdf] = useState(null);
  const [showPdf, setShowPdf] = useState(false);

  const [dataSelectedTopicId, setDataSelectedTopicId] = useState("");

  const getStdAssignedClassData = async () => {
    try {
      // Fetch both classes and all assigned subjects directly
      const [classRes, subRes] = await Promise.all([
        getAllClassesApi().catch(() => null),
        getAllSubjectsApi().catch(() => null),
      ]);

      setSubjectsData(subRes);

      if (subRes?.data?.getAllSubjects && subRes.data.getAllSubjects.length > 0) {
        setGetassignClassData(false);
      } else {
        setGetassignClassData(true);
      }
    } catch (error) {
      console.error("Error fetching student classes and subjects:", error);
      setGetassignClassData(true);
    } finally {
      setScreenLoader(false);
    }
  };

  const getAllClassSubjectsData = async (class_id) => {
    let response;
    try {
      response = await getAllSubjectsApi(class_id);
    } catch (error) {
      throw error;
    } finally {
      // console.log(response);
      // setSelectedSubName(response.data.getAllClassSubjects);
      setSubjectsData(response);
      if (response?.data?.getAllSubjects.length > 0) {
        setGetassignClassData(false);
        setScreenLoader(false);
      } else {
        setGetassignClassData(true);
        setScreenLoader(false);
      }
    }
  };

  const getAllSubjectTopicsData = async (subject_id) => {
    // console.log(dataSelectedSubjectId);
    let response;
    try {
      response = await getAllTopicsBySubjectIdApi(subject_id);
    } catch (error) {
      throw error;
    } finally {
      setTopicsData(response);
      if (response?.data?.getAllTopicsBySubjectId.length > 0) {
        setScreenLoader(false);
      } else {
        setTimeout(() => {
          setScreenLoader(false);
        }, 2000);
      }
    }
  };

  const getAllTopicSubTopicsData = async (topic_id) => {
    let response;
    try {
      response = await getAllSubTopicsByTopicIDApi(topic_id);
    } catch (error) {
      throw error;
    } finally {
      setSubTopicsData(response);
      if (response?.data?.getAllSubTopicsByTopicID.length > 0) {
        setScreenLoader(false);
      } else {
        setTimeout(() => {
          setScreenLoader(false);
        }, 2000);
      }
    }
  };

  const getAllSubTopicDeepTopicsData = async (sub_topic_id) => {
    let response;
    try {
      response = await getAllDeepTopicsBySubTopicIdApi(sub_topic_id);
    } catch (error) {
      throw error;
    } finally {
      setDeepTopicsData(response);
      if (response?.data?.getAllDeepTopicsBySubTopicId.length > 0) {
        setScreenLoader(false);
      } else {
        setTimeout(() => {
          setScreenLoader(false);
        }, 2000);
      }
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    getStdAssignedClassData();
    setScreenLoader(true);
    // getAllClassSubjectsData(9);
    // if(topicId){
    //   set
    // }
    // if (!class_id || !subject_id || !topic_id) return;
    // else {
    //   setselectedCls(class_id);
    //   setSelectedSub(subject_id);
    //   setSelectedTopic(topic_id);
    //   setSelectedSubBtn(false);
    // }
  }, []);

  // const handleOpenPalio = (cls, subject) => {
  //   navigate(`/palio-student-topics-page/${cls}/${subject}`);
  // };

  const truncateText = (text, limit = 20) =>
    text.length > limit ? `${text.slice(0, limit)}...` : text;

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08, // delay between cards
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        type: "spring",
      },
    },
  };

  const subjectColors = {
    1: "#E3F2FD",
    2: "#E8F5E9",
    3: "#F3E5F5",
  };

  // const hoverColors = {
  //   maths: "#BBDEFB",
  //   science: "#C8E6C9",
  //   chemistry: "#E1BEE7",
  // };

  const pdfUrl = subjectPdf
    ? /^https?:\/\//.test(subjectPdf)
      ? subjectPdf
      : `${import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || "http://localhost:3502"}${subjectPdf}`
    : "";

  const openPdf = () => {
    setShowPdf(true);
    // Bring the PDF (shown below the deep topics) into view
    setTimeout(() => {
      document
        .getElementById("subject-pdf-viewer")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleOpenPalioSubjects = (topic_id, subject_id, subjectName, className) => {
    // setDataSelectedSubjectId(subject_id);
    // console.log(subject_id);
    // console.log(topic_id, subject_id, subjectName);
    getAllSubjectTopicsData(subject_id);
    const opened = subjectsData?.data?.getAllSubjects?.find(
      (s) => String(s.subject_id) === String(subject_id)
    );
    setSubjectPdf(opened?.pdf_url || null);
    setShowPdf(false);
    const fullDisplayName = className ? `${className} - ${subjectName}` : subjectName;
    setSelectedSubName(fullDisplayName);
    setSelectedSubBtn(false);
    setScreenLoader(true);
  };

  const handleTopicBack = () => {
    setScreenLoader(false);
    setSelectedSubBtn(true);
    // navigate("/student/dashboard", {
    //   state: {
    //     class_id: "",
    //     subject_id: "",
    //     topic_id: "",
    //   },
    // });
  };

  const handleOpenPalioTopics = (
    topic,
    // cls,
    // subject,
    // clsName,
    // subName,
    topicName
    // subTopicsCount
  ) => {
    // navigate(`/palio-student-view-page/${topic}`, {
    //   state: {
    //     classId: cls,
    //     subjectId: subject,
    //     topicId: topic,
    //   },
    // });
    // console.log(topic);
    // navigate(`/palio-student-view-page/${topic}`);
    // console.log(cls, subject, topic);
    // window.open("localhost:5174/student/dashboard" )
    // setSelectedSubTopicBtn(true);
    // setselectedCls(cls);
    // setSelectedSub(subject);
    // setSelectedTopic(topic);
    // setSelectedClsName(clsName);
    // setSelectedSubName(subName);
    // setSelectedTopicName(topicName);
    // setSubTopicsCount(subTopicsCount);
    setScreenLoader(true);
    getAllTopicSubTopicsData(topic);
    setDataSelectedTopicId(topic);
    setSelectedTopicName(topicName);
    setSelectedSubTopicBtn(true);
  };

  // const subTopicsToRender =
  //   data?.classes
  //     ?.filter((cls) => cls.id === selectedCls)
  //     .flatMap((cls) =>
  //       cls.subjects.flatMap((subject) =>
  //         subject.topics
  //           .filter((topic) => topic.id === selectedTopic)
  //           .flatMap((topic) =>
  //             topic.subTopics?.map((subTopic) => ({
  //               cls,
  //               subject,
  //               topic,
  //               subTopic,
  //             }))
  //           )
  //       )
  //     ) || [];

  const handleSubTopicBack = () => {
    setScreenLoader(false);
    setSelectedSubTopicBtn(false);
  };

  const handleOpenPalioSubTopics = (subTopicId, subTopicName) => {
    // console.log("subtopics", subTopicId, subTopicName);
    setScreenLoader(true);
    // getAllDeepTopicsData();
    getAllSubTopicDeepTopicsData(subTopicId);
    // setDataSelectedDeepTopicId(subTopicId);
    setSelectedSubTopicName(subTopicName);
    setSelectedDeepSubTopicBtn(true);
  };

  const handleDeepSubTopicBack = () => {
    setScreenLoader(false);
    setSelectedDeepSubTopicBtn(false);
    // navigate(`/palio-subtopics-page/${selectedClass}/${selectedSubject}/${selectedTopic}`)
  };

  // const deepSubTopicsToRender =
  //   data?.classes
  //     ?.filter((cls) => cls.id === selectedCls)
  //     .flatMap((cls) =>
  //       cls.subjects
  //         .filter((subject) => subject.id === selectedSub)
  //         .flatMap((subject) =>
  //           subject.topics
  //             .filter((topic) => topic.id === selectedTopic)
  //             .flatMap((topic) =>
  //               topic.subTopics
  //                 ?.filter((subTopic) => subTopic.id === selectedSubTopic)
  //                 .flatMap((subTopic) =>
  //                   subTopic.deepSubTopics?.map((deepSubTopic) => ({
  //                     cls,
  //                     subject,
  //                     topic,
  //                     subTopic,
  //                     deepSubTopic,
  //                   }))
  //                 )
  //             )
  //         )
  //     ) || [];

  const handleStartPracticeBtn = (deep_topic) => {
    // console.log(deep_topic.deep_topic_id);
    navigate(
      `/RadiusQuizPage/subTopicId/${deep_topic.sub_topic_id}/deepTopicId/${
        deep_topic.deep_topic_id
      }`,
      {
        state: {
          selectedSubjectName: selectedSubName,
          selectedTopicName: selectedTopicName,
          selectedSubTopicName: selectedSubtopicName,
          selectedDeeperTopicName: deep_topic.name,
        },
      }
    );
  };

  return (
    <Box id="dashboard">
      {showViewOnlyInfo && <ViewOnlyInfo />}
      {selectedSubBtn && (
        <div
          className={styled.dashboard_content_mgmnt_conatiner}
          style={{
            backgroundImage: `
          linear-gradient(to right, #4a90e2,rgb(21, 115, 223))`,
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            margin: "20px",
            borderRadius: "10px",
          }}
        >
          <Box sx={{ padding: "20px", boxShadow: 3, borderRadius: "10px" }}>
            <Typography variant="h6" sx={{ fontWeight: "500" }}>
              Hello, {getUserName || "Student"}
            </Typography>
          </Box>
        </div>
      )}

      <Box className={styled.palio_dashboard_conatiner}>
        <Box id="course_management">
          {selectedSubBtn && (
            <Box>
              <Box paddingBottom="15px">
                <Typography variant="h5" fontWeight="500">
                  All Subjects
                </Typography>
              </Box>
              {screenLoader ? (
                <Box
                  height="50vh"
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                >
                  <CircularProgress color="primary" />
                </Box>
              ) : (
                <Grid2
                  container
                  spacing={3}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    // padding: "10px",
                  }}
                >
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "16px",
                      width: "100%",
                    }}
                  >
                    {subjectsData?.data?.getAllSubjects?.length > 0
                      ? subjectsData?.data?.getAllSubjects?.map((subject) => (
                          <motion.div
                            key={`subject-${subject.subject_id}-class-${subject.class_id}`}
                            variants={cardVariants}
                          >
                            <Grid2
                              key={`subject-${subject.subject_id}-class-${subject.class_id}`}
                              size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                boxShadow: 3,
                                backgroundColor: "#fff",
                                padding: "10px",
                                borderRadius: "12px",
                                gap: "10px",
                                width: {
                                  xs: "430px",
                                  sm: "550px",
                                  md: "230px",
                                },
                                flexShrink: 0,
                                "&:hover": {
                                  "& .open-button": {
                                    backgroundColor: `${theme.palette.primary.main}`,
                                    color: "white",
                                  },
                                  // "& .card-name": {
                                  //   textOverflow: "unset",
                                  //   whiteSpace: "normal",
                                  // },
                                },
                              }}
                            >
                              {getSubjectImage(subject?.name) ? (
                                <Box>
                                  <img
                                    src={getSubjectImage(subject?.name)}
                                    alt={subject?.name || "img"}
                                    className={styled.course_image}
                                    style={{ borderRadius: "10px" }}
                                  />
                                </Box>
                              ) : (
                                <Box
                                  sx={{
                                    background: "#f5f5f5",
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    width: {
                                      xs: "400px",
                                      md: "210px",
                                    },
                                    height: {
                                      xs: "400px",
                                      md: "200px",
                                    },
                                    borderRadius: "20px",
                                  }}
                                >
                                  <Typography
                                    variant="body1"
                                    color="textDisabled"
                                  >
                                    No Image
                                  </Typography>
                                </Box>
                              )}
                              <Stack direction="column">
                                <Box
                                  display="flex"
                                  alignItems="start"
                                  justifyContent="space-between"
                                  width="100%"
                                >
                                  <Tooltip
                                    title={
                                      (subject.class?.name ||
                                        subject.class_name ||
                                        (subject.class_id ? (String(subject.class_id).toLowerCase().includes("class") ? subject.class_id : `Class ${subject.class_id}`) : "Class")) +
                                      " - " +
                                      subject.name
                                    }
                                    arrow
                                  >
                                    <Typography
                                      fontSize="14px"
                                      className="card-name"
                                      sx={{
                                        fontWeight: "600",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                        overflow: "hidden",
                                        display: "inline-block",
                                        width: "100%",
                                        cursor: "help",
                                      }}
                                    >
                                      {(subject.class?.name ||
                                        subject.class_name ||
                                        (subject.class_id ? (String(subject.class_id).toLowerCase().includes("class") ? subject.class_id : `Class ${subject.class_id}`) : "Class")) +
                                        " - " +
                                        subject.name}
                                    </Typography>
                                  </Tooltip>
                                </Box>
                              </Stack>
                              <Box
                                display="flex"
                                width="100%"
                                justifyContent="flex-end"
                                alignItems="center"
                              >
                                <Box display="flex" alignItems="center">
                                  <Button
                                    className="open-button"
                                    variant="outlined"
                                    sx={{
                                      borderRadius: "4px",
                                    }}
                                    onClick={() => {
                                      const clsName =
                                        subject.class?.name ||
                                        subject.class_name ||
                                        (subject.class_id
                                          ? String(subject.class_id).toLowerCase().includes("class")
                                            ? subject.class_id
                                            : `Class ${subject.class_id}`
                                          : "");
                                      handleOpenPalioSubjects(
                                        subject.class_id,
                                        subject.subject_id,
                                        subject.name,
                                        clsName
                                      );
                                    }}
                                    // onClick={() =>
                                    //   handleOpenPalioTopics(
                                    //     topic.topic_id,
                                    //     topic.name
                                    //   )
                                    // }
                                  >
                                    <Typography
                                      textTransform="none"
                                      fontWeight="600"
                                      fontSize="14px"
                                    >
                                      Open
                                    </Typography>
                                  </Button>
                                </Box>
                              </Box>
                            </Grid2>
                          </motion.div>
                        ))
                      : getassignClassData && (
                          <Box width="100%" textAlign="center">
                            <img
                              src={no_file_found_svg}
                              width="40%"
                              height="auto"
                            />
                            <Typography
                              variant="h5"
                              color="text.primary"
                              fontWeight="600"
                            >
                              Sorry, No Subjects Found
                            </Typography>
                          </Box>
                        )}
                  </motion.div>
                </Grid2>
              )}
            </Box>
          )}
          {!selectedSubBtn && !selectedSubTopicBtn && (
            <Box>
              <Box paddingBottom="10px" display="flex" alignItems="center">
                <Button
                  style={{
                    display: "flex",
                    justifyContent: "flex-start",
                    paddingRight: "0px",
                    minWidth: "unset",
                    width: "40px",
                  }}
                  onClick={() => handleTopicBack()}
                  // variant="contained"
                  sx={{ borderRadius: "5px", paddingLeft: "0px" }}
                >
                  <Typography
                    // component="div"
                    sx={{
                      textTransform: "none",
                      display: "flex",
                      alignItems: "center",
                    }}
                    fontSize="18px"
                    // color="primary"
                  >
                    {/* {" "} */}
                    {/* Back */}
                  </Typography>
                  <ArrowCircleLeftIcon
                    fontSize="large"
                    sx={{ padding: "0px" }}
                    // sx={{ marginRight: "5px" }}
                  />
                </Button>
                <Typography
                  variant="h5"
                  fontWeight="500"
                  textTransform="capitalize"
                >
                  {/* {selectedClsName || "Class"} -  */}
                  {selectedSubName || "Subject"} - Topics{" "}
                  {/* {topicsCount ? `- ${topicsCount}` : ""} */}
                </Typography>
              </Box>
              {screenLoader ? (
                <Box
                  height="90vh"
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                >
                  <CircularProgress color="primary" />
                </Box>
              ) : (
                <Grid2
                  container
                  spacing={3}
                  style={{
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "16px",
                      width: "100%",
                    }}
                  >
                    {topicsData?.data?.getAllTopicsBySubjectId?.length > 0 ? (
                      topicsData?.data?.getAllTopicsBySubjectId?.map(
                        (topic) => (
                          <motion.div
                            key={`subject-${topic.subject_id}-topic-${topic.topic_id}`}
                            variants={cardVariants}
                          >
                            <motion.div
                              whileHover={{ scale: 1.03 }}
                              transition={{ duration: 0.3 }}
                            >
                              <Grid2
                                key={`subject-${topic.subject_id}-topic-${topic.topic_id}`}
                                size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                sx={{
                                  backgroundColor: "#fff",
                                  boxShadow:
                                    "10px 10px 20px #bebebe,-10px -10px 20px #ffffff",
                                  display: "flex",
                                  flexDirection: "column",
                                  transition: "all 0.3s ease",
                                  padding: "16px",
                                  borderRadius: "8px",
                                  width: {
                                    md: "280px",
                                  },
                                  "&:hover": {
                                    "& .open-button": {
                                      backgroundColor: `${theme.palette.primary.main}`,
                                      color: "white",
                                    },
                                    border: "1px solid #4a90e2",
                                  },
                                  justifyContent: "space-between",
                                  height: "105px",
                                }}
                              >
                                <Typography
                                  fontSize="14px"
                                  fontWeight="600"
                                  className="card-name"
                                  sx={{
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    marginBottom: "10px",
                                    width: "250px",
                                  }}
                                  title={topic.name}
                                >
                                  {topic.name}
                                </Typography>
                                <Box display="flex" justifyContent="center">
                                  <Button
                                    variant="outlined"
                                    className="open-button"
                                    sx={{ borderRadius: "4px", width: "100%" }}
                                    onClick={() =>
                                      handleOpenPalioTopics(
                                        topic.topic_id,
                                        topic.name
                                      )
                                    }
                                  >
                                    <Typography
                                      textTransform="none"
                                      fontWeight="600"
                                      fontSize="14px"
                                    >
                                      Open
                                    </Typography>
                                  </Button>
                                </Box>
                              </Grid2>
                            </motion.div>
                          </motion.div>
                        )
                      )
                    ) : (
                      <Box width="100%" textAlign="center">
                        <img
                          src={no_file_found_svg}
                          width="40%"
                          height="auto"
                        />
                        <Typography
                          variant="h5"
                          color="text.primary"
                          fontWeight="600"
                        >
                          Sorry, No Topics Found
                        </Typography>
                      </Box>
                    )}
                  </motion.div>
                </Grid2>
              )}
            </Box>
          )}
          {selectedSubTopicBtn && !selectedDeepSubTopicBtn && (
            <Box>
              <Box paddingBottom="10px" display="flex" alignItems="center">
                <Button
                  style={{
                    display: "flex",
                    justifyContent: "flex-start",
                    paddingRight: "0px",
                    minWidth: "unset",
                    width: "40px",
                  }}
                  onClick={() => handleSubTopicBack()}
                  // variant="contained"
                  sx={{ borderRadius: "5px", paddingLeft: "0px" }}
                >
                  <Typography
                    // component="div"
                    sx={{
                      textTransform: "none",
                      display: "flex",
                      alignItems: "center",
                    }}
                    fontSize="18px"
                    // color="primary"
                  >
                    {/* {" "} */}
                    {/* Back */}
                  </Typography>
                  <ArrowCircleLeftIcon
                    fontSize="large"
                    sx={{ padding: "0px" }}
                    // sx={{ marginRight: "5px" }}
                  />
                </Button>
                <Typography
                  variant="h5"
                  fontWeight="500"
                  textTransform="capitalize"
                >
                  {/* {selectedClsName || "Class"} -  */}
                  {selectedSubName || "Subject"} -{" "}
                  {selectedTopicName || "Topic"} - SubTopics{" "}
                  {/* {subTopicsCount ? `- ${subTopicsCount}` : ""} */}
                </Typography>
              </Box>
              {screenLoader ? (
                <Box
                  height="90vh"
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                >
                  <CircularProgress color="primary" />
                </Box>
              ) : (
                <Grid2
                  container
                  spacing={3}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    // padding: "10px",
                  }}
                >
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "16px",
                      width: "100%",
                    }}
                  >
                    {subTopicsData?.data?.getAllSubTopicsByTopicID?.length >
                    0 ? (
                      subTopicsData?.data?.getAllSubTopicsByTopicID?.map(
                        (subTopic) => (
                          <motion.div
                            key={`topic-${subTopic.topic_id}-subTopic-${subTopic.sub_topic_id}`}
                            variants={cardVariants}
                            // onMouseEnter={() => console.log(subTopic.sub_topic_id)}
                          >
                            <motion.div
                              whileHover={{ scale: 1.03 }}
                              transition={{ duration: 0.3 }}
                            >
                              <Grid2
                                key={`topic-${subTopic.topic_id}-subTopic-${subTopic.sub_topic_id}`}
                                size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                sx={{
                                  backgroundColor: "#fff",
                                  boxShadow:
                                    "10px 10px 20px #bebebe,-10px -10px 20px #ffffff",
                                  display: "flex",
                                  flexDirection: "column",
                                  transition: "all 0.3s ease",
                                  padding: "16px",
                                  borderRadius: "8px",
                                  width: {
                                    md: "280px",
                                  },
                                  "&:hover": {
                                    "& .open-button": {
                                      backgroundColor: `${theme.palette.primary.main}`,
                                      color: "white",
                                    },
                                    border: "1px solid #4a90e2",
                                  },
                                  justifyContent: "space-between",
                                  height: "105px",
                                }}
                              >
                                <Typography
                                  fontSize="14px"
                                  fontWeight="600"
                                  className="card-name"
                                  sx={{
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    marginBottom: "10px",
                                    width: "250px",
                                  }}
                                  title={subTopic.name}
                                >
                                  {subTopic.name}
                                </Typography>
                                <Box display="flex" justifyContent="center">
                                  <Button
                                    className="open-button"
                                    variant="outlined"
                                    sx={{ borderRadius: "4px", width: "100%" }}
                                    onClick={() =>
                                      handleOpenPalioSubTopics(
                                        subTopic.sub_topic_id,
                                        subTopic.name
                                      )
                                    }
                                  >
                                    <Typography
                                      textTransform="none"
                                      fontWeight="600"
                                      fontSize="14px"
                                    >
                                      Open
                                    </Typography>
                                  </Button>
                                </Box>
                              </Grid2>
                            </motion.div>
                          </motion.div>
                        )
                      )
                    ) : (
                      <Box width="100%" textAlign="center">
                        <img
                          src={no_file_found_svg}
                          width="40%"
                          height="auto"
                        />
                        <Typography
                          variant="h5"
                          color="text.primary"
                          fontWeight="600"
                        >
                          Sorry, no sub topics found
                        </Typography>
                      </Box>
                    )}
                  </motion.div>
                </Grid2>
              )}
            </Box>
          )}
          {selectedDeepSubTopicBtn && (
            <Box>
              <Box paddingBottom="10px" display="flex" alignItems="center">
                <Button
                  style={{
                    display: "flex",
                    justifyContent: "flex-start",
                    paddingRight: "0px",
                    minWidth: "unset",
                    width: "40px",
                  }}
                  onClick={() => handleDeepSubTopicBack()}
                  // variant="contained"
                  sx={{ borderRadius: "5px", paddingLeft: "0px" }}
                >
                  <Typography
                    component="div"
                    sx={{
                      textTransform: "none",
                      display: "flex",
                      alignItems: "center",
                    }}
                    fontSize="18px"
                    // color="primary"
                  >
                    {/* {" "} */}
                    {/* Back */}
                  </Typography>
                  <ArrowCircleLeftIcon
                    fontSize="large"
                    sx={{ padding: "0px" }}
                    // sx={{ marginRight: "5px" }}
                  />
                </Button>
                <Typography
                  variant="h5"
                  fontWeight="500"
                  textTransform="capitalize"
                  width="100%"
                  // sx={{
                  //   whiteSpace: "nowrap",
                  //   overflow: "hidden",
                  //   textOverflow: "ellipsis",
                  // }}
                >
                  {/* {selectedClsName || "Class"} -  */}
                  {selectedSubName || "Subject"} -{" "}
                  {selectedTopicName || "Topic"} -{" "}
                  <span
                    style={{
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {truncateText(selectedSubtopicName)}
                    {/* {selectedSubtopicName || "SubTopic"} */}
                  </span>
                  - DeepTopics{" "}
                  {/* {deepSubTopicCount ? `- ${deepSubTopicCount}` : ""} */}
                </Typography>
              </Box>
              {screenLoader ? (
                <Box
                  height="90vh"
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                >
                  <CircularProgress color="primary" />
                </Box>
              ) : (
                <Grid2
                  container
                  spacing={3}
                  style={{
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "16px",
                      width: "100%",
                    }}
                  >
                    {deepTopicsData?.data?.getAllDeepTopicsBySubTopicId
                      ?.length > 0 ? (
                      deepTopicsData?.data?.getAllDeepTopicsBySubTopicId?.map(
                        (deepTopic) => (
                          <motion.div
                            key={`subTopic-${deepTopic.sub_topic_id}-deepTopic-${deepTopic.deep_topic_id}`}
                            variants={cardVariants}
                          >
                            <motion.div
                              whileHover={{ scale: 1.03 }}
                              transition={{ duration: 0.3 }}
                            >
                              <Grid2
                                key={`subTopic-${deepTopic.sub_topic_id}-deepTopic-${deepTopic.deep_topic_id}`}
                                // size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 3 }}
                                size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                sx={{
                                  // backgroundColor: "#E3F2FD", // Light pastel (change per subject if needed)
                                  borderRadius: "8px",
                                  backgroundColor: "#fff",
                                  padding: "16px",
                                  // transition: "all 0.3s ease",
                                  // cursor: "pointer",
                                  // backgroundColor:
                                  //   subjectColors[deepTopic.deep_topic_id],
                                  "&:hover": {
                                    "& .open-button": {
                                      backgroundColor: `${theme.palette.primary.main}`,
                                      color: "white",
                                    },
                                    // "& .card-name":{
                                    //   color:"#fff",
                                    // },
                                    // backgroundColor: "#E3F2FD", // Slightly deeper shade on hover
                                    border: "1px solid #4a90e2",
                                  },
                                  // "&:hover": {
                                  //   // backgroundColor: hoverColors[selectedSubName],
                                  //   backgroundColor:"primary",
                                  // },
                                  width: {
                                    // xs: "430px",
                                    // sm: "550px",
                                    md: "280px",
                                  },
                                  boxShadow:
                                    " 15px 15px 30px #bebebe, -15px -15px 30px #ffffff",
                                  display: "flex",
                                  flexDirection: "column",
                                  justifyContent: "space-between",
                                  height: "105px",
                                }}
                              >
                                <Typography
                                  fontSize="14px"
                                  fontWeight="600"
                                  className="card-name"
                                  sx={{
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    marginBottom: "10px",
                                    width: "250px",
                                  }}
                                  title={deepTopic.name}
                                >
                                  {deepTopic.name}
                                </Typography>
                                <Box display="flex" justifyContent="center" gap={1}>
                                  <Tooltip
                                    title={subjectPdf ? "" : "No study PDF for this subject yet"}
                                    arrow
                                  >
                                    <span style={{ flex: 1, display: "flex" }}>
                                      <Button
                                        variant="outlined"
                                        sx={{ borderRadius: "4px", width: "100%" }}
                                        disabled={!subjectPdf}
                                        onClick={openPdf}
                                      >
                                        <Typography
                                          textTransform="none"
                                          fontWeight="600"
                                          fontSize="14px"
                                        >
                                          Learn
                                        </Typography>
                                      </Button>
                                    </span>
                                  </Tooltip>
                                  <Button
                                    className="open-button"
                                    variant="outlined"
                                    sx={{ borderRadius: "4px", flex: 1 }}
                                    disabled={viewOnly}
                                    onClick={() =>
                                      handleStartPracticeBtn(deepTopic)
                                    }
                                  >
                                    <Typography
                                      textTransform="none"
                                      fontWeight="600"
                                      fontSize="14px"
                                    >
                                      Start Practice
                                    </Typography>
                                  </Button>
                                </Box>
                              </Grid2>
                            </motion.div>
                          </motion.div>
                        )
                      )
                    ) : (
                      <Box width="100%" textAlign="center">
                        <img
                          src={no_file_found_svg}
                          alt="No_file_image"
                          width="40%"
                          height="auto"
                        />
                        <Typography
                          variant="h5"
                          color="text.primary"
                          fontWeight="600"
                        >
                          Sorry, no deep topics found
                        </Typography>
                      </Box>
                    )}
                  </motion.div>
                  {showPdf && subjectPdf && (
                    <Box
                      id="subject-pdf-viewer"
                      sx={{
                        mt: 3,
                        width: "100%",
                        backgroundColor: "#fff",
                        borderRadius: "8px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                        overflow: "hidden",
                      }}
                    >
                      <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="space-between"
                        px={2}
                        py={1}
                        borderBottom="1px solid #e5e7eb"
                      >
                        <Typography fontWeight="600" fontSize="15px">
                          {selectedSubName} — Study material
                        </Typography>
                        <Box display="flex" gap={1}>
                          <Button
                            size="small"
                            href={pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ textTransform: "none" }}
                          >
                            Open in new tab
                          </Button>
                          <Button
                            size="small"
                            onClick={() => setShowPdf(false)}
                            sx={{ textTransform: "none" }}
                          >
                            Close
                          </Button>
                        </Box>
                      </Box>
                      <iframe
                        title={`${selectedSubName} PDF`}
                        src={pdfUrl}
                        style={{ width: "100%", height: "80vh", border: 0, display: "block" }}
                      />
                    </Box>
                  )}
                </Grid2>
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
