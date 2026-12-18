import {
  Box,
  Grid2,
  Stack,
  Typography,
  Button,
  CircularProgress,
} from "@mui/material";
import styled from "./StudentAnalytics.module.css";
import { useEffect, useState } from "react";
import theme from "../../theme";
import { getSubjectImage } from "../../utils/getSubjectImage";
import maths from "../../../src/assets/palio/maths.png";
import science from "../../../src/assets/palio/science.png";
import chemistry from "../../../src/assets/palio/chemistry.png";
// import PopupState, { bindPopover, bindTrigger } from "material-ui-popup-state";
// import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
// import UnpublishedIcon from "@mui/icons-material/Unpublished";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import {
  getAllClassSubjectsApi,
  getAllSubjectTopicsApi,
  getAllSubTopicDeepTopicsApi,
  getAllTopicSubTopicsApi,
  getStdAssignedClassApi,
} from "../../service/services/palioManagementApi";
import no_file_found_svg from "../../assets/palio/no_file_found_svg.svg";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import HeatMapAnalytics from "./HeatMapAnalytics";

export default function StudentAnalytics() {
  const navigate = useNavigate();
  const getUserName = window.localStorage.getItem("userName");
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

  const [dataSelectedTopicId, setDataSelectedTopicId] = useState("");

  const getStdAssignedClassData = async () => {
    let response;
    try {
      response = await getStdAssignedClassApi();
    } catch (error) {
      throw error;
    } finally {
      // console.log(response?.data);
      let updatedClass = response?.data?.getassignClassToUser.length - 1;
      // console.log(response?.data?.getassignClassToUser.length);
      if (response?.data?.getassignClassToUser.length) {
        // console.log(response?.data?.getassignClassToUser[updatedClass].class?.class_id);
        getAllClassSubjectsData(
          response?.data?.getassignClassToUser[updatedClass].class?.class_id
        );
      } else {
        setGetassignClassData(true);
        setTimeout(() => {
          setScreenLoader(false);
        }, 3000);
      }
    }
  };

  const getAllClassSubjectsData = async (class_id) => {
    let response;
    try {
      response = await getAllClassSubjectsApi(class_id);
    } catch (error) {
      throw error;
    } finally {
      // console.log(response);
      // setSelectedSubName(response.data.getAllClassSubjects);
      setSubjectsData(response);
      if (response?.data?.getAllClassSubjects.length > 0) {
        // setScreenLoader(false);
        setTimeout(() => {
          setScreenLoader(false);
        }, 1000);
      } else {
        setTimeout(() => {
          setScreenLoader(false);
        }, 3000);
      }
    }
  };

  const getAllSubjectTopicsData = async (subject_id) => {
    // console.log(dataSelectedSubjectId);
    let response;
    try {
      response = await getAllSubjectTopicsApi(subject_id);
    } catch (error) {
      throw error;
    } finally {
      setTopicsData(response);
      if (response?.data?.getAllSubjectTopics.length > 0) {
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
      response = await getAllTopicSubTopicsApi(topic_id);
    } catch (error) {
      throw error;
    } finally {
      setSubTopicsData(response);
      if (response?.data?.getAllTopicSubTopics.length > 0) {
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
      response = await getAllSubTopicDeepTopicsApi(sub_topic_id);
    } catch (error) {
      throw error;
    } finally {
      setDeepTopicsData(response);
      if (response?.data?.getAllSubtopicDeepTopics.length > 0) {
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

  const handleNavigateHeatmap = () => {
    navigate("/HeatMapAnalytics");
  };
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

  const handleOpenPalioSubjects = (topic_id, subject_id, subjectName) => {
    // setDataSelectedSubjectId(subject_id);
    // console.log(subject_id);
    // console.log(topic_id, subject_id, subjectName);
    getAllSubjectTopicsData(subject_id);
    setSelectedSubName(subjectName);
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

  const deepSubTopicBtn = () => {
    // setScreenLoader(true);
    setSelectedSubTopicBtn(false);
    // getAllTopicSubTopicsData(topic);
    // setDataSelectedTopicId(topic);
    // setSelectedTopicName(topicName);
    // setSelectedDeepSubTopicBtn(true);
    // setSelectedDeepSubTopicBtn(true);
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
    console.log(deep_topic.deep_topic_id);
    navigate(
      `/RadiusQuizPage/topicId/${dataSelectedTopicId}/deepTopicId/${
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
      {/* {selectedSubBtn && (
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
      )} */}

      <Box className={styled.palio_dashboard_conatiner}>
        <Box id="course_management">
          {selectedSubBtn && (
            <Box>
              <Box paddingBottom="15px">
                <Typography variant="h6" fontWeight="500">
                  Analytics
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
                    {subjectsData?.data?.getAllClassSubjects?.length > 0
                      ? subjectsData?.data?.getAllClassSubjects?.map(
                          (subject) => (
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
                                {subject?.name?.includes("Maths") ? (
                                  <Box>
                                    <img
                                      src={maths}
                                      alt="img"
                                      className={styled.course_image}
                                      style={{ borderRadius: "10px" }}
                                    />
                                  </Box>
                                ) : subject?.name?.includes("Science") ? (
                                  <Box>
                                    <img
                                      src={science}
                                      alt="img"
                                      className={styled.course_image}
                                      style={{ borderRadius: "10px" }}
                                    />
                                  </Box>
                                ) : subject?.name?.includes("Chemistry") ? (
                                  <Box>
                                    <img
                                      src={chemistry}
                                      alt="img"
                                      className={styled.course_image}
                                      style={{ borderRadius: "10px" }}
                                    />
                                  </Box>
                                ) : getSubjectImage(subject?.name) ? (
                                  <Box>
                                    <img
                                      src={getSubjectImage(subject?.name)}
                                      alt="img"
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
                                      }}
                                    >
                                      {subject.name}
                                    </Typography>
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
                                      onClick={() =>
                                        handleOpenPalioSubjects(
                                          subject.class_id,
                                          subject.subject_id,
                                          subject.name.toLowerCase()
                                        )
                                      }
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
                          )
                        )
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
                    {topicsData?.data?.getAllSubjectTopics?.length > 0 ? (
                      topicsData?.data?.getAllSubjectTopics?.map((topic) => (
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
                                  onClick={
                                    () =>
                                      handleOpenPalioTopics(
                                        topic.topic_id,
                                        topic.name
                                      )
                                    // handleNavigateHeatmap()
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
                      ))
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
            <HeatMapAnalytics deepSubTopicBtn={deepSubTopicBtn} />
            // <HeatMapChart />
          )}
        </Box>
      </Box>
    </Box>
  );
}
