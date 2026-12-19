import {
  Box,
  Grid2,
  Stack,
  Tooltip,
  Typography,
  Button,
  Popover,
  Divider,
  CircularProgress,
  Modal,
  TextField,
  MenuItem,
  Snackbar,
  Alert,
} from "@mui/material";
// import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import styled from "./PalioDashBoard.module.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
// import theme from "../../theme";
import { getSubjectImage } from "../../utils/getSubjectImage";
import PopupState, { bindPopover, bindTrigger } from "material-ui-popup-state";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
// import {
//   getAllClassSubjectsApi,
//   getAllSubjectsApi,
//   getAllSubjectTopicsApi,
//   getAllSubTopicDeepTopicsApi,
//   getAllTopicSubTopicsApi,
//   getTeacherAssignedSubjectssApi,
// } from "../../service/services/palioManagementApi";
import theme from "../../theme";
import { motion } from "framer-motion";
import no_file_found_svg from "../../assets/palio/no_file_found_svg.svg";
import maths from "../../assets/palio/maths-subject.png";
import science from "../../assets/palio/science-subject.png";
import chemistry from "../../assets/palio/chemistry.png";
import { getAllSubjectsApi } from "../../service/services/localSubjectsPalioManagementApi";
import {
  assignTopicToUserApi,
  getAllTopicsBySubjectIdApi,
  getEnrolledUsersBySubjectIdApi,
  getEnrolledUsersByTopicIdApi,
} from "../../service/services/localTopicsPalioManagementApi";
import {
  assignSubTopicToUserApi,
  getAllSubTopicsByTopicIDApi,
  getEnrolledUsersBySubTopicIdApi,
} from "../../service/services/localSubTopicsPalioManagementApi";
import {
  assignDeepTopicToUserApi,
  getAllDeepTopicsBySubTopicIdApi,
  getEnrolledUsersByDeepTopicIdApi,
} from "../../service/services/localDeepTopicsPalioManagementApi";
import {
  assignSubjectToUserApi,
  assignTopicSubTopicDeepTopicToUserApi,
  getEnrolledUsersByClassIdApi,
} from "../../service/services/localClassesPalioManagementApi";
import {
  AssignSubjectToBatchDialog,
  AssignTopicToBatchDialog,
  AssignSubTopicToBatchDialog,
  AssignDeepTopicToBatchDialog,
  FileViewDialog,
  SubjectPdfViewDialog,
} from './assignDialogs';

import ViewOnlyInfo from "../cloudComponents/ViewOnlyInfo";
import { useSchoolStatus } from "../../hooks/useSchoolStatus";

