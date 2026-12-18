// const TopicSelectionAnalytics = () => {
   
    
//     return(
//         <div>
//             <p>
// dsfds
//             </p>
//         </div>
//     )
// }
// export default TopicSelectionAnalytics

import {
  Box,
  Grid2,
  Stack,
  // Tooltip,
  Typography,
  Button,
  Popover,
  Divider,
  CircularProgress,
} from "@mui/material";
// import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import styled from "./TopicSelectionAnalytics.module.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
// import theme from "../../theme";
import { getSubjectImage } from "../../utils/getSubjectImage";
import maths from "../../../src/assets/palio/maths.png";
import science from "../../../src/assets/palio/science.png";
import chemistry from "../../../src/assets/palio/chemistry.png";
import PopupState, { bindPopover, bindTrigger } from "material-ui-popup-state";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import {
  getAllClassSubjectsApi,
  getAllSubjectsApi,
  getAllSubjectTopicsApi,
  getAllSubTopicDeepTopicsApi,
  getAllTopicSubTopicsApi,
  getTeacherAssignedSubjectssApi,
} from "../../service/services/palioManagementApi";
import theme from "../../theme";
import { motion } from "framer-motion";
import no_file_found_svg from "../../assets/palio/no_file_found_svg.svg";

export default function PalioTeacherDashBoard() {
  const navigate = useNavigate();
  // const getUserName = localStorage?.getItem("userName");
  const [screenLoader, setScreenLoader] = useState(false);
  const [selectedSubBtn, setSelectedSubBtn] = useState(true);
  const [selectedSubTopicBtn, setSelectedSubTopicBtn] = useState(false);
  const [selectedDeepSubTopicBtn, setSelectedDeepSubTopicBtn] = useState(false);

  const [selectedSubName, setSelectedSubName] = useState("");

  const [selectedTopicName, setSelectedTopicName] = useState("");
  const [selectedSubtopicName, setSelectedSubTopicName] = useState("");

  const [subjectsData, setSubjectsData] = useState("");
  const [topicsData, setTopicsData] = useState("");
  const [subTopicsData, setSubTopicsData] = useState("");
  const [deepTopicsData, setDeepTopicsData] = useState("");

  const [dataSelectedTopicId, setDataSelectedTopicId] = useState("");
  const [dataSelectedDeepTopicId, setDataSelectedDeepTopicId] = useState("");

  // const navigateToCreatePalio = () => {
  //   navigate("/create-palio-page");
  // };

  // const getAllClassSubjectsData = async (class_id) => {
  //   let response;
  //   try {
  //     // response = await getAllClassSubjectsApi(class_id);
  //   } catch (error) {
  //     throw error;
  //   } finally {
  //     // console.log(response);
  //     // setSelectedSubName(response.data.getAllClassSubjects);
  //     // if (response?.data?.getAllClassSubjects.length > 0) {
  //     //   setScreenLoader(false);
  //     // } else {
  //     //   setTimeout(() => {
  //     //     setScreenLoader(false);
  //     //   }, 3000);
  //     // }
  //   }
  // };

  const getTeacherAssignedSubjectsData = async () => {
    let response;
    try {
      response = await getTeacherAssignedSubjectssApi();
    } catch (error) {
      throw error;
    } finally {
      if (response?.data?.getassignClassToUser.length > 0) {
        setScreenLoader(false);
        setSubjectsData(response?.data);
      } else {
        setTimeout(() => {
          setScreenLoader(false);
        }, 2000);
      }
    }
  };

  const getAllSubjectTopicsData = async (subject_id) => {
    let response;
    try {
      response = await getAllSubjectTopicsApi(subject_id);
    } catch (error) {
      throw error;
    } finally {
      // console.log(response);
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
    // getAllClassSubjectsData();
    getTeacherAssignedSubjectsData();
    setScreenLoader(true);
  }, []);

  // const handleOpenPalio = (cls, subject) => {
  //   navigate(`/palio-teacher-topics-page/${cls}/${subject}`);
  // };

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

  const handleOpenPalioSubjects = (subject_id, subjectName) => {
    // setDataSelectedSubjectId(subject_id);
    // console.log(subject_id, subjectName);

    getAllSubjectTopicsData(subject_id);
    setSelectedSubName(subjectName);
    setSelectedSubBtn(false);
    setScreenLoader(true);
  };

  const handleTopicBack = () => {
    setScreenLoader(false);
    setSelectedSubBtn(true);
  };

  const handleOpenPalioTopics = (topicId, topicName) => {
    // console.log("topics", topicId);
    getAllTopicSubTopicsData(topicId);
    setDataSelectedTopicId(topicId);
    setSelectedTopicName(topicName);
    setSelectedSubTopicBtn(true);
    setScreenLoader(true);
  };

  const handleOpenPalioSubTopics = (subTopicId, subTopicName) => {
    // console.log("subtopics", subTopicId, subTopicName);
    setScreenLoader(true);
    // getAllDeepTopicsData();
    getAllSubTopicDeepTopicsData(subTopicId);
    setDataSelectedDeepTopicId(subTopicId);
    setSelectedSubTopicName(subTopicName);
    setSelectedDeepSubTopicBtn(true);
  };

  const handleSubTopicBack = () => {
    setScreenLoader(false);
    setSelectedSubTopicBtn(false);
    // navigate(`/palio-topics-page/${selectedClass}/${selectedSubject}`);
  };

  const handleDeepSubTopicBack = () => {
    setScreenLoader(false);
    setSelectedDeepSubTopicBtn(false);
    // navigate(`/palio-subtopics-page/${selectedClass}/${selectedSubject}/${selectedTopic}`)
  };

  return (
    <Box className={styled.palio_dashboard_conatiner}>
      {/* <Box paddingBottom="15px" paddingLeft="5px">
        <Typography variant="h6" fontWeight="600">
          Palio Mangement
        </Typography>
      </Box> */}
      {/* <Box>
        <Box>
            <Typography>
                Welcome, {getUserName || "Teacher"}
            </Typography>
        </Box>
      </Box> */}
      <Box id="course_management">
        {selectedSubBtn && (
          <Box>
            <Box paddingBottom="15px" paddingLeft="5px">
              <Typography variant="h6" fontWeight="600">
                Subjects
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
                  {subjectsData?.getassignClassToUser?.length > 0 ? (
                    subjectsData?.getassignClassToUser?.map((subject) => (
                      <motion.div
                        key={`subject-${subject?.subject?.subject_id}-${subject?.subject?.name}`}
                        variants={cardVariants}
                      >
                        <Grid2
                          key={`subject-${subject?.subject?.subject_id}-${subject?.subject?.name}`}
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
                          {subject?.subject?.name
                            .toLowerCase()
                            .includes("maths") ? (
                            <Box>
                              <img
                                src={maths}
                                alt="img"
                                className={styled.course_image}
                                style={{ borderRadius: "8px" }}
                              />
                            </Box>
                          ) : subject?.subject?.name
                              .toLowerCase()
                              .includes("science") ? (
                            <Box>
                              <img
                                src={science}
                                alt="img"
                                className={styled.course_image}
                                style={{ borderRadius: "8px" }}
                              />
                            </Box>
                          ) : subject?.subject?.name
                              .toLowerCase()
                              .includes("chemistry") ? (
                            <Box>
                              <img
                                src={chemistry}
                                alt="img"
                                className={styled.course_image}
                                style={{ borderRadius: "8px" }}
                              />
                            </Box>
                          ) : getSubjectImage(subject?.subject?.name) ? (
                            <Box>
                              <img
                                src={getSubjectImage(subject?.subject?.name)}
                                alt="img"
                                className={styled.course_image}
                                style={{ borderRadius: "8px" }}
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
                              <Box textAlign="center">
                                <Typography
                                  variant="body1"
                                  color="textDisabled"
                                  sx={{ textAlign: "center" }}
                                >
                                  No Image
                                </Typography>
                              </Box>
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
                                title={subject?.subject?.name}
                                sx={{
                                  fontWeight: "600",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  display: "inline-block",
                                  width: "94%",
                                  // fontWeight: "600",
                                  // lineHeight: "1.5",
                                  // WebkitLineClamp: 1,
                                  // WebkitBoxOrient: "vertical",
                                  // maxHeight: "2.5em",
                                  // minHeight: "2.5em",
                                }}
                              >
                                {subject?.subject?.name}
                              </Typography>
                            </Box>
                          </Stack>
                          <Box
                            display="flex"
                            width="100%"
                            justifyContent="center"
                            alignItems="center"
                          >
                            {/* <Box display="flex" paddingLeft="10px">
                              {!data?.is_published ? (
                                <TaskAltOutlinedIcon
                                  color="success"
                                  sx={{ fontSize: "21px", marginRight: "10px" }}
                                />
                              ) : (
                                <UnpublishedIcon
                                  color="error"
                                  sx={{ fontSize: "21px", marginRight: "10px" }}
                                />
                              )}
                            </Box> */}
                            <Box display="flex" alignItems="center">
                              <Button
                                // onClick={() =>
                                //   handleOpenPalioTopics(
                                //     cls.id,
                                //     subject.id,
                                //     topic.id,
                                //     cls.name,
                                //     subject.name,
                                //     topic.name,
                                //     topic.subTopics.length
                                //   )
                                // }
                                className="open-button"
                                sx={{
                                  borderRadius: "4px",
                                }}
                                onClick={() =>
                                  handleOpenPalioSubjects(
                                    subject?.subject?.subject_id,
                                    subject?.subject?.name.toLowerCase()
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
                              {/* <Box display="flex">
                                <PopupState
                                  variant="popover"
                                  popupId="demo-popup-popover"
                                >
                                  {(popupState) => (
                                    <div>
                                      <Button
                                        sx={{
                                          minWidth: "40px",
                                          padding: "0px",
                                        }}
                                        {...bindTrigger(popupState)}
                                      >
                                        <MoreVertIcon color="primary" />
                                      </Button>
                                      <Popover
                                        {...bindPopover(popupState)}
                                        anchorOrigin={{
                                          vertical: "center",
                                          horizontal: "right",
                                        }}
                                        transformOrigin={{
                                          vertical: "top",
                                          horizontal: "left",
                                        }}
                                      >
                                        <Box
                                          display="flex"
                                          flexDirection="column"
                                          paddingX={1}
                                          paddingY={1}
                                          justifyContent="space-around"
                                        >
                                          <Button
                                            disabled={
                                              data.is_published === true
                                            }
                                            sx={{
                                              width: "100%",
                                              display: "flex",
                                              justifyContent: "flex-start",
                                            }}
                                          >
                                            <Typography
                                              textTransform="none"
                                              fontWeight="600"
                                            >
                                              Assign
                                            </Typography>
                                          </Button>
                                          <Divider />
                                          <Button
                                            // disabled={data.is_published === false}
                                            sx={{
                                              width: "100%",
                                              display: "flex",
                                              justifyContent: "flex-start",
                                            }}
                                            // onClick={() =>
                                            //   handleUnpublish(data, popupState)
                                            // }
                                          >
                                            <Typography
                                              textTransform="none"
                                              fontWeight="600"
                                            >
                                              Unassign
                                            </Typography>
                                          </Button>
                                        </Box>
                                      </Popover>
                                    </div>
                                  )}
                                </PopupState>
                              </Box> */}
                            </Box>
                          </Box>
                        </Grid2>
                      </motion.div>
                    ))
                  ) : (
                    <Box width="100%" textAlign="center">
                      <img src={no_file_found_svg} width="40%" height="auto" />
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
                  {topicsData?.data?.getAllSubjectTopics?.length > 0 ? (
                    topicsData?.data?.getAllSubjectTopics?.map((topic) => (
                      <motion.div
                        key={`subject-${topic.subject_id}-topic-${topic.topic_id}`}
                        variants={cardVariants}
                      >
                        <Grid2
                          key={`subject-${topic.subject_id}-topic-${topic.topic_id}`}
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
                          {selectedSubName.includes("maths") ? (
                            <Box>
                              <img
                                src={maths}
                                alt="img"
                                className={styled.course_image}
                                style={{ borderRadius: "10px" }}
                              />
                            </Box>
                          ) : selectedSubName.includes("science") ? (
                            <Box>
                              <img
                                src={science}
                                alt="img"
                                className={styled.course_image}
                                style={{ borderRadius: "10px" }}
                              />
                            </Box>
                          ) : selectedSubName.includes("chemistry") ? (
                            <Box>
                              <img
                                src={chemistry}
                                alt="img"
                                className={styled.course_image}
                                style={{ borderRadius: "10px" }}
                              />
                            </Box>
                          ) : getSubjectImage(selectedSubName) ? (
                            <Box>
                              <img
                                src={getSubjectImage(selectedSubName)}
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
                              <Typography variant="body1" color="textDisabled">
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
                                title={topic.name}
                                sx={{
                                  fontWeight: "600",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  display: "inline-block",
                                  width: "94%",
                                  // fontWeight: "600",
                                  // lineHeight: "1.5",
                                  // WebkitLineClamp: 1,
                                  // WebkitBoxOrient: "vertical",
                                  // maxHeight: "2.5em",
                                  // minHeight: "2.5em",
                                }}
                              >
                                {topic.name}
                              </Typography>
                            </Box>
                          </Stack>
                          <Box
                            display="flex"
                            width="100%"
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <Box display="flex" paddingLeft="10px">
                              {/* {!data?.is_published ? (
                                <TaskAltOutlinedIcon
                                  color="success"
                                  sx={{ fontSize: "21px", marginRight: "10px" }}
                                />
                              ) : (
                                <UnpublishedIcon
                                  color="error"
                                  sx={{ fontSize: "21px", marginRight: "10px" }}
                                />
                              )} */}
                            </Box>
                            <Box display="flex" alignItems="center">
                              <Button
                                // onClick={() =>
                                //   handleOpenPalioTopics(
                                //     cls.id,
                                //     subject.id,
                                //     topic.id,
                                //     cls.name,
                                //     subject.name,
                                //     topic.name,
                                //     topic.subTopics.length
                                //   )
                                // }
                                className="open-button"
                                sx={{
                                  borderRadius: "4px",
                                }}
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
                              <Box display="flex">
                                <PopupState
                                  variant="popover"
                                  popupId="demo-popup-popover"
                                >
                                  {(popupState) => (
                                    <div>
                                      <Button
                                        sx={{
                                          minWidth: "40px",
                                          padding: "0px",
                                        }}
                                        {...bindTrigger(popupState)}
                                      >
                                        <MoreVertIcon color="primary" />
                                      </Button>
                                      <Popover
                                        {...bindPopover(popupState)}
                                        anchorOrigin={{
                                          vertical: "center",
                                          horizontal: "right",
                                        }}
                                        transformOrigin={{
                                          vertical: "top",
                                          horizontal: "left",
                                        }}
                                      >
                                        <Box
                                          display="flex"
                                          flexDirection="column"
                                          paddingX={1}
                                          paddingY={1}
                                          justifyContent="space-around"
                                        >
                                          <Button
                                            // disabled={
                                            //   data.is_published === true
                                            // }
                                            sx={{
                                              width: "100%",
                                              display: "flex",
                                              justifyContent: "flex-start",
                                            }}
                                          >
                                            <Typography
                                              textTransform="none"
                                              fontWeight="600"
                                            >
                                              Assign
                                            </Typography>
                                          </Button>
                                          <Divider />
                                          <Button
                                            // disabled={data.is_published === false}
                                            sx={{
                                              width: "100%",
                                              display: "flex",
                                              justifyContent: "flex-start",
                                            }}
                                            // onClick={() =>
                                            //   handleUnpublish(data, popupState)
                                            // }
                                          >
                                            <Typography
                                              textTransform="none"
                                              fontWeight="600"
                                            >
                                              Unassign
                                            </Typography>
                                          </Button>
                                        </Box>
                                      </Popover>
                                    </div>
                                  )}
                                </PopupState>
                              </Box>
                            </Box>
                          </Box>
                        </Grid2>
                      </motion.div>
                    ))
                  ) : (
                    <Box width="100%" textAlign="center">
                      <img src={no_file_found_svg} width="40%" height="auto" />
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
              >
                {/* {selectedClsName || "Class"} -  */}
                {selectedSubName || "Subject"} - {selectedTopicName || "Topic"}{" "}
                - SubTopics{" "}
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
                  {subTopicsData?.data?.getAllTopicSubTopics?.length > 0 ? (
                    subTopicsData?.data?.getAllTopicSubTopics?.map(
                      (subTopic) => (
                        <motion.div
                          key={`topic-${subTopic.topic_id}-subTopic-${subTopic.sub_topic_id}`}
                          variants={cardVariants}
                          // onMouseEnter={() => console.log(subTopic.sub_topic_id)}
                        >
                          <Grid2
                            key={`topic-${subTopic.topic_id}-subTopic-${subTopic.sub_topic_id}`}
                            size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                            sx={{
                              boxShadow: 3,
                              backgroundColor: "#fff",
                              display: "flex",
                              flexDirection: "column",
                              padding: "10px",
                              borderRadius: "12px",
                              gap: "10px",
                              width: {
                                xs: "430px",
                                sm: "550px",
                                md: "230px",
                              },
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
                              // height: {
                              //   xs: "400px",
                              //   md: "350px",
                              // },
                              flexShrink: 0,
                            }}
                          >
                            {selectedSubName.includes("maths") ? (
                              <Box>
                                <img
                                  src={maths}
                                  alt="img"
                                  className={styled.course_image}
                                  style={{ borderRadius: "10px" }}
                                />
                              </Box>
                            ) : selectedSubName.includes("science") ? (
                              <Box>
                                <img
                                  src={science}
                                  alt="img"
                                  className={styled.course_image}
                                  style={{ borderRadius: "10px" }}
                                />
                              </Box>
                            ) : selectedSubName.includes("chemistry") ? (
                              <Box>
                                <img
                                  src={chemistry}
                                  alt="img"
                                  className={styled.course_image}
                                  style={{ borderRadius: "10px" }}
                                />
                              </Box>
                            ) : getSubjectImage(selectedSubName) ? (
                              <Box>
                                <img
                                  src={getSubjectImage(selectedSubName)}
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
                                    // lineHeight: "1.4",
                                    // WebkitLineClamp: 1,
                                    // display: "-webkit-box",
                                    // WebkitBoxOrient: "vertical",
                                    // overflow: "hidden",
                                    // minHeight: "5em",
                                    // maxHeight: "4.5em",
                                  }}
                                  title={subTopic.name}
                                >
                                  {subTopic.name}
                                </Typography>
                              </Box>
                            </Stack>
                            <Box
                              display="flex"
                              width="100%"
                              justifyContent="flex-end"
                              alignItems="center"
                            >
                              {/* <Box display="flex" paddingLeft="10px">
                              {!data?.is_published ? (
                                <TaskAltOutlinedIcon
                                  color="success"
                                  sx={{ fontSize: "21px", marginRight: "10px" }}
                                />
                              ) : (
                                <UnpublishedIcon
                                  color="error"
                                  sx={{ fontSize: "21px", marginRight: "10px" }}
                                />
                              )}
                            </Box> */}
                              <Box display="flex" alignItems="center">
                                <Button
                                  className="open-button"
                                  // onClick={() =>
                                  //   handleOpenPalioSubTopics(
                                  //     cls.id,
                                  //     subject.id,
                                  //     topic.id,
                                  //     subTopic.id,
                                  //     cls.name,
                                  //     subject.name,
                                  //     topic.name,
                                  //     subTopic.name,
                                  //     subTopic.deepSubTopics.length
                                  //   )
                                  // }
                                  sx={{ borderRadius: "4px" }}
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
                            </Box>
                          </Grid2>
                        </motion.div>
                      )
                    )
                  ) : (
                    <Box width="100%" textAlign="center">
                      <img src={no_file_found_svg} width="40%" height="auto" />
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
              >
                {/* {selectedClsName || "Class"} -  */}
                {selectedSubName || "Subject"} - {selectedTopicName || "Topic"}{" "}
                - {selectedSubtopicName || "SubTopic"} - DeepSubTopics{" "}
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
                  {deepTopicsData?.data?.getAllSubtopicDeepTopics?.length >
                  0 ? (
                    deepTopicsData?.data?.getAllSubtopicDeepTopics?.map(
                      (deepTopic) => (
                        <motion.div
                          key={`subTopic-${deepTopic.sub_topic_id}-deepTopic-${deepTopic.deep_topic_id}`}
                          variants={cardVariants}
                        >
                          <Grid2
                            key={`subTopic-${deepTopic.sub_topic_id}-deepTopic-${deepTopic.deep_topic_id}`}
                            size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                            sx={{
                              boxShadow: 3,
                              backgroundColor: "#fff",
                              display: "flex",
                              flexDirection: "column",
                              padding: "10px",
                              borderRadius: "12px",
                              gap: "10px",
                              width: {
                                xs: "430px",
                                sm: "550px",
                                md: "230px",
                              },
                              // "&:hover": {
                              //   "& .card-name": {
                              //     textOverflow: "unset",
                              //     whiteSpace: "normal",
                              //   },
                              // },
                              // height: {
                              //   xs: "400px",
                              //   md: "350px",
                              // },
                              flexShrink: 0,
                            }}
                          >
                            {selectedSubName.includes("maths") ? (
                              <Box>
                                <img
                                  src={maths}
                                  alt="img"
                                  className={styled.course_image}
                                  style={{ borderRadius: "10px" }}
                                />
                              </Box>
                            ) : selectedSubName.includes("science") ? (
                              <Box>
                                <img
                                  src={science}
                                  alt="img"
                                  className={styled.course_image}
                                  style={{ borderRadius: "10px" }}
                                />
                              </Box>
                            ) : selectedSubName.includes("chemistry") ? (
                              <Box>
                                <img
                                  src={chemistry}
                                  alt="img"
                                  className={styled.course_image}
                                  style={{ borderRadius: "10px" }}
                                />
                              </Box>
                            ) : getSubjectImage(selectedSubName) ? (
                              <Box>
                                <img
                                  src={getSubjectImage(selectedSubName)}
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
                                  title={deepTopic.name}
                                >
                                  {deepTopic.name}
                                </Typography>
                              </Box>
                            </Stack>
                            <Box
                              display="flex"
                              width="100%"
                              justifyContent="space-between"
                              alignItems="center"
                            >
                             
                            </Box>
                          </Grid2>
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
              </Grid2>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}



