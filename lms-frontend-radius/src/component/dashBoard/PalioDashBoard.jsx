import {
  Box,
  Grid2,
  Stack,
  Tooltip,
  Typography,
  Button,
  Popover,
  Divider,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import styled from "./PalioDashBoard.module.css";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import theme from "../../theme";
import { getSubjectImage } from "../../utils/getSubjectImage";
import maths from "../../../src/assets/palio/maths-subject.png";
import science from "../../../src/assets/palio/science-subject.png";
import english from "../../../src/assets/palio/english-subject.png";
import social from "../../../src/assets/palio/social-subject.png";
import chemistry from "../../../src/assets/palio/chemistry.png";
import hindi from "../../../src/assets/palio/hindi-subject.png";
import PopupState, { bindPopover, bindTrigger } from "material-ui-popup-state";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import PalioTopics from "../../Pages/palio/PalioTopics";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EastIcon from "@mui/icons-material/East";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import { motion } from "framer-motion";
import no_file_found_svg from "../../assets/palio/no_file_found_svg.svg";
import {
  getAllClassesApi,
  getAllDeepTopicsApi,
  getAllSubjectTopicsApi,
  getAllSubTopicDeepTopicsApi,
  getAllSubTopicsApi,
  getAllTopicsApi,
  getAllTopicSubTopicsApi,
} from "../../service/services/palioManagementApi";
import { getAllSubjectsApi } from "../../service/services/localSubjectsPalioManagementApi";
import { getAllTopicsBySubjectIdApi } from "../../service/services/localTopicsPalioManagementApi";
import { getAllSubTopicsByTopicIDApi } from "../../service/services/localSubTopicsPalioManagementApi";
import { getAllDeepTopicsBySubTopicIdApi } from "../../service/services/localDeepTopicsPalioManagementApi";
import { AssignSubjectToBatchDialog, AssignTopicToBatchDialog, AssignSubTopicToBatchDialog, AssignDeepTopicToBatchDialog, FileViewDialog, SubjectPdfViewDialog } from './assignDialogs';

import ViewOnlyInfo from "../cloudComponents/ViewOnlyInfo";
import { useSchoolStatus } from "../../hooks/useSchoolStatus";

export default function PalioDashBoard() {
  const { viewOnly, showViewOnlyInfo } = useSchoolStatus();
  const navigate = useNavigate();
  const [screenLoader, setScreenLoader] = useState(false);
  const [selectedSubBtn, setSelectedSubBtn] = useState(true);
  const [selectedSubTopicBtn, setSelectedSubTopicBtn] = useState(false);
  const [selectedDeepSubTopicBtn, setSelectedDeepSubTopicBtn] = useState(false);
  const [selectedCls, setselectedCls] = useState("");
  const [selectedSub, setSelectedSub] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedSubTopic, setSelectedSubTopic] = useState("");
  const [selectedDeepSubTopic, setSelectedDeepSubTopic] = useState("");

  const location = useLocation();
  const subjectIdFromState = location.state?.subjectId;
  const subjectNameFromState = location.state?.subjectName;

  const [selectedClsName, setSelectedClsName] = useState("");
  const [selectedSubName, setSelectedSubName] = useState("");
  const [selectedTopicName, setSelectedTopicName] = useState("");
  const [selectedSubtopicName, setSelectedSubTopicName] = useState("");

  // const [topicsCount, setTopicsCount] = useState("");
  // const [subjectsCount, setSubjectsCount] = useState("");
  // const [subTopicsCount, setSubTopicsCount] = useState("");
  // const [deepSubTopicCount, setDeepSubTopicCount] = useState("");

  const [subjectsData, setSubjectsData] = useState("");
  const [topicsData, setTopicsData] = useState("");
  const [subTopicsData, setSubTopicsData] = useState("");
  const [deepTopicsData, setDeepTopicsData] = useState("");

  const [dataSelectedSubjectId, setDataSelectedSubjectId] = useState("");
  const [dataSelectedTopicId, setDataSelectedTopicId] = useState("");
  const [dataSelectedDeepTopicId, setDataSelectedDeepTopicId] = useState("");

  // Dialog state for Assign Subject to Batch
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [assignDialogData, setAssignDialogData] = useState({
    classId: "",
    subjectId: "", 
    subjectName: "",
    actionType: "assign"
  });

  const [assignTopicToBatchDialogOpen, setAssignTopicToBatchDialogOpen] = useState(false);
  const [assignSubTopicToBatchDialogOpen, setAssignSubTopicToBatchDialogOpen] = useState(false);
  const [assignDeepTopicToBatchDialogOpen, setAssignDeepTopicToBatchDialogOpen] = useState(false);
  const [topicBatchAssignmentData, setTopicBatchAssignmentData] = useState({
    subjectId: null,
    topicId: null,
    topicName: null,
    subjectName: null,
    actionType: "assign"
  });
  const [subTopicBatchAssignmentData, setSubTopicBatchAssignmentData] = useState({
    topicId: null,
    subTopicId: null,
    subTopicName: null,
    subjectName: null,
    actionType: "assign"
  });
  const [deepTopicBatchAssignmentData, setDeepTopicBatchAssignmentData] = useState({
    subTopicId: null,
    deepTopicId: null,
    deepTopicName: null,
    subjectName: null,
    actionType: "assign"
  });

  const [filesDialogOpen, setFilesDialogOpen] = useState(false);
  // Study PDF of the opened subject
  const [openedSubjectId, setOpenedSubjectId] = useState(null);
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [filesDialogData, setFilesDialogData] = useState({ actionType: "simulation", subTopicId: null, deepTopicId: null });

  const params = useParams();

  // const getAllClassesData = async () => {
  //   let classesData;
  //   try {
  //     classesData = await getAllClassesApi();
  //   } catch (error) {
  //     throw error;
  //   } finally {
  //     console.log(classesData);
  //   }
  // };

  const getAllSubjectsData = async () => {
    let response;
    // setScreenLoader(true);
    try {
      response = await getAllSubjectsApi();
      // response = {
      //   "data": {
      //     "getAllSubjects": [
      //       {
      //         "class_id": 6,
      //         "subject_id": 1,
      //         "name": "Class 6 Maths"
      //       },
      //       {
      //         "class_id": 6,
      //         "subject_id": 2,
      //         "name": "Class 6 Science"
      //       },
      //       {
      //         "class_id": 7,
      //         "subject_id": 3,
      //         "name": "Class 7 Maths"
      //       },
      //       {
      //         "class_id": 7,
      //         "subject_id": 4,
      //         "name": "Class 7 Science"
      //       },
      //       {
      //         "class_id": 8,
      //         "subject_id": 5,
      //         "name": "Class 8 Maths"
      //       },
      //       {
      //         "class_id": 8,
      //         "subject_id": 6,
      //         "name": "Class 8 Science"
      //       },
      //       {
      //         "class_id": 9,
      //         "subject_id": 7,
      //         "name": "Class 9 Maths"
      //       },
      //       {
      //         "class_id": 9,
      //         "subject_id": 8,
      //         "name": "Class 9 Science"
      //       },
      //       {
      //         "class_id": 10,
      //         "subject_id": 9,
      //         "name": "Class 10 Maths"
      //       },
      //       {
      //         "class_id": 10,
      //         "subject_id": 10,
      //         "name": "Class 10 Science"
      //       }
      //     ]
      //   }
      // }
    } catch (error) {
      throw error;
    } finally {
      // console.log(response);
      setSubjectsData(response);
      if (response?.data?.getAllSubjects.length > 0) {
        setScreenLoader(false);
      } else {
        setTimeout(() => {
          setScreenLoader(false);
        }, 2000);
      }
    }
  };

  const getAllTopicsData = async () => {
    let response;
    try {
      // response = await getAllTopicsApi();
      // response = {
      //   "data": {
      //     "getAllTopics": [
      //       {
      //         "subject_id": 7,
      //         "topic_id": 1,
      //         "name": "Real Numbers"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 2,
      //         "name": "Polynomials and Factorisation"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 3,
      //         "name": "The Elements of Geometry"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 4,
      //         "name": "Lines and Angles"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 5,
      //         "name": "Co-Ordinate Geometry"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 6,
      //         "name": "Linear Equations in Two Variables"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 7,
      //         "name": "Triangles"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 8,
      //         "name": "Quadrilaterals"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 9,
      //         "name": "Statistics"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 10,
      //         "name": "Surface Areas and Volumes"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 11,
      //         "name": "Areas"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 12,
      //         "name": "Circles"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 13,
      //         "name": "Geometrical Constructions"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 14,
      //         "name": "Probability"
      //       },
      //       {
      //         "subject_id": 7,
      //         "topic_id": 15,
      //         "name": "Proofs in Mathematics"
      //       }
      //     ]
      //   }
      // }
    } catch (error) {
      throw error;
    } finally {
      // setTopicsCount(response.data.getAllTopics.length);
      // setTopicsCount(response?.data?.getAllTopics?.filter(
      //   (item) => item.subject_id === dataSelectedSubjectId
      // ).length);
      // console.log(dataSelectedSubjectId);
      // setTopicsData(response);
      // setScreenLoader(false);
      if (response?.data?.getAllTopics.length > 0) {
        setScreenLoader(false);
      } else {
        setTimeout(() => {
          setScreenLoader(false);
        }, 2000);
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

  const getAllSubTopicsData = async () => {
    let response;
    try {
      response = await getAllSubTopicsApi();
    } catch (error) {
      throw error;
    } finally {
      // setSubTopicsCount(response.data.getAllSubTopics.length);
      // console.log(response);
      // const count = response?.data?.getAllSubTopics?.filter(
      //   (item) => item.topic_id === dataSelectedTopicId
      // ).length;
      // setSubTopicsCount(count);
      setSubTopicsData(response);
      if (response?.data?.getAllSubTopics.length > 0) {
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

  const getAllDeepTopicsData = async () => {
    let response;
    try {
      response = await getAllDeepTopicsApi();
    } catch (error) {
      throw error;
    } finally {
      setDeepTopicsData(response);
      if (response?.data?.getAllDeepTopics.length > 0) {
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
    // getAllClassesData();
    setScreenLoader(true);
    getAllSubjectsData();
    // getAllTopicsData();
    if (subjectIdFromState) {
      handleOpenPalioSubjects(subjectIdFromState, subjectNameFromState);
    }
  }, []);

  useEffect(() => {
    // If opened from simulation, clear state after rendering
    if (location.state?.subjectId && location.state?.subjectName) {
      window.history.replaceState({}, document.title, "/dashboard");
    }
  }, [location]);

  // useEffect

  // console.log(params);

  // const handleTopicBtn = () => {
  //   navigate("/dashboard");
  // };

  // const cardVariants = {
  //   hidden: { opacity: 0, y: 30 },
  //   visible: (i) => ({
  //     opacity: 1,
  //     y: 0,
  //     transition: {
  //       delay: i * 0.1, // stagger each card
  //       duration: 0.5,
  //       type: "spring",
  //     },
  //   }),
  // };

  // const containerVariants = {
  //   hidden: {},
  //   visible: {
  //     transition: {
  //       staggerChildren: 0.08, // delay between cards
  //     },
  //   },
  // };

  // const cardVariants = {
  //   hidden: { opacity: 0, y: 40 },
  //   visible: {
  //     opacity: 1,
  //     y: 0,
  //     transition: {
  //       duration: 0.5,
  //       type: "spring",
  //     },
  //   },
  // };

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, position: "absolute" },
    visible: {
      opacity: 1,
      y: 0,
      position: "relative",
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  // Class - Subjects

  // const handleOpenPalioSubjects = (
  //   cls,
  //   subject,
  //   clsName,
  //   subName,
  //   topicsCount
  // ) => {
  //   setSelectedSubBtn(false);
  //   setselectedCls(cls);
  //   setSelectedSub(subject);
  //   console.log(cls, subject);
  //   setSelectedClsName(clsName);
  //   setSelectedSubName(subName);
  //   setTopicsCount(topicsCount);
  //   // navigate(`/palio-topics-page/${cls}/${subject}`);
  // };

  const handleOpenPalioSubjects = (class_id, subject_id, subjectName) => {
    // setDataSelectedSubjectId(subject_id);
    // console.log(subject_id);
    getAllSubjectTopicsData(subject_id);
    setSelectedSubName(subjectName);
    setOpenedSubjectId(subject_id);
    setSelectedClsName(class_id);
    setSelectedSubBtn(false);
    setScreenLoader(true);
  };

  // Class - Subjects - Topics

  // const topicsToRender =
  //   data3?.classes
  //     ?.filter((cls) => cls.id === selectedCls)
  //     .flatMap((cls) =>
  //       cls.subjects
  //         ?.filter((subject) => subject.id === selectedSub)
  //         .flatMap((subject) =>
  //           subject.topics.map((topic) => ({
  //             cls,
  //             subject,
  //             topic,
  //           }))
  //         )
  //     ) || [];

  const topicsToRender =
    topicsData?.data?.getAllSubjectTopics?.filter(
      (topic) => topic.subject_id === dataSelectedSubjectId
    ) || [];

  // const dataTopicsCount = topicsData?.data?.getAllTopics?.length;
  // setTopicsCount(dataTopicsCount);

  const handleTopicBack = () => {
    setScreenLoader(false);
    setSelectedSubBtn(true);
  };

  // const handleOpenPalioTopics = (
  //   cls,
  //   subject,
  //   topic,
  //   clsName,
  //   subName,
  //   topicName,
  //   subTopicsCount
  // ) => {
  //   setSelectedSubTopicBtn(true);
  //   // setSelectedSubBtn(false);
  //   setselectedCls(cls);
  //   setSelectedSub(subject);
  //   setSelectedTopic(topic);
  //   setSelectedClsName(clsName);
  //   setSelectedSubName(subName);
  //   setSelectedTopicName(topicName);
  //   setSubTopicsCount(subTopicsCount);
  //   // navigate(`/palio-subtopics-page/${cls}/${subject}/${topic}`);
  // };

  const handleOpenPalioTopics = (topicId, topicName) => {
    // console.log("topics", topicId);
    getAllTopicSubTopicsData(topicId);
    setDataSelectedTopicId(topicId);
    setSelectedTopicName(topicName);
    setSelectedSubTopicBtn(true);
    setScreenLoader(true);
  };

  // Class  - Subjects - Topics - SubTopics

  // const handleOpenPalioSubTopics = (
  //   cls,
  //   subject,
  //   topic,
  //   subTopic,
  //   clsName,
  //   subName,
  //   topicName,
  //   subTopicName,
  //   deepSubTopicsCount
  // ) => {
  //   setSelectedDeepSubTopicBtn(true);
  //   console.log(cls, subject, topic, subTopic);
  //   setselectedCls(cls);
  //   setSelectedSub(subject);
  //   setSelectedTopic(topic);
  //   setSelectedSubTopic(subTopic);
  //   setSelectedClsName(clsName);
  //   setSelectedSubName(subName);
  //   setSelectedTopicName(topicName);
  //   setSelectedSubTopicName(subTopicName);
  //   setDeepSubTopicCount(deepSubTopicsCount);
  //   // navigate(
  //   //   `/palio-deepsubtopics-page/${cls}/${subject}/${topic}/${subtopic}`
  //   // );
  // };

  const handleOpenPalioSubTopics = (subTopicId, subTopicName) => {
    // console.log("subtopics", subTopicId, subTopicName);
    setScreenLoader(true);
    // getAllDeepTopicsData();
    getAllSubTopicDeepTopicsData(subTopicId);
    setDataSelectedDeepTopicId(subTopicId);
    setSelectedSubTopicName(subTopicName);
    setSelectedDeepSubTopicBtn(true);
  };

  // const subTopicsToRender =
  //   data3?.classes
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

  const subTopicsToRender =
    subTopicsData?.data?.getAllSubTopics?.filter(
      (subTopic) => subTopic.topic_id === dataSelectedTopicId
    ) || [];

  const handleSubTopicBack = () => {
    setScreenLoader(false);
    setSelectedSubTopicBtn(false);
    // navigate(`/palio-topics-page/${selectedClass}/${selectedSubject}`);
  };

  // Class - Subjects - Topics - SubTopics - DeepSubTopics

  const handleDeepSubTopicBack = () => {
    setScreenLoader(false);
    setSelectedDeepSubTopicBtn(false);
    // navigate(`/palio-subtopics-page/${selectedClass}/${selectedSubject}/${selectedTopic}`)
  };

  // Dialog handlers
  const handleAssignToBatch = (classId, subjectId, subjectName, actionType) => {
    setAssignDialogData({
      classId,
      subjectId,
      subjectName,
      actionType: actionType
    });
    setAssignDialogOpen(true);
  };

  const handleAssignDialogClose = () => {
    setAssignDialogOpen(false);
    setAssignDialogData({
      classId: "",
      subjectId: "",
      subjectName: "",
      actionType: "assign"
    });
  };

    const handleAssignTopicToBatchBtn = (subjectId, topicId, topicName, subjectName, popupState, actionType) => {
    setTopicBatchAssignmentData({
      subjectId: subjectId,
      topicId: topicId,
      topicName: topicName,
      subjectName: subjectName,
      actionType: actionType
    });
    setAssignTopicToBatchDialogOpen(true);
    popupState.close();
  };

  const handleCloseTopicBatchDialog = () => {
    setAssignTopicToBatchDialogOpen(false);
    setTopicBatchAssignmentData({
      subjectId: null,
      topicId: null,
      topicName: null,
      subjectName: null,
      actionType: "assign"
    });
  };

  const handleAssignSubTopicToBatchBtn = (topicId, subTopicId, subTopicName, subjectName, popupState, actionType) => {
    setSubTopicBatchAssignmentData({
      topicId: topicId,
      subTopicId: subTopicId,
      subTopicName: subTopicName,
      subjectName: subjectName,
      actionType: actionType
    });
    setAssignSubTopicToBatchDialogOpen(true);
    popupState.close();
  };

  const handleCloseSubTopicBatchDialog = () => {
    setAssignSubTopicToBatchDialogOpen(false);
    setSubTopicBatchAssignmentData({
      topicId: null,
      subTopicId: null,
      subTopicName: null,
      subjectName: null,
      actionType: "assign"
    });
  };

  const handleAssignDeepTopicToBatchBtn = (subTopicId, deepTopicId, deepTopicName, subjectName, popupState, actionType) => {
    setDeepTopicBatchAssignmentData({
      subTopicId: subTopicId,
      deepTopicId: deepTopicId,
      deepTopicName: deepTopicName,
      subjectName: subjectName,
      actionType: actionType
    });
    setAssignDeepTopicToBatchDialogOpen(true);
    popupState.close();
  };

  const handleCloseDeepTopicBatchDialog = () => {
    setAssignDeepTopicToBatchDialogOpen(false);
    setDeepTopicBatchAssignmentData({
      subTopicId: null,
      deepTopicId: null,
      deepTopicName: null,
      subjectName: null,
      actionType: "assign"
    });
  };


  // Show the simulations/videos of a deeper topic
  const handleOpenFilesDialog = (actionType, subTopicId, deepTopicId) => {
    setFilesDialogData({actionType,  subTopicId, deepTopicId });
    setFilesDialogOpen(true);
  };

  const handleCloseFilesDialog = () => {
    setFilesDialogOpen(false);
    setFilesDialogData({ actionType: "simulation", subTopicId: null, deepTopicId: null });
  };

  // const deepSubTopicsToRender =
  //   data3?.classes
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

  // const deepTopicsToRender =
  const deepTopicsToRender =
    deepTopicsData?.data?.getAllDeepTopics?.filter(
      (deepTopic) => deepTopic.sub_topic_id === dataSelectedDeepTopicId
    ) || [];

  // useEffect

  // useEffect(() => {
  //   setSelectedSubBtn(selectedSubBtn);
  // });

  return (
    <Box className={styled.palio_dashboard_conatiner}>
      {showViewOnlyInfo && <ViewOnlyInfo />}
      <Box id="course_management">
        {selectedSubBtn && (
          <Box>
            <Box paddingBottom="15px">
              <Typography variant="h5" fontWeight="400">
                All Classes & Subjects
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
                // container
                // width="50vw"
                flexWrap="wrap"
                display="flex"
                // justifyContent="space-around"
                gap={2}
                // spacing={3}
                style={{
                  // display: "flex",
                  // alignItems: "center",
                  paddingBottom: "10px",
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
                    position: "relative",
                  }}
                >
                  {/* {data3?.classes.map((cls) =>
                  cls.subjects.map((subject, index) => {
                    return (
                      <motion.div
                        key={`${cls.id}-${subject.id}`}
                        variants={cardVariants}
                      >
                        <Grid2
                          key={`${cls.id}-${subject.id}`}
                          // size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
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
                            // height: {
                            //   xs: "600px",
                            //   sm: "650px",
                            //   md: "400px",
                            // },
                            flexShrink: 0,
                          }}
                        >
                          {subject.id === "math" ? (
                            <Box>
                              <img
                                src={maths}
                                alt="img"
                                className={styled.course_image}
                                style={{ borderRadius: "8px" }}
                              />
                            </Box>
                          ) : subject.id === "science" ? (
                            <Box>
                              <img
                                src={science}
                                alt="img"
                                className={styled.course_image}
                                style={{ borderRadius: "8px" }}
                              />
                            </Box>
                          ) : subject.id === "chemistry" ? (
                            <Box>
                              <img
                                src={chemistry}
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
                                // variant="subtitle1"
                                fontSize="14px"
                                sx={{
                                  fontWeight: "600",
                                  lineHeight: "1.5",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 1,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  maxHeight: "2.5em",
                                  minHeight: "2.5em",
                                }}
                              >
                                {`${cls.name} - ${subject.name}`}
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
                            </Box>
                            <Box display="flex" alignItems="center">
                              <Box>
                                <Button
                                  onClick={() =>
                                    handleOpenPalioSubjects(
                                      cls.id,
                                      subject.id,
                                      cls.name,
                                      subject.name,
                                      subject.topics.length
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
                                            // disabled={data.is_published === true}
                                            sx={{
                                              width: "100%",
                                              display: "flex",
                                              justifyContent: "flex-start",
                                            }}
                                            // onClick={() =>
                                            //   handlePublish(data, popupState)
                                            // }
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
                                            disabled={
                                              data.is_published === false
                                            }
                                            sx={{
                                              width: "100%",
                                              display: "flex",
                                              justifyContent: "flex-start",
                                            }}
                                            onClick={() =>
                                              handleUnpublish(data, popupState)
                                            }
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
                    );
                  })
                )} */}
                  {subjectsData?.data?.getAllSubjects.map((subject) => (
                    <motion.div
                      key={`${subject.class_id}-${subject.subject_id}`}
                      variants={cardVariants}
                      style={{ willChange: "transform" }}
                    >
                      <Grid2
                        sx={{
                          boxShadow: 3,
                          backgroundColor: "#fff",
                          display: "flex",
                          flexDirection: "column",
                          padding: "10px",
                          borderRadius: "12px",
                          gap: "10px",
                          "&:hover": {
                            "& .open-button": {
                              backgroundColor: `${theme.palette.primary.main}`,
                              color: "white",
                            },
                          },
                          width: {
                            xs: "430px",
                            sm: "550px",
                            md: "230px",
                          },
                          flexShrink: 0,
                        }}
                      >
                        {subject.name.toLowerCase().includes("math") ? (
                          <Box>
                            <img
                              src={maths}
                              alt="img"
                              className={styled.course_image}
                              style={{ borderRadius: "8px" }}
                            />
                          </Box>
                        ) : subject.name.toLowerCase().includes("science") ? (
                          <Box>
                            <img
                              src={science}
                              alt="img"
                              className={styled.course_image}
                              style={{ borderRadius: "8px" }}
                            />
                          </Box>
                        ) : subject.name.toLowerCase().includes("chemistry") ? (
                          <Box>
                            <img
                              src={chemistry}
                              alt="img"
                              className={styled.course_image}
                              style={{ borderRadius: "8px" }}
                            />
                          </Box>
                        ) : subject.name.toLowerCase().includes("english") ? (
                          <Box>
                            <img
                              src={english}
                              alt="img"
                              className={styled.course_image}
                              style={{ borderRadius: "8px" }}
                            />
                          </Box>
                        ) : subject.name.toLowerCase().includes("social") ? (
                          <Box>
                            <img
                              src={social}
                              alt="img"
                              className={styled.course_image}
                              style={{ borderRadius: "8px" }}
                            />
                          </Box>
                        ) : subject.name.toLowerCase().includes("hindi") ? (
                          <Box>
                            <img
                              src={hindi}
                              alt="img"
                              className={styled.course_image}
                              style={{ borderRadius: "8px" }}
                            />
                          </Box>
                        ) : getSubjectImage(subject.name) ? (
                          <Box>
                            <img
                              src={getSubjectImage(subject.name)}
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
                                sx={{
                                  fontWeight: "600",
                                  lineHeight: "1.5",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 1,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  maxHeight: "2.5em",
                                  minHeight: "2.5em",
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
                            <Box>
                              <Button
                                sx={{ borderRadius: "4px" }}
                                className="open-button"
                                onClick={() =>
                                  handleOpenPalioSubjects(
                                    subject.class?.name || subject.class_name || (subject.class_id ? `Class ${subject.class_id}` : "Class"),
                                    subject.subject_id,
                                    subject.name.toLowerCase()
                                  )
                                }
                              >
                                {/* <EastIcon
                                  className="east-icon"
                                  color="primary"
                                  sx={{
                                    width: "40px",
                                    height: "40px",
                                    cursor: "pointer",
                                    padding: "5px",
                                    borderRadius: "20px",
                                    ":hover": {
                                      backgroundColor: `${theme.palette.primary.main}`,
                                      color: "white",
                                    },
                                  }}
                                /> */}
                                <Typography
                                  textTransform="none"
                                  fontWeight="600"
                                  fontSize="14px"
                                >
                                  Open
                                </Typography>
                              </Button>
                            </Box>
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
                                          // disabled={data.is_published === true}
                                          sx={{
                                            width: "100%",
                                            display: "flex",
                                            justifyContent: "flex-start",
                                          }}
                                          disabled={viewOnly}
                                          onClick={() =>
                                            handleAssignToBatch(
                                              subject.class_id,
                                              subject.subject_id,
                                              subject.name,
                                              "assign"
                                            )
                                          }
                                        >
                                          <Typography
                                            textTransform="none"
                                            fontWeight="600"
                                          >
                                            Assign Subject to Batch
                                          </Typography>
                                        </Button>
                                        <Divider />
                                        <Button
                                          sx={{
                                            width: "100%",
                                            display: "flex",
                                            justifyContent: "flex-start",
                                          }}
                                          disabled={viewOnly}
                                          onClick={() =>
                                            handleAssignToBatch(
                                              subject.class_id,
                                              subject.subject_id,
                                              subject.name,
                                              "unassign"
                                            )
                                          }
                                        >
                                          <Typography
                                            textTransform="none"
                                            fontWeight="600"
                                          >
                                            UnAssign Subject to Batch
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
                  ))}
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
                fontWeight="400"
                textTransform="capitalize"
              >
                {/* {selectedClsName || "Class"} -  */}
                {selectedClsName ? (String(selectedClsName).toLowerCase().includes("class") ? `${selectedClsName} - ` : `Class ${selectedClsName} - `) : ""}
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
                    position: "relative",
                    paddingBottom: "20px",
                  }}
                >
                  {topicsData?.data?.getAllTopicsBySubjectId?.length > 0 ? (
                    topicsData?.data?.getAllTopicsBySubjectId?.map((topic) => (
                      <motion.div
                        key={`subject-${topic.subject_id}-topic-${topic.topic_id}`}
                        variants={cardVariants}
                        style={{ willChange: "transform" }}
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
                              // }
                            },
                          }}
                        >
                          {selectedSubName.includes("math") ? (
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
                              <Tooltip title={topic.name} arrow>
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
                              </Tooltip>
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
                                          gap="3px"
                                        >
                                          <Button
                                            disabled={viewOnly}
                                            onClick={() =>
                                              handleAssignTopicToBatchBtn(
                                                topic.subject_id,
                                                topic.topic_id,
                                                topic.name,
                                                selectedSubName,
                                                popupState,
                                                "assign"
                                              )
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
                                              Assign Topic to Batch
                                            </Typography>
                                          </Button>
                                          <Divider />
                                           <Button
                                            disabled={viewOnly}
                                            onClick={() =>
                                              handleAssignTopicToBatchBtn(
                                                topic.subject_id,
                                                topic.topic_id,
                                                topic.name,
                                                selectedSubName,
                                                popupState,
                                                "unassign"
                                              )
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
                                              UnAssign Topic to Batch
                                            </Typography>
                                          </Button>
                                          <Divider />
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
            {/* <Box paddingBottom="10px" display="flex" alignItems="center">
              <Button
                onClick={() => handleSubTopicBack()}
                variant="outlined"
                sx={{ borderRadius: "10px", border: "2px solid" }}
              >
                <Typography
                  component="div"
                  sx={{
                    textTransform: "none",
                    display: "flex",
                    alignItems: "center",
                  }}
                  fontSize="18px"
                >
                  <ArrowBackIcon fontSize="small" sx={{ marginRight: "5px" }} />{" "}
                  Back
                </Typography>
              </Button>
              <Typography textAlign="center">SubTopics</Typography>
            </Box> */}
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
                fontWeight="400"
                textTransform="capitalize"
              >
                {/* {selectedClsName || "Class"} -  */}
                {selectedSubName || "Subject"} - {selectedTopicName || "Topic"}{" "}
                - Subtopics{" "}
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
                  {/* {subTopicsToRender.length > 0 ? (
                subTopicsToRender.map(({ cls, subject, topic, subTopic }) => (
                  <Grid2
                    key={`${cls.id}-${subject.id}-${topic.id}-${subTopic.id}`}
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
                      flexShrink: 0,
                    }}
                  >
                    {subject.id === "math" ? (
                      <Box>
                        <img
                          src={maths}
                          alt="img"
                          className={styled.course_image}
                          style={{ borderRadius: "10px" }}
                        />
                      </Box>
                    ) : subject.id === "science" ? (
                      <Box>
                        <img
                          src={science}
                          alt="img"
                          className={styled.course_image}
                          style={{ borderRadius: "10px" }}
                        />
                      </Box>
                    ) : subject.id === "chemistry" ? (
                      <Box>
                        <img
                          src={chemistry}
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
                          sx={{
                            fontWeight: "600",
                            lineHeight: "1.5",
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: "vertical",
                            maxHeight: "2.5em",
                            minHeight: "2.5em",
                          }}
                        >
                          {`${cls.name} - ${subject.name} - ${topic.name} - ${subTopic.name}`}
                          {subTopic.name}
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
                      </Box>
                      <Box display="flex" alignItems="center">
                        <Button
                          onClick={() =>
                            handleOpenPalioSubTopics(
                              cls.id,
                              subject.id,
                              topic.id,
                              subTopic.id,
                              cls.name,
                              subject.name,
                              topic.name,
                              subTopic.name,
                              subTopic.deepSubTopics.length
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
                                      disabled={data.is_published === true}
                                      sx={{
                                        width: "100%",
                                        display: "flex",
                                        justifyContent: "flex-start",
                                      }}
                                      onClick={() =>
                                        handlePublish(data, popupState)
                                      }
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
                                      disabled={data.is_published === false}
                                      sx={{
                                        width: "100%",
                                        display: "flex",
                                        justifyContent: "flex-start",
                                      }}
                                      onClick={() =>
                                        handleUnpublish(data, popupState)
                                      }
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
                ))
              ) : (
                <Box width="100%" textAlign="center" mt={5}>
                  <Typography variant="h6" color="text.secondary">
                    No subtopics to show
                  </Typography>
                </Box>
              )} */}
                  {subTopicsData?.data?.getAllSubTopicsByTopicID?.length > 0 ? (
                    subTopicsData?.data?.getAllSubTopicsByTopicID?.map(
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
                                // }
                              },
                              // height: {
                              //   xs: "400px",
                              //   md: "350px",
                              // },
                              flexShrink: 0,
                            }}
                          >
                            {selectedSubName.includes("math") ? (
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
                                <Tooltip title={subTopic.name} arrow>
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
                                      // lineHeight: "1.4",
                                      // WebkitLineClamp: 1,
                                      // display: "-webkit-box",
                                      // WebkitBoxOrient: "vertical",
                                      // overflow: "hidden",
                                      // minHeight: "5em",
                                      // maxHeight: "4.5em",
                                    }}
                                  >
                                    {subTopic.name}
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
                                              disabled={viewOnly}
                                              onClick={() =>
                                                handleAssignSubTopicToBatchBtn(
                                                  subTopic.topic_id,
                                                  subTopic.sub_topic_id,
                                                  subTopic.name,
                                                  selectedSubName,
                                                  popupState,
                                                  "assign"
                                                )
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
                                                Assign SubTopic to Batch
                                              </Typography>
                                            </Button>

                                            <Divider />
                                            <Button
                                              disabled={viewOnly}
                                              onClick={() =>
                                                handleAssignSubTopicToBatchBtn(
                                                  subTopic.topic_id,
                                                  subTopic.sub_topic_id,
                                                  subTopic.name,
                                                  selectedSubName,
                                                  popupState,
                                                  "unassign"
                                                )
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
                                                UnAssign SubTopic to Batch
                                              </Typography>
                                            </Button>

                                            <Divider />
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
                    // <Box width="100%" textAlign="center" mt={5}>
                    //   <Typography variant="h6" color="text.secondary">
                    //     No subtopics to show
                    //   </Typography>
                    // </Box>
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
                fontWeight="400"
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
                {/* {deepSubTopicsToRender.length > 0 ? (
                deepSubTopicsToRender.map(
                  ({ cls, subject, topic, subTopic, deepSubTopic }) => (
                    <Grid2
                      key={`${cls.id}-${subject.id}-${topic.id}-${subTopic.id}-${deepSubTopic.id}`}
                      size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                      sx={{
                        // border: "1px solid",
                        // borderColor: theme.palette.primary.main,
                        backgroundColor: "#fff",
                        boxShadow: 3,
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
                        flexShrink: 0,
                      }}
                    >
                      {subject.id === "math" ? (
                        <Box>
                          <img
                            src={maths}
                            alt="img"
                            className={styled.course_image}
                            style={{ borderRadius: "10px" }}
                          />
                        </Box>
                      ) : subject.id === "science" ? (
                        <Box>
                          <img
                            src={science}
                            alt="img"
                            className={styled.course_image}
                            style={{ borderRadius: "10px" }}
                          />
                        </Box>
                      ) : subject.id === "chemistry" ? (
                        <Box>
                          <img
                            src={chemistry}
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
                        >
                          <Typography
                            fontSize="14px"
                            sx={{
                              fontWeight: "600",
                              lineHeight: "1.5",
                              WebkitLineClamp: 1,
                              WebkitBoxOrient: "vertical",
                              maxHeight: "2.5em",
                              minHeight: "2.5em",
                            }}
                          >
                            {`${cls.name} - ${subject.name} - ${topic.name} - ${subTopic.name} - ${deepSubTopic.name}`}
                            {deepSubTopic.name}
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
                        </Box>
                        <Box display="flex" alignItems="center">
                          <Button
                                     onClick={() =>
                                       handleOpenPalioSubject(
                                         cls.id,
                                         subject.id,
                                         topic.id,
                                         subTopic.id
                                       )
                                     }
                                   >
                                     <Typography
                                       textTransform="none"
                                       fontWeight="600"
                                       fontSize="14px"
                                     >
                                       Enable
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
                                      paddingBottom: "3px",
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
                                        disabled={data.is_published === false}
                                        sx={{
                                          width: "100%",
                                          display: "flex",
                                          justifyContent: "flex-start",
                                        }}
                                        onClick={() =>
                                          handleUnpublish(data, popupState)
                                        }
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
                  )
                )
              ) : (
                <Box width="100%" textAlign="center" mt={5}>
                  <Typography variant="h6" color="text.secondary">
                    No subtopics to show
                  </Typography>
                </Box>
              )} */}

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
                  {deepTopicsData?.data?.getAllDeepTopicsBySubTopicId?.length >
                  0 ? (
                    deepTopicsData?.data?.getAllDeepTopicsBySubTopicId?.map(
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
                              //   }
                              // },
                              // height: {
                              //   xs: "400px",
                              //   md: "350px",
                              // },
                              flexShrink: 0,
                            }}
                          >
                            {selectedSubName.includes("math") ? (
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
                                <Tooltip title={deepTopic.name} arrow>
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
                                      // lineHeight: "1.4",
                                      // WebkitLineClamp: 1,
                                      // display: "-webkit-box",
                                      // WebkitBoxOrient: "vertical",
                                      // overflow: "hidden",
                                      // minHeight: "5em",
                                      // maxHeight: "4.5em",
                                    }}
                                  >
                                    {deepTopic.name}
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
                                              disabled={viewOnly}
                                              onClick={() =>
                                                handleAssignDeepTopicToBatchBtn(
                                                  deepTopic.sub_topic_id,
                                                  deepTopic.deep_topic_id,
                                                  deepTopic.name,
                                                  selectedSubName,
                                                  popupState,
                                                  "assign"
                                                )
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
                                                Assign DeepTopic to Batch
                                              </Typography>
                                            </Button>

                                            <Divider />

                                             <Button
                                              disabled={viewOnly}
                                              onClick={() =>
                                                handleAssignDeepTopicToBatchBtn(
                                                  deepTopic.sub_topic_id,
                                                  deepTopic.deep_topic_id,
                                                  deepTopic.name,
                                                  selectedSubName,
                                                  popupState,
                                                  "unassign"
                                                )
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
                                                UnAssign DeepTopic to Batch
                                              </Typography>
                                            </Button>

                                            <Divider />

                                            <Button
                                              sx={{
                                                width: "100%",
                                                display: "flex",
                                                justifyContent: "flex-start",
                                              }}
                                              onClick={() => {
                                                popupState.close();
                                                handleOpenFilesDialog("simulation", deepTopic.sub_topic_id, deepTopic.deep_topic_id);
                                              }}
                                            >
                                              <Typography textTransform="none" fontWeight="600">
                                                Simulation
                                              </Typography>
                                            </Button>
                                            <Divider />
                                            <Button
                                              sx={{
                                                width: "100%",
                                                display: "flex",
                                                justifyContent: "flex-start",
                                              }}
                                              onClick={() => {
                                                popupState.close();
                                                handleOpenFilesDialog("video", deepTopic.sub_topic_id, deepTopic.deep_topic_id);
                                              }}
                                            >
                                              <Typography textTransform="none" fontWeight="600">
                                                Video
                                              </Typography>
                                            </Button>
                                            <Divider />
                                            <Button
                                              sx={{
                                                width: "100%",
                                                display: "flex",
                                                justifyContent: "flex-start",
                                              }}
                                              onClick={() => {
                                                popupState.close();
                                                setPdfDialogOpen(true);
                                              }}
                                            >
                                              <Typography textTransform="none" fontWeight="600">
                                                PDF
                                              </Typography>
                                            </Button>
                                            <Divider />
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
      
      <FileViewDialog
        open={filesDialogOpen}
        onClose={handleCloseFilesDialog}
        subTopicId={filesDialogData.subTopicId}
        deepTopicId={filesDialogData.deepTopicId}
        actionType={filesDialogData.actionType}
      />
      <SubjectPdfViewDialog
        open={pdfDialogOpen}
        onClose={() => setPdfDialogOpen(false)}
        subjectName={selectedSubName}
        pdfPath={
          subjectsData?.data?.getAllSubjects?.find(
            (s) => String(s.subject_id) === String(openedSubjectId)
          )?.pdf_url
        }
      />
      {/* Assign Subject to Batch Dialog */}
      <AssignSubjectToBatchDialog
        open={assignDialogOpen}
        onClose={handleAssignDialogClose}
        classId={assignDialogData.classId}
        subjectId={assignDialogData.subjectId}
        subjectName={assignDialogData.subjectName}
        actionType={assignDialogData.actionType}
      />

      <AssignTopicToBatchDialog
        open={assignTopicToBatchDialogOpen}
        onClose={handleCloseTopicBatchDialog}
        subjectId={topicBatchAssignmentData.subjectId}
        topicId={topicBatchAssignmentData.topicId}
        topicName={topicBatchAssignmentData.topicName}
        subjectName={topicBatchAssignmentData.subjectName}
        actionType={topicBatchAssignmentData.actionType}
      />
      
      <AssignSubTopicToBatchDialog
        open={assignSubTopicToBatchDialogOpen}
        onClose={handleCloseSubTopicBatchDialog}
        topicId={subTopicBatchAssignmentData.topicId}
        subTopicId={subTopicBatchAssignmentData.subTopicId}
        subTopicName={subTopicBatchAssignmentData.subTopicName}
        subjectName={subTopicBatchAssignmentData.subjectName}
        actionType={subTopicBatchAssignmentData.actionType}
      />
      
      <AssignDeepTopicToBatchDialog
        open={assignDeepTopicToBatchDialogOpen}
        onClose={handleCloseDeepTopicBatchDialog}
        subTopicId={deepTopicBatchAssignmentData.subTopicId}
        deepTopicId={deepTopicBatchAssignmentData.deepTopicId}
        deepTopicName={deepTopicBatchAssignmentData.deepTopicName}
        subjectName={deepTopicBatchAssignmentData.subjectName}
        actionType={deepTopicBatchAssignmentData.actionType}
      />
    </Box>
  );
}