export default function PalioTeacherDashBoard() {
  const { viewOnly, showViewOnlyInfo } = useSchoolStatus();
  const navigate = useNavigate();
  // const getUserName = localStorage?.getItem("userName");
  const [screenLoader, setScreenLoader] = useState(false);
  const [selectedSubBtn, setSelectedSubBtn] = useState(true);
  const [selectedSubTopicBtn, setSelectedSubTopicBtn] = useState(false);
  const [selectedDeepSubTopicBtn, setSelectedDeepSubTopicBtn] = useState(false);

  const [selectedClsName, setSelectedClsName] = useState("");
  const [selectedSubName, setSelectedSubName] = useState("");

  const [selectedTopicName, setSelectedTopicName] = useState("");
  const [selectedSubtopicName, setSelectedSubTopicName] = useState("");

  const [subjectsData, setSubjectsData] = useState("");
  const [topicsData, setTopicsData] = useState("");
  const [subTopicsData, setSubTopicsData] = useState("");
  const [deepTopicsData, setDeepTopicsData] = useState("");

  const [dataSelectedTopicId, setDataSelectedTopicId] = useState("");
  const [dataSelectedDeepTopicId, setDataSelectedDeepTopicId] = useState("");

  // Subject assignment modal state
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignedStudentsModalOpen, setAssignedStudentsModalOpen] =
    useState(false);

  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [assignError, setAssignError] = useState("");
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState("success");

  const [studentsList, setStudentsList] = useState([]);
  const [assignedStudents, setAssignedStudents] = useState([]);

  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [selectedClassId, setSelectedClassId] = useState(null);

  const [assignTopicModalOpen, setAssignTopicModalOpen] = useState(false);
  const [assignedTopicStudentsModalOpen, setAssignedTopicStudentsModalOpen] =
    useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState(null);

  const [assignSubTopicModalOpen, setAssignSubTopicModalOpen] = useState(false);
  const [
    assignedSubTopicStudentsModalOpen,
    setAssignedSubTopicStudentsModalOpen,
  ] = useState(false);
  const [selectedSubTopicId, setSelectedSubTopicId] = useState(null);

  const [assignDeepTopicModalOpen, setAssignDeepTopicModalOpen] =
    useState(false);
  const [
    assignedDeepTopicStudentsModalOpen,
    setAssignedDeepTopicStudentsModalOpen,
  ] = useState(false);
  const [selectedDeepTopicId, setSelectedDeepTopicId] = useState(null);

  const [assignFullSubjectModalOpen, setAssignFullSubjectModalOpen] =
    useState(false);
  const [selectedFullSubjectId, setSelectedFullSubjectId] = useState(null);
  const [selectedFullClassId, setSelectedFullClassId] = useState(null);

  // Batch assignment dialog state
  const [assignToBatchDialogOpen, setAssignToBatchDialogOpen] = useState(false);
  const [batchAssignmentData, setBatchAssignmentData] = useState({
    classId: null,
    subjectId: null,
    subjectName: null,
    actionType: "assign"
  });

  // Topic batch assignment dialog state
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
      response = await getAllSubjectsApi();
    } catch (error) {
      throw error;
    } finally {
      if (response?.data?.getAllSubjects.length > 0) {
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
      response = await getAllTopicsBySubjectIdApi(subject_id);
    } catch (error) {
      throw error;
    } finally {
      // console.log(response);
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

  const handleOpenPalioSubjects = (class_id, subject_id, subjectName) => {
    // setDataSelectedSubjectId(subject_id);
    // console.log(subject_id, subjectName);

    getAllSubjectTopicsData(subject_id);
    setSelectedClsName(class_id);
    setSelectedSubName(subjectName);
    setOpenedSubjectId(subject_id);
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
    setSelectedTopicId(topicId);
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
    setSelectedSubTopicId(subTopicId);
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

  const handleAssignSubjectsBtn = async (classId, subjectId, popupState) => {
    popupState.close();
    setSelectedClassId(classId);
    setSelectedSubjectId(subjectId);
    setAssignError("");
    setSelectedStudentId("");

    const [enrolledRes, assignedRes] = await Promise.all([
      getEnrolledUsersByClassIdApi(classId),
      getEnrolledUsersBySubjectIdApi(subjectId),
    ]);

    const enrolledStudents =
      enrolledRes?.data?.getEnrolledUsersByClassId?.filter(
        (u) => u.role?.name === "student"
      ) || [];

    const assignedIds = new Set(
      assignedRes?.data?.getEnrolledUsersBySubjectId?.map((s) => s.id)
    );

    const unassigned = enrolledStudents.filter((s) => !assignedIds.has(s.id));

    setStudentsList(unassigned);
    // setAssignedStudents(assignedRes?.data?.getEnrolledUsersBySubjectId || []);

    // Filter only students and remove duplicates
    const uniqueStudents = Array.from(
      new Map(
        (assignedRes?.data?.getEnrolledUsersBySubjectId || [])
          .filter((u) => u.role?.name === "student")
          .map((u) => [u.id, u]) // use Map to remove duplicates by id
      ).values()
    );

    setAssignedStudents(uniqueStudents);

    setAssignModalOpen(true);
  };

  const handleAssignedSubBtn = async (subject, popupState) => {
    {
      popupState.close();
      setSelectedSubjectId(subject?.subject_id);
      getEnrolledUsersBySubjectIdApi(subject?.subject_id).then((res) => {
        setAssignedStudents(res?.data?.getEnrolledUsersBySubjectId || []);
        setAssignedStudentsModalOpen(true);
      });
    }
  };

  const handleAssignSubjectToUserBtn = async (
    selectedStudentId,
    selectedSubjectId
  ) => {
    if (!selectedStudentId) return setAssignError("Please select a student.");

    const res = await assignSubjectToUserApi(
      selectedStudentId,
      selectedSubjectId
    );

    if (res.data?.assignSubjectToUser) {
      setToastType("success");
      setToastMsg("Subject assigned successfully!");
      setToastOpen(true);
      setAssignModalOpen(false);
    } else if (res.errors?.[0]?.message) {
      setAssignError(res.errors[0].message);
    }
  };

  const handleAssignTopicBtn = async (subjectId, topicId, popupState) => {
    popupState.close();
    setSelectedTopicId(topicId);
    setAssignError("");
    setSelectedStudentId("");

    const [enrolledRes, assignedRes] = await Promise.all([
      getEnrolledUsersBySubjectIdApi(subjectId),
      getEnrolledUsersByTopicIdApi(topicId),
    ]);

    const enrolledStudents =
      enrolledRes?.data?.getEnrolledUsersBySubjectId?.filter(
        (u) => u.role?.name === "student"
      ) || [];

    const assignedIds = new Set(
      assignedRes?.data?.getEnrolledUsersByTopicId?.map((s) => s.id)
    );

    const unassigned = enrolledStudents.filter((s) => !assignedIds.has(s.id));

    setStudentsList(unassigned);

    const uniqueStudents = Array.from(
      new Map(
        (assignedRes?.data?.getEnrolledUsersByTopicId || [])
          .filter((u) => u.role?.name === "student")
          .map((u) => [u.id, u])
      ).values()
    );

    setAssignedStudents(uniqueStudents);
    setAssignTopicModalOpen(true);
  };

  const handleAssignTopicToUserBtn = async (studentId, topicId) => {
    if (!studentId) return setAssignError("Please select a student.");

    const res = await assignTopicToUserApi(studentId, topicId);

    if (res.data?.assignTopicToUser) {
      setToastType("success");
      setToastMsg("Topic assigned successfully!");
      setToastOpen(true);
      setAssignTopicModalOpen(false);
    } else if (res.errors?.[0]?.message) {
      setAssignError(res.errors[0].message);
    }
  };

  const handleAssignSubTopicBtn = async (topicId, subtopicId, popupState) => {
    popupState.close();
    console.log(topicId, subtopicId, popupState);
    setSelectedSubTopicId(subtopicId);
    setAssignError("");
    setSelectedStudentId("");

    const [enrolledRes, assignedRes] = await Promise.all([
      getEnrolledUsersByTopicIdApi(topicId),
      getEnrolledUsersBySubTopicIdApi(subtopicId),
    ]);

    const enrolledStudents =
      enrolledRes?.data?.getEnrolledUsersByTopicId?.filter(
        (u) => u.role?.name === "student"
      ) || [];

    const assignedIds = new Set(
      assignedRes?.data?.getEnrolledUsersBySubTopicId?.map((s) => s.id)
    );

    const unassigned = enrolledStudents.filter((s) => !assignedIds.has(s.id));

    setStudentsList(unassigned);

    const uniqueStudents = Array.from(
      new Map(
        (assignedRes?.data?.getEnrolledUsersBySubTopicId || [])
          .filter((u) => u.role?.name === "student")
          .map((u) => [u.id, u])
      ).values()
    );

    setAssignedStudents(uniqueStudents);
    setAssignSubTopicModalOpen(true);
  };

  const handleAssignSubTopicToUserBtn = async (studentId, subtopicId) => {
    if (!studentId) return setAssignError("Please select a student.");

    const res = await assignSubTopicToUserApi(studentId, subtopicId);

    if (res.data?.assignSubTopicToUser) {
      setToastType("success");
      setToastMsg("Subtopic assigned successfully!");
      setToastOpen(true);
      setAssignSubTopicModalOpen(false);
    } else if (res.errors?.[0]?.message) {
      setAssignError(res.errors[0].message);
    }
  };

  const handleAssignDeepTopicBtn = async (
    subtopicId,
    deeptopicId,
    popupState
  ) => {
    popupState.close();
    setSelectedDeepTopicId(deeptopicId);
    setAssignError("");
    setSelectedStudentId("");

    const [enrolledRes, assignedRes] = await Promise.all([
      getEnrolledUsersBySubTopicIdApi(subtopicId),
      getEnrolledUsersByDeepTopicIdApi(deeptopicId),
    ]);

    const enrolledStudents =
      enrolledRes?.data?.getEnrolledUsersBySubTopicId?.filter(
        (u) => u.role?.name === "student"
      ) || [];

    const assignedIds = new Set(
      assignedRes?.data?.getEnrolledUsersByDeepTopicId?.map((s) => s.id)
    );

    const unassigned = enrolledStudents.filter((s) => !assignedIds.has(s.id));

    setStudentsList(unassigned);

    const uniqueStudents = Array.from(
      new Map(
        (assignedRes?.data?.getEnrolledUsersByDeepTopicId || [])
          .filter((u) => u.role?.name === "student")
          .map((u) => [u.id, u])
      ).values()
    );

    setAssignedStudents(uniqueStudents);
    setAssignDeepTopicModalOpen(true);
  };

  const handleAssignDeepTopicToUserBtn = async (studentId, deeptopicId) => {
    console.log(studentId, deeptopicId);
    if (!studentId) return setAssignError("Please select a student.");

    const res = await assignDeepTopicToUserApi(studentId, deeptopicId);

    if (res.data?.assignDeepTopicToUser) {
      setToastType("success");
      setToastMsg("Deep topic assigned successfully!");
      setToastOpen(true);
      setAssignDeepTopicModalOpen(false);
    } else if (res.errors?.[0]?.message) {
      setAssignError(res.errors[0].message);
    }
  };

  const handleAssignFullSubjectBtn = async (classId, subjectId, popupState) => {
    popupState.close();
    setSelectedFullSubjectId(parseInt(classId));
    setSelectedFullClassId(parseInt(subjectId));
    setAssignError("");
    setSelectedStudentId("");

    const [enrolledRes, assignedRes] = await Promise.all([
      getEnrolledUsersByClassIdApi(classId),
      getEnrolledUsersBySubjectIdApi(subjectId),
    ]);

    const enrolledStudents =
      enrolledRes?.data?.getEnrolledUsersByClassId?.filter(
        (u) => u.role?.name === "student"
      ) || [];

    const assignedIds = new Set(
      assignedRes?.data?.getEnrolledUsersBySubjectId?.map((s) => s.id)
    );

    const unassigned = enrolledStudents.filter((s) => !assignedIds.has(s.id));

    setStudentsList(unassigned);

    const uniqueStudents = Array.from(
      new Map(
        (assignedRes?.data?.getEnrolledUsersBySubjectId || [])
          .filter((u) => u.role?.name === "student")
          .map((u) => [u.id, u])
      ).values()
    );

    setAssignedStudents(uniqueStudents);
    setAssignFullSubjectModalOpen(true);
  };

  const handleAssignFullSubjectToUser = async (
    studentId,
    classId,
    subjectId
  ) => {
    if (!studentId) return setAssignError("Please select a student.");

    const res = await assignTopicSubTopicDeepTopicToUserApi(
      studentId,
      classId,
      subjectId
    );

    if (res.data?.assignTopicSubTopicDeepTopicToUser) {
      setToastType("success");
      setToastMsg("Full subject assigned successfully!");
      setToastOpen(true);
      setAssignFullSubjectModalOpen(false);
    } else if (res.errors?.[0]?.message) {
      setAssignError(res.errors[0].message);
    }
  };

  const handleAssignToBatchBtn = (classId, subjectId, subjectName, popupState, actionType) => {
    setBatchAssignmentData({
      classId: classId,
      subjectId: subjectId,
      subjectName: subjectName,
      actionType: actionType
    });
    setAssignToBatchDialogOpen(true);
    popupState.close();
  };

  const handleCloseBatchDialog = () => {
    setAssignToBatchDialogOpen(false);
    setBatchAssignmentData({
      classId: null,
      subjectId: null,
      subjectName: null,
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

  return (
    <Box className={styled.palio_dashboard_conatiner}>
      {showViewOnlyInfo && <ViewOnlyInfo />}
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
                  {subjectsData?.getAllSubjects?.length > 0 ? (
                    subjectsData?.getAllSubjects?.map((subject, index) => (
                      <motion.div
                        key={`subject-${subject?.subject_id || subject?.id || index}-${subject?.name || 'unknown'}`}
                        variants={cardVariants}
                      >
                        <Grid2
                          key={`subject-grid-${subject?.subject_id || subject?.id || index}-${subject?.name || 'unknown'}`}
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
                                  className="card-name"
                                  sx={{
                                    fontWeight: "600",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    display: "inline-block",
                                    width: "94%",
                                    cursor: "help",
                                    // fontWeight: "600",
                                    // lineHeight: "1.5",
                                    // WebkitLineClamp: 1,
                                    // WebkitBoxOrient: "vertical",
                                    // maxHeight: "2.5em",
                                    // minHeight: "2.5em",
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
                                    subject.class?.name || subject.class_name || (subject.class_id ? `Class ${subject.class_id}` : "Class"),
                                    subject?.subject_id,
                                    subject?.name.toLowerCase()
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
                                          {/* <Button
                                            // disabled={
                                            //   data.is_published === true
                                            // }
                                            onClick={() =>
                                              handleAssignSubjectsBtn()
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
                                          </Button> */}
                                          <Button
                                            disabled={viewOnly}
                                            onClick={() =>
                                              handleAssignToBatchBtn(
                                                subject?.class_id,
                                                subject?.subject_id,
                                                subject?.name,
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
                                              Assign Subject to Batch
                                            </Typography>
                                          </Button>
                                          <Divider />

                                          <Button
                                            disabled={viewOnly}
                                            onClick={() =>
                                              handleAssignToBatchBtn(
                                                subject?.class_id,
                                                subject?.subject_id,
                                                subject?.name,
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
                                              UnAssign Subject to Batch
                                            </Typography>
                                          </Button>
                                          <Divider />
                                          {/* <Button
                                            onClick={() =>
                                              handleAssignSubjectsBtn(
                                                subject?.class_id,
                                                subject?.subject_id,
                                                popupState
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
                                              Assign
                                            </Typography>
                                          </Button>
                                          <Divider /> */}
                                          {/* <Button
                                            onClick={() =>
                                              handleAssignFullSubjectBtn(
                                                subject?.class_id,
                                                subject?.subject_id,
                                                popupState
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
                                              Assign Full Subject
                                            </Typography>
                                          </Button>
                                          <Divider /> */}
                                          {/* <Button
                                            onClick={() =>
                                              handleAssignedSubBtn(
                                                subject,
                                                popupState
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
                                              Assigned Students
                                            </Typography>
                                          </Button> */}

                                          {/* <Divider />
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
                                              Assigned Students
                                            </Typography>
                                          </Button> */}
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
                  }}
                >
                  {topicsData?.data?.getAllTopicsBySubjectId?.length > 0 ? (
                    topicsData?.data?.getAllTopicsBySubjectId?.map((topic, index) => (
                      <motion.div
                        key={`topic-${topic.topic_id || topic.id || index}-${topic.subject_id || 'unknown'}`}
                        variants={cardVariants}
                      >
                        <Grid2
                          key={`topic-grid-${topic.topic_id || topic.id || index}-${topic.subject_id || 'unknown'}`}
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
                                    width: "94%",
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
                                          {/* <Button
                                            onClick={() =>
                                              handleAssignTopicBtn(
                                                topic.subject_id,
                                                topic.topic_id,
                                                popupState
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
                                              Assign
                                            </Typography>
                                          </Button>
                                          <Divider /> */}
                                          {/* <Button
                                            onClick={async () => {
                                              popupState.close();
                                              const res =
                                                await getEnrolledUsersByTopicIdApi(
                                                  topic.topic_id
                                                );
                                              const students =
                                                res?.data?.getEnrolledUsersByTopicId?.filter(
                                                  (u) =>
                                                    u.role?.name === "student"
                                                ) || [];
                                              setAssignedStudents(students);
                                              setAssignedTopicStudentsModalOpen(
                                                true
                                              );
                                            }}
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
                                              Assigned Students
                                            </Typography>
                                          </Button> */}

                                          {/* <Button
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
                                          </Button> */}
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
                  {subTopicsData?.data?.getAllSubTopicsByTopicID?.length > 0 ? (
                    subTopicsData?.data?.getAllSubTopicsByTopicID?.map(
                      (subTopic, index) => (
                        <motion.div
                          key={`subtopic-${subTopic.sub_topic_id || subTopic.id || index}-${subTopic.topic_id || 'unknown'}`}
                          variants={cardVariants}
                          // onMouseEnter={() => console.log(subTopic.sub_topic_id)}
                        >
                          <Grid2
                            key={`subtopic-grid-${subTopic.sub_topic_id || subTopic.id || index}-${subTopic.topic_id || 'unknown'}`}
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
                            {getSubjectImage(selectedSubName) ? (
                              <Box>
                                <img
                                  src={getSubjectImage(selectedSubName)}
                                  alt={selectedSubName || "img"}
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

                                            {/* <Button
                                              onClick={async () => {
                                                popupState.close();
                                                const res =
                                                  await getEnrolledUsersBySubTopicIdApi(
                                                    subTopic.sub_topic_id
                                                  );
                                                const students =
                                                  res?.data?.getEnrolledUsersBySubTopicId?.filter(
                                                    (u) =>
                                                      u.role?.name === "student"
                                                  ) || [];
                                                setAssignedStudents(students);
                                                setAssignedSubTopicStudentsModalOpen(
                                                  true
                                                );
                                              }}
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
                                                Assigned Students
                                              </Typography>
                                            </Button> */}

                                            {/* <Button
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
                                          </Button> */}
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
                  {deepTopicsData?.data?.getAllDeepTopicsBySubTopicId?.length >
                  0 ? (
                    deepTopicsData?.data?.getAllDeepTopicsBySubTopicId?.map(
                      (deepTopic, index) => (
                        <motion.div
                          key={`deeptopic-${deepTopic.deep_topic_id || deepTopic.id || index}-${deepTopic.sub_topic_id || 'unknown'}`}
                          variants={cardVariants}
                        >
                          <Grid2
                            key={`deeptopic-grid-${deepTopic.deep_topic_id || deepTopic.id || index}-${deepTopic.sub_topic_id || 'unknown'}`}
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
                            {getSubjectImage(selectedSubName) ? (
                              <Box>
                                <img
                                  src={getSubjectImage(selectedSubName)}
                                  alt={selectedSubName || "img"}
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
                              {/* <Box display="flex" alignItems="center">
                              <Button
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
                              // onClick={() => handleOpenPalioSubTopics(subTopic.sub_topic_id, subTopic.name)}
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
                            </Box> */}
                              <Box display="flex" alignItems="center">
                                {/* <Button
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
                                </Button> */}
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

                                            {/* <Button
                                              onClick={async () => {
                                                popupState.close();
                                                const res =
                                                  await getEnrolledUsersByDeepTopicIdApi(
                                                    deepTopic.deep_topic_id
                                                  );
                                                const students =
                                                  res?.data?.getEnrolledUsersByDeepTopicId?.filter(
                                                    (u) =>
                                                      u.role?.name === "student"
                                                  ) || [];
                                                setAssignedStudents(students);
                                                setAssignedDeepTopicStudentsModalOpen(
                                                  true
                                                );
                                              }}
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
                                                Assigned Students
                                              </Typography>
                                            </Button> */}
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
      {/* Assign Modal */}
      {/* <Modal open={assignModalOpen} onClose={() => setAssignModalOpen(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 400,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Assign Subject
          </Typography>

          <TextField
            select
            fullWidth
            label="Select Student"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            sx={{ mb: 2 }}
          >
            <MenuItem value="">None</MenuItem>
            {studentsList.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.email}
              </MenuItem>
            ))}
          </TextField>

          {assignError && (
            <Typography color="error" variant="body2" mb={2}>
              {assignError}
            </Typography>
          )}

          <Box display="flex" justifyContent="flex-end" gap={2}>
            <Button onClick={() => setAssignModalOpen(false)}>Close</Button>
            <Button
              variant="contained"
              // onClick={async () => {
              //   if (!selectedStudentId)
              //     return setAssignError("Please select a student.");
              //   const res = await assignSubjectToUserApi(
              //     selectedStudentId,
              //     selectedSubjectId
              //   );
              //   if (res.data?.assignSubjectToUser) {
              //     setToastType("success");
              //     setToastMsg("Subject assigned successfully!");
              //     setToastOpen(true);
              //     setAssignModalOpen(false);
              //   } else if (res.errors?.[0]?.message) {
              //     setAssignError(res.errors[0].message);
              //   }
              // }}
              onClick={() =>
                handleAssignSubjectToUserBtn(
                  selectedStudentId,
                  selectedSubjectId
                )
              }
            >
              Assign Subject
            </Button>
          </Box>
        </Box>
      </Modal> */}

      {/* <Modal
        open={assignTopicModalOpen}
        onClose={() => setAssignTopicModalOpen(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 400,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Assign Topic
          </Typography>

          <TextField
            select
            fullWidth
            label="Select Student"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            sx={{ mb: 2 }}
          >
            <MenuItem value="">None</MenuItem>
            {studentsList.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.email}
              </MenuItem>
            ))}
          </TextField>

          {assignError && (
            <Typography color="error" variant="body2" mb={2}>
              {assignError}
            </Typography>
          )}

          <Box display="flex" justifyContent="flex-end" gap={2}>
            <Button onClick={() => setAssignTopicModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="contained"
              onClick={() =>
                handleAssignTopicToUserBtn(selectedStudentId, selectedTopicId)
              }
            >
              Assign Topic
            </Button>
          </Box>
        </Box>
      </Modal> */}

      {/* <Modal
        open={assignedStudentsModalOpen}
        onClose={() => setAssignedStudentsModalOpen(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 350,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Assigned Students
          </Typography>
          <div
            style={{ overflow: "auto", minHeight: "30px", maxHeight: "200px" }}
          >
            {assignedStudents.length > 0 ? (
              assignedStudents
                .filter((s) => s.role?.name === "student")
                .map((s) => (
                  <Typography key={s.id} variant="body2">
                    {s.first_name + " " + s.last_name}
                  </Typography>
                ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No assigned students.
              </Typography>
            )}
          </div>

          <Box mt={3} display="flex" justifyContent="flex-end">
            <Button
              variant="outlined"
              onClick={() => setAssignedStudentsModalOpen(false)}
            >
              Close
            </Button>
          </Box>
        </Box>
      </Modal> */}

      {/* <Modal
        open={assignedTopicStudentsModalOpen}
        onClose={() => setAssignedTopicStudentsModalOpen(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 350,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Assigned Topic Students
          </Typography>
          {assignedStudents.length > 0 ? (
            assignedStudents
              .filter((s) => s.role?.name === "student")
              .map((s) => (
                <Typography key={s.id} variant="body2">
                  {s.first_name + " " + s.last_name}
                </Typography>
              ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No assigned students.
            </Typography>
          )}

          <Box mt={3} display="flex" justifyContent="flex-end">
            <Button
              variant="outlined"
              onClick={() => setAssignedTopicStudentsModalOpen(false)}
            >
              Close
            </Button>
          </Box>
        </Box>
      </Modal> */}

      {/* <Modal
        open={assignSubTopicModalOpen}
        onClose={() => setAssignSubTopicModalOpen(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 400,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Assign Subtopic
          </Typography>

          <TextField
            select
            fullWidth
            label="Select Student"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            sx={{ mb: 2 }}
          >
            <MenuItem value="">None</MenuItem>
            {studentsList.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.email}
              </MenuItem>
            ))}
          </TextField>

          {assignError && (
            <Typography color="error" variant="body2" mb={2}>
              {assignError}
            </Typography>
          )}

          <Box display="flex" justifyContent="flex-end" gap={2}>
            <Button onClick={() => setAssignSubTopicModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="contained"
              onClick={() =>
                handleAssignSubTopicToUserBtn(
                  selectedStudentId,
                  selectedSubTopicId
                )
              }
            >
              Assign Subtopic
            </Button>
          </Box>
        </Box>
      </Modal> */}

      {/* <Modal
        open={assignedSubTopicStudentsModalOpen}
        onClose={() => setAssignedSubTopicStudentsModalOpen(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 350,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Assigned Subtopic Students
          </Typography>
          {assignedStudents.length > 0 ? (
            assignedStudents
              .filter((s) => s.role?.name === "student")
              .map((s) => (
                <Typography key={s.id} variant="body2">
                  {s.email}
                </Typography>
              ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No assigned students.
            </Typography>
          )}
          <Box mt={3} display="flex" justifyContent="flex-end">
            <Button
              variant="outlined"
              onClick={() => setAssignedSubTopicStudentsModalOpen(false)}
            >
              Close
            </Button>
          </Box>
        </Box>
      </Modal> */}

      {/* <Modal
        open={assignDeepTopicModalOpen}
        onClose={() => setAssignDeepTopicModalOpen(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 400,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Assign Deep Topic
          </Typography>

          <TextField
            select
            fullWidth
            label="Select Student"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            sx={{ mb: 2 }}
          >
            <MenuItem value="">None</MenuItem>
            {studentsList.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.email}
              </MenuItem>
            ))}
          </TextField>

          {assignError && (
            <Typography color="error" variant="body2" mb={2}>
              {assignError}
            </Typography>
          )}

          <Box display="flex" justifyContent="flex-end" gap={2}>
            <Button onClick={() => setAssignDeepTopicModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="contained"
              onClick={() =>
                handleAssignDeepTopicToUserBtn(
                  selectedStudentId,
                  selectedDeepTopicId
                )
              }
            >
              Assign Deep Topic
            </Button>
          </Box>
        </Box>
      </Modal> */}

      {/* <Modal
        open={assignedDeepTopicStudentsModalOpen}
        onClose={() => setAssignedDeepTopicStudentsModalOpen(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 350,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Assigned Deep Topic Students
          </Typography>
          {assignedStudents.length > 0 ? (
            assignedStudents
              .filter((s) => s.role?.name === "student")
              .map((s) => (
                <Typography key={s.id} variant="body2">
                  {s.email}
                </Typography>
              ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No assigned students.
            </Typography>
          )}
          <Box mt={3} display="flex" justifyContent="flex-end">
            <Button
              variant="outlined"
              onClick={() => setAssignedDeepTopicStudentsModalOpen(false)}
            >
              Close
            </Button>
          </Box>
        </Box>
      </Modal> */}

      {/* <Modal
        open={assignFullSubjectModalOpen}
        onClose={() => setAssignFullSubjectModalOpen(false)}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 400,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
          }}
        >
          <Typography variant="h6" mb={2}>
            Assign Full Subject
          </Typography>

          <TextField
            select
            fullWidth
            label="Select Student"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            sx={{ mb: 2 }}
          >
            <MenuItem value="">None</MenuItem>
            {studentsList.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.email}
              </MenuItem>
            ))}
          </TextField>

          {assignError && (
            <Typography color="error" variant="body2" mb={2}>
              {assignError}
            </Typography>
          )}

          <Box display="flex" justifyContent="flex-end" gap={2}>
            <Button onClick={() => setAssignFullSubjectModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="contained"
              onClick={() =>
                handleAssignFullSubjectToUser(
                  selectedStudentId,
                  selectedFullSubjectId,
                  selectedFullClassId
                )
              }
            >
              Assign Full Subject
            </Button>
          </Box>
        </Box>
      </Modal> */}

      <Snackbar
        open={toastOpen}
        autoHideDuration={3000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setToastOpen(false)}
          severity={toastType}
          sx={{ width: "100%" }}
        >
          {toastMsg}
        </Alert>
      </Snackbar>

      {/* Assign Subject to Batch Dialog */}
      <AssignSubjectToBatchDialog
        open={assignToBatchDialogOpen}
        onClose={handleCloseBatchDialog}
        classId={batchAssignmentData.classId}
        subjectId={batchAssignmentData.subjectId}
        subjectName={batchAssignmentData.subjectName}
        actionType={batchAssignmentData.actionType}
      />
      
      {/* Assign Topic to Batch Dialog */}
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
          subjectsData?.getAllSubjects?.find(
            (s) => String(s.subject_id) === String(openedSubjectId)
          )?.pdf_url
        }
      />
    </Box>
  );
}
