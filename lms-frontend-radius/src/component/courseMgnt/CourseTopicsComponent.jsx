import React, { useEffect, useState, useRef } from "react";
import {
  Button,
  Typography,
  Box,
  IconButton,
  TextField,
  Backdrop,
  CircularProgress,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Alert,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";

import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import DeleteIconSvg from "../../assets/Icons/DeleteIconSvg";
import EditIconSvg from "../../assets/Icons/EditIconSvg";
import {
  AccessTimeOutlined,
  AddCircleOutlineOutlined as AddCircleOutlineOutlinedIcon,
  Done as DoneIcon,
} from "@mui/icons-material";
import CourseContentUploadDialog from "./CourseContentUploadDialog";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import PopupState, {
  bindTrigger,
  bindMenu,
  bindPopover,
} from "material-ui-popup-state";
import { Popover } from "@mui/material";

import { useNavigate, useParams } from "react-router-dom";
import {
  createCourseTopic,
  createSubTopicData,
  deleteSubTopicAPi,
  deleteTopicAPi,
  updateCourseTopicApi,
  updateSubTopicTitleApi,
  createAssignmentData,
  deleteAssignmentApi,
  deleteQuizApi,
  updateAssignmentData,
  updateSubTopicTimeApi,
  createTopicData,
} from "../../service/services/moduleApi";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import ClearIcon from "@mui/icons-material/Clear";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";

const CourseTopicsComponent = ({
  handleSaveTopicData,
  getCourseDataReload,
  storedCourseInfo,
}) => {
  const { id: courseId } = useParams();

  const [openId, setOpenId] = useState("");
  const [editTopicId, setEditTopicId] = useState("");

  const [dummyData, setDummyData] = useState([]);

  const [openDialog, setOpen] = useState(false);
  const [openDeeperTopicDialog, setOpenDeeperTopicDialog] = useState(false);
  // const [assignmentData, setAssignmentData] = useState();

  const [dialogTopicId, setDialogTopicId] = useState("");
  const [screenLoader, setScreenLoader] = useState(false);
  // const [topicTitle,setTopicTitle] = useState("")

  // const [addTopicButton, setAddTopicButton] = useState(false);
  const [editingSubTopicId, setEditingSubTopicId] = useState(null);
  // const [editingTestId, setEditingTestId] = useState(null);
  const [editTestId, setEditTestId] = useState(null);
  const [editAssignmentId, setEditAssginmentId] = useState(null);
  const [subTopicNewId, setSubTopicNewId] = useState(null);

  const [editTimeSubTopicId, setEditTimeSubTopicId] = useState(null);
  const [subTopicTime, setSubTopicTime] = useState(null);

  const [editTimeQuizId, setEditQuizTimeId] = useState(null);

  const [subTopicTitle, setSubTopicTitle] = useState("");
  const [testTitle, setTestTitle] = useState("");
  const [testTopiId, setTestTopiId] = useState("");

  const [openTestEdit, setOpenTestEdit] = useState(false);

  const [editQuizDetails, setEditQuizDetails] = useState({
    title: "",
    description: "",
    subject: "",
    marks: 1,
    time: 0,
    // negative: "0",
  });

  const [createTopicDialogOpen, setCreateTopicDialogOpen] = useState(false);
  const [createTopicDetails, setCreateTopicDetails] = useState({
    title: "",
    description: "",
    // time: 0,
  });

  const [editAssignmentDialogOpen, setEditAssignmentDialogOpen] =
    useState(false);
  const [editAssignmentDetails, setEditAssignmentDetails] = useState({
    title: "",
    marks: "",
  });
  const [editSelectInputType, setEditSelectInputType] = useState(10);
  const [editAssignmentStartDate, setEditAssignmentStartDate] = useState("");
  const [editAssignmentEndDate, setEditAssignmentEndDate] = useState("");
  const [editAssignmentDateError, setEditAssignmentDateError] = useState("");
  const [editAssignmentEndDateError, setEditAssignmentEndDateError] =
    useState("");
  const [openAssignmentFile, setOpenAssignmentFile] = useState(null);
  const [editAssignmentDetailsFile, setEditAssignmentDetailsFile] =
    useState(null);
  const [editAssignmentTopicId, setEditAssignmentTopicId] = useState("");
  const [editAssignmentGetId, setEditAssignmentGetId] = useState("");
  // const [submissionType, setSubmissionType] = useState("");
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "warning",
  });

  const [isDelSubTopicBtnLoading, setIsDelSubTopicBtnloading] = useState(false);

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  const handleEditAssignmentChange = (event) => {
    // const { name, value } = event.target;
    // setAssignmentDetails((prevDetails) => ({
    //   ...prevDetails,
    //   [name]: value,
    // }));
    // console.log(typeof(event.target.value));
    setEditSelectInputType(event.target.value);
  };

  const handleEditAssignmentInputChange = (event) => {
    const { name, value } = event.target;
    setEditAssignmentDetails((prevDetails) => ({
      ...prevDetails,
      [name]: value,
    }));
  };

  const handleEditAssignmentFileChange = (event) => {
    setEditAssignmentDetailsFile(event.target.files[0]);
  };

  const today = new Date().toISOString().split("T")[0];

  const handleEditAssignmentStartDate = (e) => {
    const selectedDate = e.target.value;
    if (selectedDate < today) {
      setEditAssignmentDateError("Please select today or a future date.");
    } else {
      setEditAssignmentDateError("");
    }
    setEditAssignmentStartDate(selectedDate);
  };

  const handleEditAssignmentEndDate = (e) => {
    const selectedDate = e.target.value;
    if (selectedDate < today) {
      setEditAssignmentEndDateError("Please select today or a future date.");
    } else {
      setEditAssignmentEndDateError("");
    }
    setEditAssignmentEndDate(selectedDate);
  };

  const openAddSubTopicDialog = async (topicItem) => {
    setDialogTopicId(topicItem);
    setTestTopiId(topicItem.topic_id);
    setOpen(true);
    // console.log(topicItem);
  };

  const openAddDeeperTopicDialog = async (topicItem) => {
    setDialogTopicId(topicItem);
    setTestTopiId(topicItem.topic_id);
    setOpenDeeperTopicDialog(true);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (storedCourseInfo) {
      setDummyData(storedCourseInfo?.topic);
    }
  }, [storedCourseInfo]);

  const navigate = useNavigate();

  const handleClose = () => {
    setOpen(false);
    setDialogTopicId("");
  };

  const handleDeeperTopicClose = () => {
    setOpenDeeperTopicDialog(false);
    setDialogTopicId("");
  };

  const handleTreeOpenClose = (id) => {
    setOpenId(null);
    setOpenId(id);
  };

  // const handleAddTopic = () => {
  //   setDummyData((prev) => [
  //     ...prev,
  //     {
  //       topic_id: 1,
  //       order: dummyData?.length + 1,
  //       topic_title: `Topic Title ${dummyData?.length + 1}`,
  //       topic_description: "Topic description",
  //       subTopic: [],
  //     },
  //   ]);
  //   handleTreeOpenClose(dummyData?.length + 1);
  // };

  const handleAddTopic = () => {
    setCreateTopicDetails({
      title: "",
      description: "",
    });
    setCreateTopicDialogOpen(true);
  };

  const handleTopicDialogClose = () => {
    setCreateTopicDialogOpen(false);
    setCreateTopicDetails({
      title: "",
      description: "",
    });
  };

  const handelCreateTopicInputChange = (event) => {
    const { name, value } = event.target;

    const processedValue = value.replace(/^\s+/, "");
    setCreateTopicDetails((prevDetails) => ({
      ...prevDetails,
      [name]: processedValue,
    }));
  };

  //   const handelCreateTopicInputChange = (event) => {
  //   const { name, value } = event.target;

  //   // Remove all spaces from the input value
  //   const processedValue = value.replace(/\s/g, '');

  //   setCreateTopicDetails((prevDetails) => ({
  //     ...prevDetails,
  //     [name]: processedValue,
  //   }));
  // };

  const handleCreateTopic = async () => {
    if (createTopicDetails.title === "") {
      setToast({
        open: true,
        message: "Enter the title name",
        severity: "warning",
      });
      return;
    } else {
      setScreenLoader(true);
      let response;
      try {
        const order = dummyData.length > 0 ? dummyData.length + 1 : 1;
        // response = await createTopicData(createTopicDetails, courseId);
        response = await createTopicData(
          { ...createTopicDetails, order },
          courseId
        );
      } catch (error) {
        console.log(error);
      } finally {
        // console.log(response.topic_id);
        if (response.topic_id !== "") {
          setCreateTopicDialogOpen(false);
          await getCourseDataReload();
          setScreenLoader(false);
          return response;
        }
      }
    }
  };

  const handleAddLiveClass = async (payload) => {
    // console.log(payload);
    // if (payload?.topic_id !== 1) {
    //   delete payload.topic_id;
    //   delete payload.topic_description;
    //   delete payload.topic_title;
    //   console.log(payload, "p2");
    // }
    // console.log(payload, "p3");

    let payloadData;
    payloadData = {
      data: payload,
      course_id: courseId,
    };
    // console.log(payloadData);
    let response;
    setScreenLoader(true);
    try {
      response = await createSubTopicData(payloadData);
    } catch (error) {
      throw error;
    } finally {
      await getCourseDataReload();
      setScreenLoader(false);
      return response;
    }
    // console.log(payload, "sub-topic");
  };

  // const handleAddSubTopic = async (topicItem, file, name) => {
  const handleAddSubTopic = async (
    topicItem,
    name,
    file,
    time,
    uploadUrl,
    urlFileType
  ) => {
    // console.log(name, file, uploadUrl, urlFileType, time, "sub");
    // console.log(file === undefined && uploadUrl === undefined);
    let radiusQuiz;
    setScreenLoader(true);
    // console.log("courseDeatails", topicItem, file, file[0], name);`
    let finalData;

    let payloadData;
    if (topicItem.topic_id !== 1) {
      const order =
        topicItem.subTopic?.length > 0 ? topicItem.subTopic.length + 1 : 1;

      payloadData = {
        file: file?.[0] || "",
        topic_id: topicItem.topic_id,
        topic_description: topicItem.topic_description,
        course_id: courseId ?? storedCourseInfo.course_id,
        topic_title: topicItem.topic_title,
        topic_duration: 10,
        subTopic: [
          {
            sub_topic_title: name,
            sub_topic_description: "",
            topic_title: topicItem.topic_title,
            course_id: courseId ?? storedCourseInfo.course_id,
            sub_topic_file_type:
              file?.[0]?.type ||
              urlFileType ||
              ((file === undefined && uploadUrl === undefined)
                ? "radius-quiz"
                : "") || "",
            sub_topic_file: file?.[0]?.name || "",
            sub_topic_url: uploadUrl,
            time: time,
            order: order,
          },
        ],
      };
      // const response = payloadData;
      // console.log(response, "1");

      const response = await createSubTopicData(payloadData);
      finalData = response;
    } else {
      const order =
        topicItem.subTopic?.length > 0 ? topicItem.subTopic.length + 1 : 1;

      payloadData = {
        file: file?.[0] || "",
        topic_description: topicItem.topic_description,
        course_id: courseId ?? storedCourseInfo.course_id,
        topic_title: topicItem.topic_title,
        topic_duration: 10,
        subTopic: [
          {
            sub_topic_title: name,
            sub_topic_description: "",
            // order: topicItem.subTopic?.length + 1,
            order: order,
            topic_title: topicItem.topic_title,
            course_id: courseId ?? storedCourseInfo.course_id,
            sub_topic_file_type:
              file?.[0]?.type ||
              urlFileType ||
              ((file === undefined && uploadUrl === undefined)
                ? "radius-quiz"
                : "" )|| "",
            sub_topic_url: uploadUrl,
            time: time,
          },
        ],
      };
      // const response = payloadData;
      // console.log(response, "2");

      const response = await createSubTopicData(payloadData);
      finalData = response;
    }
    await getCourseDataReload();
    setScreenLoader(false);
    return finalData;
  };

  const handleAddDeeperTopic = async (topicItem, name) => {
    // console.log(topicItem, name, "deeper");
  };

  const handleAddAssignment = async (payloadData) => {
    setScreenLoader(true);
    // console.log(payloadData, "assign");
    let response;
    try {
      response = await createAssignmentData(payloadData);
    } catch (error) {
      throw error;
    }
    await getCourseDataReload();
    setScreenLoader(false);
    return response;
  };

  const handleEditTopicId = (topicItem, topicId) => {
    setEditTopicId(topicId);
  };

  const handleEditTopic = (topicItem, topicId) => {
    // if (
    //   topicItem?.subTopic?.length === 0 &&
    //   (topicItem?.assignment?.length < 1 ||
    //     topicItem?.assignment === undefined) &&
    //   (topicItem?.quiz?.length < 1 || topicItem?.quiz === undefined, "topic")
    // ) {
    //   setToast({
    //     open: true,
    //     message:
    //       "Edit the title name and create one sub topic the title name will save",
    //     severity: "warning",
    //   });
    //   // console.log("error");
    // } else {
    createTask(topicId, topicItem);
    setEditTopicId(topicId);
    // }
  };

  const createTask = async (topicId, topicItem) => {
    setScreenLoader(true);
    let payload;
    if (topicId !== 1) {
      payload = {
        topic_id: topicId,
        topic_description: topicItem.topic_description,
        course_id: courseId ?? storedCourseInfo.course_id,
        topic_title: topicItem.topic_title,
        topic_duration: 10,
      };

      const data = await updateCourseTopicApi(payload);
      setEditTopicId("");
    } else {
      payload = {
        topic_description: topicItem.topic_description,
        course_id: courseId ?? storedCourseInfo.course_id,
        topic_title: topicItem.topic_title,
        topic_duration: 10,
      };
      const data = await createCourseTopic(payload);
    }
    await getCourseDataReload();
    setScreenLoader(false);
  };

  // const deleteTopic = async (topicId) => {
  //   setScreenLoader(true);
  //   let payload = {
  //     topic_id: topicId,
  //   };
  //   const response = await deleteTopicAPi(payload);
  //   await getCourseDataReload();
  //   setScreenLoader(false);
  //   setDummyData((prevDummyData) =>
  //     prevDummyData.filter((item) => item.topic_id !== topicId)
  //   );
  // };

  const deleteTopic = async (topicId) => {
    setScreenLoader(true);
    try {
      await deleteTopicAPi({ topic_id: topicId });

      const updatedData = dummyData
        .filter((item) => item.topic_id !== topicId)
        .map((topic, index) => ({
          ...topic,
          order: index + 1,
          subTopic: topic.subTopic.map((sub, subIndex) => ({
            ...sub,
            order: subIndex + 1,
          })),
        }));

      setDummyData(updatedData);
      await updateCourseTopicApi(
        updatedData.map((topic) => ({
          topic_id: topic.topic_id,
          order: topic.order,
          subTopic: topic.subTopic.map((sub) => ({
            sub_topic_id: sub.sub_topic_id,
            order: sub.order,
          })),
        }))
      );
      await getCourseDataReload();
    } catch (error) {
      console.error("Error deleting topic:", error);
    } finally {
      setScreenLoader(false);
    }
  };

  // const deleteSubTopic = async (topicId, subTopicId) => {
  //   setScreenLoader(true);
  //   let payload = {
  //     sub_topic_id: subTopicId,
  //   };
  //   const response = await deleteSubTopicAPi(payload);
  //   await getCourseDataReload();
  //   setScreenLoader(false);
  //   setDummyData((prev) =>
  //     prev.map((topic) =>
  //       topic.topic_id === topicId
  //         ? {
  //             ...topic,
  //             subTopic: topic.subTopic.filter(
  //               ({ sub_topic_id }) => sub_topic_id !== subTopicId
  //             ),
  //           }
  //         : topic
  //     )
  //   );
  // };

  const deleteSubTopic = async (topicId, subTopicId, popupState) => {
    popupState.close();
    // setIsDelSubTopicBtnloading(true);
    setScreenLoader(true);
    try {
      await deleteSubTopicAPi({ sub_topic_id: subTopicId });

      const updatedData = dummyData.map((topic) => {
        if (topic.topic_id === topicId) {
          const newSubTopics = topic.subTopic
            .filter((sub) => sub.sub_topic_id !== subTopicId)
            .map((sub, index) => ({
              ...sub,
              order: index + 1,
            }));
          return { ...topic, subTopic: newSubTopics };
        }
        return topic;
      });

      setDummyData(updatedData);
      const payload = updatedData.map((topic, index) => ({
        topic_id: topic.topic_id,
        order: index + 1,
        subTopic: topic.subTopic.map((sub) => ({
          sub_topic_id: sub.sub_topic_id,
          order: sub.order,
        })),
      }));

      await updateCourseTopicApi(payload);
      await getCourseDataReload();
    } catch (error) {
      console.error("Error deleting sub-topic:", error);
    } finally {
      // setIsDelSubTopicBtnloading(false);
      setScreenLoader(false);
    }
  };

  // setTimeout(() => {
  //   setIsDelSubTopicBtnloading(false);
  // }, 5000);

  const handleTopicTitleChange = (topicId, newTitle) => {
    setDummyData((prev) =>
      prev.map((topic) =>
        topic.topic_id === topicId ? { ...topic, topic_title: newTitle } : topic
      )
    );
  };

  const enableEditMode = (subTopicItem, PopupState) => {
    setEditingSubTopicId(subTopicItem.sub_topic_id);
    setSubTopicTitle(subTopicItem.sub_topic_title);
    PopupState.close();
    // console.log(subTopicItem.event.target.value, "edit name");
  };

  const enableEditTimeMode = (subTopicItem, PopupState) => {
    setEditTimeSubTopicId(subTopicItem.sub_topic_id);
    setSubTopicTime(subTopicItem.time);
    PopupState.close();
    // console.log(subTopicItem.event.target.value, "edit time");
  };

  const enableTestEditMode = (quizItem, PopupState) => {
    setEditTestId(quizItem.quiz_id);
    setTestTitle(quizItem.quiz_title);
    // console.log(quizItem.quiz_id, quizItem.quiz_title, "test");
    PopupState.close();
  };

  const handleOpenTestEditSettings = (quizItem, topicId, PopupState) => {
    // console.log(topicId, quizItem, "quizitem");
    setOpenTestEdit(true);
    // console.log(quizItem.question.length);
    setEditQuizDetails({
      title: quizItem.quiz_title,
      description: quizItem?.quiz_description,
      marks: quizItem?.quiz_weightage / quizItem?.question?.length,
      time: quizItem?.time,
    });
    PopupState.close();
    //
  };

  const handleEditQuizInputChange = (event) => {
    // const { name, value } = event.target;
    // setEditQuizDetails((prevDetails) => ({
    //   ...prevDetails,
    //   [name]: value,
    // }));

    const { name, value } = event.target;

    const processedValue = value.replace(/^\s+/, "");

    setEditQuizDetails((prevDetails) => ({
      ...prevDetails,
      [name]:
        name === "marks"
          ? Math.max(1, parseInt(processedValue) || 1)
          : name === "time"
            ? Math.max(0, parseInt(processedValue) || 0)
            : processedValue,
    }));
  };

  const handleCloseTestEdit = () => {
    setOpenTestEdit(false);
  };

  const handleEditAssignmentDialogClose = () => {
    // setTestTopicId("");
    setEditAssignmentDialogOpen(false);
  };

  const handleUpdateAssignment = async () => {
    setScreenLoader(true);
    setEditAssignmentDialogOpen(false);
    let submissionType;
    if (editSelectInputType === 10) {
      submissionType = "pdf";
    } else if (editSelectInputType === 20) {
      submissionType = "input";
    } else if (editSelectInputType === 30) {
      submissionType = "both";
    }
    let payloadData;
    let response;
    try {
      payloadData = {
        assignment_id: editAssignmentGetId,
        assignment_title: editAssignmentDetails.title,
        assignment_file: editAssignmentDetailsFile,
        start_date: editAssignmentStartDate,
        end_date: editAssignmentEndDate,
        assignment_weightage: editAssignmentDetails.marks,
        submission_type: submissionType,
        topic_id: editAssignmentTopicId,
        is_published: true,
      };
      response = await updateAssignmentData(payloadData);
    } catch (error) {
      throw error;
    } finally {
      await getCourseDataReload();
      setScreenLoader(false);
    }
  };

  const handleSaveEditTest = () => {
    // console.log("save");
    // console.log(editQuizDetails);
  };

  // const handleTestEditContent = (quizItem, topicId) => {
  //   // console.log(quizItem, topicId, "quiz edit");
  //   // navigate(``)
  //   // console.log(courseId, "id");
  //   navigate(`/edit/quizContainer/${courseId}/${quizItem.quiz_id}`, {
  //     state: {
  //       quizTitle: quizItem.quiz_title,
  //     },
  //   });
  // };

  const handleTestEditContent = (quizItem, topicId) => {
    navigate(`/edit/quizContainer/${courseId}/${quizItem.quiz_id}`, {
      state: {
        quizTitle: quizItem.quiz_title,
        topicId: topicId,
        subTopicData: {
          description: quizItem.quiz_description,
          marks: quizItem.quiz_weightage / quizItem.question.length,
          time: quizItem.time,
        },
        subTopicTitle: quizItem.quiz_title,
        // Add any other necessary data from the quiz
      },
    });
  };

  const handleDeleteTest = async (quizId, PopupState) => {
    // console.log(quizId, "qid");
    setScreenLoader(true);
    try {
      await deleteQuizApi(quizId);
    } catch (error) {
      throw error;
    }
    await getCourseDataReload();
    setScreenLoader(false);
    PopupState.close();
  };

  const handleAssignmentRoute = (topicItem, assignmentItem) => {
    const assignmentId = assignmentItem.assignment_id;
    const topicId = topicItem.topic_id;
    // console.log(courseId, "click");
    navigate(
      `/course/${courseId}/topic/${topicId}/assignment-management/${assignmentId}`
    );
  };

  const handleEditAssignmentSettings = (assignmentItem, PopupState) => {
    // console.log(assignmentItem, "assignItem");
    setEditAssignmentGetId(assignmentItem.assignment_id);
    setEditAssignmentDetails({
      title: assignmentItem?.assignment_title,
      marks: assignmentItem?.assignment_weightage,
    });
    // console.log(assignmentItem.submission_type);
    if (assignmentItem.submission_type === "pdf") {
      // console.log(assignmentItem);
      setEditSelectInputType(10);
    } else if (assignmentItem.submission_type === "input") {
      // console.log(assignmentItem);
      setEditSelectInputType(20);
    } else if (assignmentItem.submission_type === "both") {
      // console.log(assignmentItem);
      setEditSelectInputType(30);
    }
    // console.log(new Date(assignmentItem?.start_date).toISOString().split("T")[0]);
    setEditAssignmentStartDate(
      new Date(assignmentItem?.start_date).toISOString().split("T")[0]
    );
    setEditAssignmentEndDate(
      new Date(assignmentItem?.end_date).toISOString().split("T")[0]
    );
    setOpenAssignmentFile(assignmentItem.assignment_file);
    setEditAssignmentTopicId(assignmentItem.topic_id);
    PopupState.close();
    setEditAssignmentDialogOpen(true);
  };

  const handleDeleteAssignment = async (assignmentId, PopupState) => {
    // console.log(assignmentId, "assignId");
    setScreenLoader(true);
    try {
      await deleteAssignmentApi(assignmentId);
    } catch (error) {
      throw error;
    }
    PopupState.close();
    await getCourseDataReload();
    setScreenLoader(false);
  };

  // const handleAssignmentDialogClose = () => {
  //   setAssignmentData(null);
  //   setAssignmentState(false);
  //   setAssignmentDialogOpen(false);
  // };

  const handleEditSubTopicTitle = async (topicId, subTopicId, newTitle) => {
    if (!newTitle.trim()) {
      console.error("Sub-topic title cannot be empty");
      return;
    }

    const payload = {
      sub_topic_id: subTopicId,
      sub_topic_title: newTitle,
    };
    let response;

    try {
      setScreenLoader(true);
      // console.log(payload, "edit tile");
      response = await updateSubTopicTitleApi(payload);

      setDummyData((prev) =>
        prev.map((topic) =>
          topic.topic_id === topicId
            ? {
                ...topic,
                subTopic: topic.subTopic.map((subTopic) =>
                  subTopic.sub_topic_id === subTopicId
                    ? { ...subTopic, sub_topic_title: newTitle }
                    : subTopic
                ),
              }
            : topic
        )
      );

      setEditingSubTopicId(null); // Exit edit mode
      setSubTopicTitle(""); // Clear input field
      await getCourseDataReload();
    } catch (error) {
      console.error("Error updating sub-topic:", error);
    } finally {
      setScreenLoader(false);
      return response;
    }
  };

  const handleEditSubTopicTime = async (topicId, subTopicId, newTime) => {
    if (!newTime.trim()) {
      console.error("Sub-topic time cannot be empty");
      return;
    }

    const payload = {
      sub_topic_id: subTopicId,
      time: newTime,
    };
    let response;

    // console.log(payload);

    try {
      setScreenLoader(true);
      // console.log(payload, "edit tile");
      response = await updateSubTopicTimeApi(payload);

      setDummyData((prev) =>
        prev.map((topic) =>
          topic.topic_id === topicId
            ? {
                ...topic,
                subTopic: topic.subTopic.map((subTopic) =>
                  subTopic.sub_topic_id === subTopicId
                    ? { ...subTopic, sub_topic_title: newTime }
                    : subTopic
                ),
              }
            : topic
        )
      );

      setEditTimeSubTopicId(null); // Exit edit mode
      setSubTopicTime(""); // Clear input field
      await getCourseDataReload();
    } catch (error) {
      console.error("Error updating sub-topic:", error);
    } finally {
      setScreenLoader(false);
      return response;
    }
  };

  const handleEditTestTitle = async (topicId, quizId, newTitle) => {
    if (!newTitle.trim()) {
      console.error("Sub-topic title cannot be empty");
      return;
    }

    const payload = {
      topic_id: topicId,
      quiz_id: quizId,
      quiz_title: newTitle,
    };
    // console.log(topicId, quizId, newTitle, "test");

    let response;

    try {
      // console.log(payload, "test p");
      // setScreenLoader(true);
      // console.log(payload, "edit tile");
      // response = await updateSubTopicTitleApi(payload);
      // setDummyData((prev) =>
      //   prev.map((topic) =>
      //     topic.topic_id === topicId
      //       ? {
      //           ...topic,
      //           subTopic: topic.subTopic.map((subTopic) =>
      //             subTopic.sub_topic_id === subTopicId
      //               ? { ...subTopic, sub_topic_title: newTitle }
      //               : subTopic
      //           ),
      //         }
      //       : topic
      //   )
      // );
      // setEditingSubTopicId(null); // Exit edit mode
      // setSubTopicTitle(""); // Clear input field
      // await getCourseDataReload();
    } catch (error) {
      console.error("Error updating sub-topic:", error);
    } finally {
      setScreenLoader(false);
      return response;
    }
  };

  const getSavedFileData = (data) => {};

  const draggingItem = useRef();
  const dragOverItem = useRef();

  const handleDragStart = (e, position) => {
    e.stopPropagation();
    draggingItem.current = position;
  };

  const handleDragEnter = (e, position) => {
    e.stopPropagation();
    dragOverItem.current = position;
  };

  const handleDragEnd = (e, listData, topicId) => {
    e.stopPropagation();

    const listCopy = [...listData];
    const draggingItemContent = listCopy[draggingItem.current];
    listCopy.splice(draggingItem.current, 1);
    listCopy.splice(dragOverItem.current, 0, draggingItemContent);

    draggingItem.current = null;
    dragOverItem.current = null;
    if (topicId) {
      setDummyData((prev) =>
        prev.map((topic) => {
          if (topic.topic_id === topicId) {
            return {
              ...topic,
              subTopic: [...listCopy],
            };
          }
          return topic;
        })
      );
    } else {
      setDummyData(listCopy);
    }
  };

  // const handleDragEnd = (e, listData, topicId, type) => {
  //   e.stopPropagation();

  //   if (!listData || listData.length === 0) {
  //     console.error("Error: listData is undefined or empty", type);
  //     return;
  //   }

  //   const listCopy = [...listData];
  //   const draggingItemContent = listCopy[draggingItem.current];

  //   listCopy.splice(draggingItem.current, 1);
  //   listCopy.splice(dragOverItem.current, 0, draggingItemContent);

  //   listCopy.forEach((item, index) => {
  //     if (item) item.order = index + 1;
  //   });

  //   draggingItem.current = null;
  //   dragOverItem.current = null;

  //   if (topicId) {
  //     setDummyData((prev) =>
  //       prev.map((topic) => {
  //         if (topic.topic_id === topicId) {
  //           return {
  //             ...topic,
  //             [type]: [...listCopy],
  //           };
  //         }
  //         return topic;
  //       })
  //     );
  //   } else {
  //     setDummyData(listCopy);
  //   }
  // };

  useEffect(() => {
    handleSaveTopicData("topic", dummyData);
  }, [dummyData]);
  // console.log(dummyData, "subtopicChange");
  // console.log(dialogTopicId, 'dialog');

  const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    "& .MuiDialogContent-root": {
      padding: theme.spacing(2),
    },
    "& .MuiDialogActions-root": {
      padding: theme.spacing(1),
    },
  }));

  return (
    <>
      {screenLoader ? (
        <Backdrop
          sx={(theme) => ({
            color: "#f7f7f7",
            zIndex: theme.zIndex.drawer + 1,
          })}
          open={screenLoader}
        >
          <CircularProgress color="primary" />
        </Backdrop>
      ) : (
        <Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {dummyData?.length > 0 &&
              dummyData?.map((topicItem, index) => (
                <Box
                  sx={{
                    padding: "15px",
                    borderRadius: "20px",
                    border: "1px solid grey",
                    cursor: "grab",
                  }}
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragEnter={(e) => handleDragEnter(e, index)}
                  onDragEnd={(e) => handleDragEnd(e, dummyData, null)}
                  key={topicItem?.topic_id}
                  draggable
                >
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns:
                        editTopicId === topicItem?.topic_id
                          ? "10fr 1fr"
                          : "10fr 0.2fr",
                      alignItems: "center",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "center",
                      }}
                    >
                      {openId === topicItem?.topic_id ? (
                        <KeyboardArrowDownIcon
                          sx={{ cursor: "pointer" }}
                          onClick={() => handleTreeOpenClose("")}
                        />
                      ) : (
                        <KeyboardArrowUpIcon
                          sx={{ cursor: "pointer" }}
                          onClick={() =>
                            handleTreeOpenClose(topicItem.topic_id)
                          }
                        />
                      )}
                      <DragIndicatorIcon sx={{ cursor: "grabbing" }} />

                      {editTopicId === topicItem?.topic_id ? (
                        <Box
                          sx={{
                            display: "flex",
                            gap: "10px",
                            width: "100%",
                          }}
                        >
                          <TextField
                            variant="outlined"
                            fullWidth
                            placeholder="Title"
                            label="Title"
                            value={
                              topicItem?.topic_title
                                ? topicItem.topic_title
                                : ""
                            }
                            // onChange={(event) =>
                            //   handleTopicTitleChange(
                            //     topicItem.topic_id,
                            //     event.target.value
                            //   )
                            // }
                            onChange={(event) => {
                              const value = event.target.value.replace(
                                /^\s+/,
                                ""
                              );
                              handleTopicTitleChange(topicItem.topic_id, value);
                            }}
                          />
                          {/* <TextField
                      variant="outlined"
                      fullWidth
                      placeholder="Add description"
                      multiline
                      rows={3}
                      value={topicItem.topic_description}
                      onChange={(event) =>
                        handleInputText(topicItem.topic_id, event.target.value)
                      }
                    /> */}
                          {/* <CloseIcon
                      sx={{
                        cursor: "pointer",
                        marginLeft: "10px",
                      }}
                      onClick={() => handleEditElmt("")}
                    /> */}
                        </Box>
                      ) : (
                        <Typography
                          variant="h6"
                          sx={{ display: "flex", alignItems: "center" }}
                        >
                          {topicItem?.topic_title}{" "}
                          <IconButton
                            edge="end"
                            aria-label="edit"
                            sx={{ marginLeft: "5px" }}
                            size="small"
                            onClick={() =>
                              handleEditTopicId(topicItem, topicItem.topic_id)
                            }
                          >
                            <EditIconSvg
                              sx={{
                                fontSize: "18px",
                                "& path": {
                                  fill: "#d71920 !important",
                                },
                              }}
                            />
                          </IconButton>
                        </Typography>
                      )}
                    </Box>
                    <Box>
                      {editTopicId === topicItem?.topic_id && (
                        <>
                          <IconButton
                            edge="end"
                            aria-label="done"
                            onClick={() =>
                              handleEditTopic(topicItem, editTopicId)
                            }
                          >
                            <DoneIcon color="primary" />
                          </IconButton>
                          <IconButton
                            edge="end"
                            aria-label="close"
                            sx={{ marginX: "1px" }}
                            onClick={() => setEditTopicId("")}
                          >
                            <ClearIcon color="primary" />
                          </IconButton>
                        </>
                      )}
                      <IconButton
                        edge="end"
                        aria-label="delete"
                        size="small"
                        onClick={() => deleteTopic(topicItem.topic_id)}
                      >
                        <DeleteIconSvg sx={{ fontSize: "18px" }} />
                      </IconButton>
                    </Box>
                  </Box>
                  {openId === topicItem?.topic_id && (
                    <Box sx={{ padding: "20px" }}>
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "10px",
                        }}
                      >
                        {topicItem?.subTopic?.length > 0 &&
                          // topicItem?.subTopic.map((subTopicItem, index) => (
                          topicItem?.subTopic.map((subTopicItem, j) => (
                            <Box
                              sx={{
                                padding: "8px",
                                background: "#ebebeb",
                                // height:"70px",
                                borderRadius: "10px",
                                cursor: "grab",
                              }}
                              key={subTopicItem.sub_topic_id}
                              onDragStart={(e) => handleDragStart(e, j)}
                              onDragEnter={(e) => handleDragEnter(e, j)}
                              // onDragStart={(e) => handleDragStart(e, index)}
                              // onDragEnter={(e) => handleDragEnter(e, index)}
                              onDragEnd={(e) =>
                                handleDragEnd(
                                  e,
                                  topicItem.subTopic,
                                  topicItem.topic_id
                                  // "subTopic"
                                )
                              }
                              draggable
                            >
                              <Box
                                sx={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    editTopicId === topicItem?.topic_id
                                      ? "0.4fr 10fr 3fr 0.4fr"
                                      : "0.4fr 10fr 1.2fr 0.4fr",
                                  alignItems: "center",
                                }}
                              >
                                <DragIndicatorIcon
                                  sx={{ cursor: "grabbing" }}
                                />
                                {editingSubTopicId ===
                                subTopicItem.sub_topic_id ? (
                                  <Box
                                    display="flex"
                                    sx={
                                      {
                                        // backgroundColor: "lightgreen",
                                      }
                                    }
                                    alignItems="center"
                                    gap="10px"
                                  >
                                    <TextField
                                      variant="outlined"
                                      fullWidth
                                      placeholder="Title"
                                      label="Title"
                                      value={subTopicTitle}
                                      onChange={(e) =>
                                        setSubTopicTitle(e.target.value)
                                      }
                                    />

                                    {/* <TextField
                                      variant="outlined"
                                      fullWidth
                                      placeholder="Title"
                                      label="Title"
                                      value={subTopicTitle} 
                                      onChange={(e) =>
                                        handleSubtopicTitleChange(e)
                                      }
                                    /> */}

                                    <IconButton
                                      onClick={() =>
                                        handleEditSubTopicTitle(
                                          topicItem.topic_id,
                                          subTopicItem.sub_topic_id,
                                          subTopicTitle
                                        )
                                      }
                                    >
                                      <DoneIcon color="primary" />
                                    </IconButton>
                                    <IconButton
                                      edge="end"
                                      aria-label="close"
                                      sx={{ marginX: "1px" }}
                                      onClick={() => setEditingSubTopicId(null)}
                                    >
                                      <ClearIcon color="primary" />
                                    </IconButton>
                                  </Box>
                                ) : (
                                  <Typography>
                                    {subTopicItem.sub_topic_title}
                                  </Typography>
                                )}
                                {editTimeSubTopicId ===
                                subTopicItem.sub_topic_id ? (
                                  <Box
                                    display="flex"
                                    sx={
                                      {
                                        // backgroundColor: "gray",
                                      }
                                    }
                                    alignItems="center"
                                    gap="10px"
                                  >
                                    <TextField
                                      variant="outlined"
                                      fullWidth
                                      type="number"
                                      sx={{ minWidth: "60px" }}
                                      placeholder="Time"
                                      label="Time"
                                      value={subTopicTime}
                                      onChange={(e) =>
                                        setSubTopicTime(e.target.value)
                                      }
                                    />
                                    <IconButton
                                      onClick={() =>
                                        handleEditSubTopicTime(
                                          topicItem.topic_id,
                                          subTopicItem.sub_topic_id,
                                          subTopicTime
                                        )
                                      }
                                    >
                                      <DoneIcon color="primary" />
                                    </IconButton>
                                    <IconButton
                                      edge="end"
                                      aria-label="close"
                                      sx={{ marginX: "1px" }}
                                      onClick={() =>
                                        setEditTimeSubTopicId(null)
                                      }
                                    >
                                      <ClearIcon color="primary" />
                                    </IconButton>
                                  </Box>
                                ) : (
                                  <Box display="flex" alignItems="center">
                                    <Typography sx={{ marginRight: "10px" }}>
                                      {subTopicItem.time}
                                    </Typography>
                                    <AccessTimeOutlined
                                      color="primary"
                                      fontSize="small"
                                    />
                                  </Box>
                                )}
                                {/* {subTopicItem?.time ? (
                                  <Box display="flex" alignItems="center">
                                    <AccessTimeOutlined
                                      color="primary"
                                      fontSize="small"
                                    />
                                    <Typography
                                      variant="body2"
                                      sx={{ marginLeft: "5px" }}
                                    >
                                      {subTopicItem?.time} m
                                    </Typography>
                                  </Box>
                                ) : (
                                  ""
                                )} */}
                                <Box
                                  sx={{
                                    display: "flex",
                                    gap: "20px",
                                    justifyContent: "center",
                                    alignItems: "center",
                                  }}
                                >
                                  <PopupState
                                    variant="popover"
                                    popupId="rightCenterPopup"
                                  >
                                    {(PopupState) => (
                                      <>
                                        <IconButton
                                          {...bindTrigger(PopupState)}
                                        >
                                          <MoreVertIcon color="primary" />
                                        </IconButton>
                                        <Popover
                                          {...bindPopover(PopupState)}
                                          anchorOrigin={{
                                            vertical: "center",
                                            horizontal: "right",
                                          }}
                                          transformOrigin={{
                                            vertical: "center",
                                            horizontal: "left",
                                          }}
                                          sx={{
                                            // width: 200,
                                            padding: "10px",
                                            boxShadow: 2,
                                          }}
                                        >
                                          <div>
                                            <Box
                                              display="flex"
                                              flexDirection="column"
                                              alignItems="flex-start"
                                              padding="4px"
                                            >
                                              <Button
                                                sx={{ width: "160px" }}
                                                onClick={() =>
                                                  enableEditMode(
                                                    subTopicItem,
                                                    PopupState
                                                  )
                                                }
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                  width="140px"
                                                >
                                                  <EditIconSvg
                                                    titleAccess="Edit"
                                                    sx={{
                                                      "& path": {
                                                        fill: "#D71920 !important",
                                                      },
                                                      marginRight: "8px",
                                                      fontSize: "18px",
                                                    }}
                                                  />
                                                  <Typography textTransform="none">
                                                    Edit Name
                                                  </Typography>
                                                </Box>
                                              </Button>

                                              <Divider></Divider>

                                              <Button
                                                sx={{ width: "160px" }}
                                                onClick={() =>
                                                  enableEditTimeMode(
                                                    subTopicItem,
                                                    PopupState
                                                  )
                                                }
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                  width="140px"
                                                >
                                                  <EditIconSvg
                                                    titleAccess="Edit"
                                                    sx={{
                                                      "& path": {
                                                        fill: "#d71920 !important",
                                                      },
                                                      marginRight: "8px",
                                                      fontSize: "18px",
                                                    }}
                                                  />
                                                  <Typography textTransform="none">
                                                    Edit Time
                                                  </Typography>
                                                </Box>
                                              </Button>

                                              <Divider></Divider>
                                              <Button
                                                onClick={() =>
                                                  handleOpenReset()
                                                }
                                                sx={{ cursor: "pointer" }}
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                >
                                                  <LockResetOutlinedIcon
                                                    color="primary"
                                                    titleAccess="Delete"
                                                    sx={{
                                                      "& path": {
                                                        fill: "#D71920 !important",
                                                      },
                                                      marginRight: "6px",
                                                      fontSize: "20px",
                                                    }}
                                                  />
                                                  <Typography textTransform="none">
                                                    Edit Content
                                                  </Typography>
                                                </Box>
                                              </Button>
                                              <Divider></Divider>
                                              <Button
                                                sx={{
                                                  cursor: "pointer",
                                                  width: "160px",
                                                }}
                                                disabled={
                                                  isDelSubTopicBtnLoading
                                                }
                                              >
                                                {isDelSubTopicBtnLoading ? (
                                                  <CircularProgress size="24px" />
                                                ) : (
                                                  <Box
                                                    display="flex"
                                                    justifyContent="flex-start"
                                                    alignItems="center"
                                                    width="140px"
                                                  >
                                                    <DeleteIconSvg
                                                      sx={{
                                                        fontSize: "18px",
                                                        marginRight: "5px",
                                                      }}
                                                    />
                                                    <Typography
                                                      textTransform="none"
                                                      // onClick={() =>
                                                      //   console.log("click")
                                                      // }
                                                      onClick={() =>
                                                        deleteSubTopic(
                                                          topicItem.topic_id,
                                                          subTopicItem.sub_topic_id,
                                                          PopupState
                                                        )
                                                      }
                                                    >
                                                      Delete
                                                    </Typography>
                                                  </Box>
                                                )}
                                              </Button>
                                            </Box>
                                          </div>
                                        </Popover>
                                      </>
                                    )}
                                  </PopupState>
                                </Box>
                              </Box>
                            </Box>
                          ))}
                        {topicItem?.quiz?.length > 0 &&
                          // topicItem?.quiz.map((quizItem, index) => (
                          topicItem?.quiz.map((quizItem) => (
                            <Box
                              sx={{
                                padding: "8px",
                                background: "#ebebeb",
                                borderRadius: "10px",
                                // cursor: "grab",
                              }}
                              key={quizItem.quiz_id}
                              // draggable
                              // onDragStart={(e) => handleDragStart(e, index)}
                              // onDragEnter={(e) => handleDragEnter(e, index)}
                              // onDragEnd={(e) =>
                              //   handleDragEnd(
                              //     e,
                              //     topicItem.quiz,
                              //     topicItem.topic_id,
                              //     "quiz"
                              //   )
                              // }
                            >
                              <Box
                                sx={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    editTestId === topicItem?.topic_id
                                      ? "10fr 3fr 0.4fr"
                                      : "10fr 1.2fr 0.4fr",
                                  alignItems: "center",
                                  // display: "flex",
                                  // justifyContent: "space-between",
                                }}
                              >
                                {/* <DragIndicatorIcon
                                  sx={{ cursor: "grabbing" }}
                                /> */}
                                {/* <Box
                                sx={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    editTestId === topicItem?.topic_id
                                      ? "0.4fr 10fr 0.4fr"
                                      : "0.4fr 10fr 0.4fr",
                                  alignItems: "center",
                                  // display: "flex",
                                  // justifyContent: "space-between",
                                }}
                              >
                                <DragIndicatorIcon
                                  sx={{ cursor: "grabbing" }}
                                /> */}
                                {editTestId === quizItem.quiz_id ? (
                                  <Box
                                    display="flex"
                                    alignItems="center"
                                    // sx={{ backgroundColor: "lightgreen" }}
                                    gap="10px"
                                  >
                                    <TextField
                                      variant="outlined"
                                      fullWidth
                                      placeholder="Title"
                                      label="Title"
                                      value={testTitle}
                                      onChange={(e) =>
                                        setTestTitle(e.target.value)
                                      }
                                    />

                                    {/* <TextField
                                      variant="outlined"
                                      fullWidth
                                      placeholder="Title"
                                      label="Title"
                                      value={subTopicTitle} 
                                      onChange={(e) =>
                                        handleSubtopicTitleChange(e)
                                      }
                                    /> */}

                                    <IconButton
                                      onClick={() =>
                                        handleEditTestTitle(
                                          topicItem.topic_id,
                                          quizItem.quiz_id,
                                          testTitle
                                        )
                                      }
                                    >
                                      <DoneIcon color="primary" />
                                    </IconButton>
                                    <IconButton
                                      edge="end"
                                      aria-label="close"
                                      sx={{ marginX: "1px" }}
                                      // onClick={() => setEditingSubTopicId(null)}
                                    >
                                      <ClearIcon color="primary" />
                                    </IconButton>
                                  </Box>
                                ) : (
                                  <Typography>{quizItem.quiz_title}</Typography>
                                  // <Box sx={{ backgroundColor: "lightgreen" }}>
                                  // </Box>
                                )}
                                {editTimeQuizId === quizItem.quiz_id ? (
                                  <Box
                                    display="flex"
                                    sx={
                                      {
                                        // backgroundColor: "gray",
                                      }
                                    }
                                    alignItems="center"
                                    gap="10px"
                                  >
                                    <TextField
                                      variant="outlined"
                                      fullWidth
                                      type="number"
                                      sx={{ minWidth: "60px" }}
                                      placeholder="Time"
                                      label="Time"
                                      // value={subTopicTime}
                                      // onChange={(e) =>
                                      //   setSubTopicTime(e.target.value)
                                      // }
                                    />
                                    {/* <IconButton
                                      onClick={() =>
                                        handleEditSubTopicTime(
                                          topicItem.topic_id,
                                          subTopicItem.sub_topic_id,
                                          subTopicTime
                                        )
                                      }
                                    >
                                      <DoneIcon color="primary" />
                                    </IconButton>
                                    <IconButton
                                      edge="end"
                                      aria-label="close"
                                      sx={{ marginX: "1px" }}
                                      onClick={() =>
                                        setEditTimeSubTopicId(null)
                                      }
                                    >
                                      <ClearIcon color="primary" />
                                    </IconButton> */}
                                  </Box>
                                ) : (
                                  <Box display="flex" alignItems="center">
                                    <Typography sx={{ marginRight: "10px" }}>
                                      {quizItem.time}
                                    </Typography>
                                    <AccessTimeOutlined
                                      color="primary"
                                      fontSize="small"
                                    />
                                  </Box>
                                )}
                                {/* <Box display="flex" alignItems="center">
                                  <Typography sx={{ marginRight: "10px" }}>
                                    {quizItem.time}
                                  </Typography>
                                  <AccessTimeOutlined
                                    color="primary"
                                    fontSize="small"
                                  />
                                </Box> */}
                                {/* <Box
                                  display="flex"
                                  alignItems="center"
                                  sx={{ backgroundColor: "lightgray" }}
                                >
                                  <Typography>{quizItem?.time}</Typography>
                                  <AccessTimeOutlined
                                    color="primary"
                                    fontSize="small"
                                  />
                                </Box> */}
                                <Box
                                  sx={{
                                    display: "flex",
                                    gap: "20px",
                                    justifyContent: "center",
                                    alignItems: "center",
                                  }}
                                >
                                  <PopupState
                                    variant="popover"
                                    popupId="rightCenterPopup"
                                  >
                                    {(PopupState) => (
                                      <>
                                        <IconButton
                                          {...bindTrigger(PopupState)}
                                        >
                                          <MoreVertIcon color="primary" />
                                        </IconButton>
                                        <Popover
                                          {...bindPopover(PopupState)}
                                          anchorOrigin={{
                                            vertical: "center",
                                            horizontal: "right",
                                          }}
                                          transformOrigin={{
                                            vertical: "center",
                                            horizontal: "left",
                                          }}
                                          sx={{
                                            // width: 200,
                                            padding: "10px",
                                            boxShadow: 2,
                                          }}
                                        >
                                          <div>
                                            <Box
                                              display="flex"
                                              flexDirection="column"
                                              alignItems="flex-start"
                                              padding="4px"
                                            >
                                              {/* <Button
                                                sx={{ width: "160px" }}
                                                onClick={() =>
                                                  enableTestEditMode(quizItem,PopupState)
                                                }
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                  width="140px"
                                                >
                                                  <EditIconSvg
                                                    titleAccess="Edit"
                                                    sx={{
                                                      "& path": {
                                                        fill: "#D71920 !important",
                                                      },
                                                      marginRight: "8px",
                                                      fontSize: "18px",
                                                    }}
                                                  />
                                                  <Typography textTransform="none">
                                                    Edit Name
                                                  </Typography>
                                                </Box>
                                              </Button> */}

                                              <Divider></Divider>
                                              <Button
                                                disabled
                                                onClick={() =>
                                                  handleOpenTestEditSettings(
                                                    quizItem,
                                                    topicItem.topic_id,
                                                    PopupState
                                                  )
                                                }
                                                sx={{ cursor: "pointer" }}
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                  width="140px"
                                                >
                                                  <SettingsOutlinedIcon
                                                    color="primary"
                                                    titleAccess="Delete"
                                                    sx={{
                                                      "& path": {
                                                        fill: "#D71920 !important",
                                                      },
                                                      marginRight: "6px",
                                                      fontSize: "20px",
                                                    }}
                                                  />
                                                  <Typography textTransform="none">
                                                    Edit Settings
                                                  </Typography>
                                                </Box>
                                              </Button>
                                              <Divider></Divider>
                                              <Button
                                                disabled
                                                onClick={() =>
                                                  handleTestEditContent(
                                                    quizItem,
                                                    topicItem.topic_id
                                                  )
                                                }
                                                sx={{ cursor: "pointer" }}
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                  width="140px"
                                                >
                                                  <LockResetOutlinedIcon
                                                    color="primary"
                                                    titleAccess="Delete"
                                                    sx={{
                                                      "& path": {
                                                        fill: "#D71920 !important",
                                                      },
                                                      marginRight: "6px",
                                                      fontSize: "20px",
                                                    }}
                                                  />
                                                  <Typography textTransform="none">
                                                    Edit Content
                                                  </Typography>
                                                </Box>
                                              </Button>
                                              <Divider></Divider>
                                              <Button
                                                sx={{
                                                  cursor: "pointer",
                                                  width: "160px",
                                                }}
                                                onClick={() =>
                                                  handleDeleteTest(
                                                    quizItem.quiz_id,
                                                    PopupState
                                                  )
                                                }
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                  width="140px"
                                                >
                                                  <DeleteIconSvg
                                                    sx={{
                                                      fontSize: "18px",
                                                      marginRight: "5px",
                                                    }}
                                                  />
                                                  <Typography
                                                    textTransform="none"
                                                    // check the api
                                                    // onClick={() =>
                                                    //   deleteSubTopic(
                                                    //     topicItem.topic_id,
                                                    //     quizItem.quiz_id
                                                    //   )
                                                    // }
                                                  >
                                                    Delete
                                                  </Typography>
                                                </Box>
                                              </Button>
                                            </Box>
                                          </div>
                                        </Popover>
                                      </>
                                    )}
                                  </PopupState>
                                </Box>
                              </Box>
                            </Box>
                          ))}
                        {topicItem?.assignment?.length > 0 &&
                          // topicItem?.assignment.map((assignmentItem, index) => (
                          topicItem?.assignment.map((assignmentItem) => (
                            <Box
                              sx={{
                                padding: "8px",
                                background: "#ebebeb",
                                borderRadius: "10px",
                                // cursor: "grab",
                              }}
                              key={assignmentItem.assignment_id}
                              // draggable
                              // onDragStart={(e) => handleDragStart(e, index)}
                              // onDragEnter={(e) => handleDragEnter(e, index)}
                              // onDragEnd={(e) =>
                              //   handleDragEnd(
                              //     e,
                              //     topicItem.assignment,
                              //     topicItem.topic_id,
                              //     "assignment"
                              //   )
                              // }
                            >
                              <Box
                                sx={{
                                  // display: "grid",
                                  gridTemplateColumns:
                                    editAssignmentId === topicItem?.topic_id
                                      ? "0.4fr 10fr 0.4fr"
                                      : "0.4fr 10fr 0.4fr",
                                  // alignItems: "center",
                                  display: "flex",
                                  justifyContent: "space-between",
                                }}
                              >
                                {/* <DragIndicatorIcon
                                  sx={{ cursor: "grabbing" }}
                                /> */}
                                {/* <Box
                                sx={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    editAssignmentId === topicItem?.topic_id
                                      ? "0.4fr 10fr 0.4fr"
                                      : "0.4fr 10fr 0.4fr",
                                  alignItems: "center",
                                  // display: "flex",
                                  // justifyContent: "space-between",
                                }}
                              >
                                <DragIndicatorIcon
                                  sx={{ cursor: "grabbing" }}
                                /> */}
                                {editAssignmentId ===
                                assignmentItem.assignment_id ? (
                                  <Box
                                    display="flex"
                                    alignItems="center"
                                    gap="10px"
                                  >
                                    <TextField
                                      variant="outlined"
                                      fullWidth
                                      placeholder="Title"
                                      label="Title"
                                      value={testTitle}
                                      onChange={(e) =>
                                        setTestTitle(e.target.value)
                                      }
                                    />

                                    <IconButton
                                      onClick={() =>
                                        handleEditSubTopicTitle(
                                          topicItem.topic_id,
                                          assignmentItem.assignment_id,
                                          testTitle
                                        )
                                      }
                                    >
                                      <DoneIcon color="primary" />
                                    </IconButton>
                                  </Box>
                                ) : (
                                  <Typography>
                                    {assignmentItem.assignment_title}
                                  </Typography>
                                )}
                                <Box
                                  sx={{
                                    display: "flex",
                                    gap: "20px",
                                    justifyContent: "center",
                                    alignItems: "center",
                                  }}
                                >
                                  {/* <Button
                                    onClick={() =>
                                      handleAssignmentRoute(
                                        topicItem,
                                        assignmentItem
                                      )
                                    }
                                  >
                                    Open
                                  </Button> */}
                                  <PopupState
                                    variant="popover"
                                    popupId="rightCenterPopup"
                                  >
                                    {(PopupState) => (
                                      <>
                                        <IconButton
                                          {...bindTrigger(PopupState)}
                                        >
                                          <MoreVertIcon color="primary" />
                                        </IconButton>
                                        <Popover
                                          {...bindPopover(PopupState)}
                                          anchorOrigin={{
                                            vertical: "center",
                                            horizontal: "right",
                                          }}
                                          transformOrigin={{
                                            vertical: "center",
                                            horizontal: "left",
                                          }}
                                          sx={{
                                            // width: 200,
                                            padding: "10px",
                                            boxShadow: 2,
                                          }}
                                        >
                                          <div>
                                            <Box
                                              display="flex"
                                              flexDirection="column"
                                              alignItems="flex-start"
                                              padding="4px"
                                            >
                                              {/* <Button
                                                sx={{ width: "160px" }}
                                                onClick={() =>
                                                  enableTestEditMode(
                                                    assignmentItem
                                                  )
                                                }
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                  width="140px"
                                                >
                                                  <EditIconSvg
                                                    titleAccess="Edit"
                                                    sx={{
                                                      "& path": {
                                                        fill: "#D71920 !important",
                                                      },
                                                      marginRight: "8px",
                                                      fontSize: "18px",
                                                    }}
                                                  />
                                                  <Typography textTransform="none">
                                                    Edit Name
                                                  </Typography>
                                                </Box>
                                              </Button> */}

                                              <Divider></Divider>
                                              <Button
                                                fullWidth
                                                onClick={() =>
                                                  handleEditAssignmentSettings(
                                                    assignmentItem,
                                                    PopupState
                                                  )
                                                }
                                                sx={{
                                                  cursor: "pointer",
                                                  display: "flex",
                                                  justifyContent: "flex-start",
                                                }}
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                  // width="100%"
                                                >
                                                  <LockResetOutlinedIcon
                                                    color="primary"
                                                    titleAccess="Delete"
                                                    sx={{
                                                      "& path": {
                                                        fill: "#D71920 !important",
                                                      },
                                                      marginRight: "6px",
                                                      fontSize: "20px",
                                                    }}
                                                  />
                                                  <Typography textTransform="none">
                                                    Edit Settings
                                                  </Typography>
                                                </Box>
                                              </Button>
                                              <Divider></Divider>
                                              <Button
                                                sx={{
                                                  cursor: "pointer",
                                                  width: "160px",
                                                }}
                                                onClick={() =>
                                                  handleDeleteAssignment(
                                                    assignmentItem.assignment_id,
                                                    PopupState
                                                  )
                                                }
                                              >
                                                <Box
                                                  display="flex"
                                                  justifyContent="flex-start"
                                                  alignItems="center"
                                                  width="140px"
                                                >
                                                  <DeleteIconSvg
                                                    sx={{
                                                      fontSize: "18px",
                                                      marginRight: "5px",
                                                    }}
                                                  />
                                                  <Typography textTransform="none">
                                                    Delete
                                                  </Typography>
                                                </Box>
                                              </Button>
                                            </Box>
                                          </div>
                                        </Popover>
                                      </>
                                    )}
                                  </PopupState>
                                </Box>
                              </Box>
                            </Box>
                          ))}
                      </Box>

                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          paddingTop: "20px",
                          gap: "10px",
                        }}
                      >
                        <Button
                          variant="outlined"
                          startIcon={
                            <AddCircleOutlineOutlinedIcon
                              color="primary"
                              fontSize="large"
                              sx={{ cursor: "pointer" }}
                            />
                          }
                          onClick={() => openAddSubTopicDialog(topicItem)}
                        >
                          <Typography sx={{ textTransform: "none" }}>
                            Add Content
                          </Typography>
                        </Button>
                        <Button
                          variant="outlined"
                          startIcon={
                            <AddCircleOutlineOutlinedIcon
                              color="primary"
                              fontSize="large"
                              sx={{ cursor: "pointer" }}
                            />
                          }
                          onClick={() => openAddDeeperTopicDialog(topicItem)}
                        >
                          <Typography sx={{ textTransform: "none" }}>
                            Add Deeper-Topic
                          </Typography>
                        </Button>
                      </Box>
                    </Box>
                  )}
                </Box>
              ))}
          </Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingTop: "20px",
            }}
          >
            <Button
            // disabled={addTopicButton}
            >
              <AddCircleOutlineOutlinedIcon
                color="primary"
                fontSize="large"
                onClick={handleAddTopic}
              />
            </Button>
            <Typography>Add Topic</Typography>
          </Box>
          <CourseContentUploadDialog
            openDialog={openDialog}
            openDeeperTopicDialog={openDeeperTopicDialog}
            handleClose={handleClose}
            handleDeeperTopicClose={handleDeeperTopicClose}
            handleAddSubTopic={handleAddSubTopic}
            handleAddDeeperTopic={handleAddDeeperTopic}
            handleAddAssignment={handleAddAssignment}
            handleAddLiveClass={handleAddLiveClass}
            getSavedFileData={getSavedFileData}
            dialogTopicId={dialogTopicId}
            // assignmentData={assignmentData}
            // getSaveButton={setAddTopicButton}
          />

          {/* <CourseContentUploadDialog
            openDialog={openDialog}
             handleClose={handleClose}
             handleAddSubTopic={handleAddSubTopic}  //
             getSavedFileData={getSavedFileData}
             dialogTopicId={dialogTopicId}
             /> */}
          {/* <Box>
            <BootstrapDialog
              onClose={handleCloseTestEdit}
              aria-labelledby="customized-dialog-title"
              open={openTestEdit}
            >
              <DialogTitle sx={{ m: 0, p: 2 }} id="customized-dialog-title">
                Modal title
              </DialogTitle>
              <IconButton
                aria-label="close"
                onClick={handleCloseTestEdit}
                sx={(theme) => ({
                  position: "absolute",
                  right: 8,
                  top: 8,
                  color: theme.palette.grey[500],
                })}
              >
                <CloseIcon />
              </IconButton>
              <DialogContent dividers>
                <Typography gutterBottom>
                  Cras mattis consectetur purus sit amet fermentum. Cras justo
                  odio, dapibus ac facilisis in, egestas eget quam. Morbi leo
                  risus, porta ac consectetur ac, vestibulum at eros.
                </Typography>
              </DialogContent>
              <DialogActions>
                <Button autoFocus onClick={handleCloseTestEdit}>
                  Save changes
                </Button>
              </DialogActions>
            </BootstrapDialog>
          </Box> */}
          <Box>
            <Dialog
              open={openTestEdit}
              onClose={handleCloseTestEdit}
              aria-labelledby="edit-quiz-title"
              aria-describedby="edit-quiz-description"
              maxWidth="sm"
              fullWidth
              PaperProps={{
                style: {
                  borderRadius: "20px",
                  padding: "10px",
                },
              }}
            >
              <DialogTitle id="quiz-dialog-title">
                <Typography variant="h5" fontWeight="500">
                  Edit Test
                </Typography>
              </DialogTitle>
              <DialogContent>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "20px",
                    // width: { xl: "700px" },
                  }}
                >
                  <Box>
                    <Typography
                      variant="body2"
                      fontWeight="600"
                      sx={{ marginBottom: "5px" }}
                    >
                      Test Title *
                    </Typography>
                    <TextField
                      // label="Title"
                      required
                      variant="outlined"
                      fullWidth
                      value={editQuizDetails.title}
                      onChange={handleEditQuizInputChange}
                      name="title"
                    />
                  </Box>
                  <Box>
                    <Typography
                      variant="body2"
                      fontWeight="600"
                      sx={{ marginBottom: "5px" }}
                    >
                      Description
                    </Typography>
                    <TextField
                      // label="Title"
                      variant="outlined"
                      fullWidth
                      placeholder="This is optional and for your reference only"
                      value={editQuizDetails.description}
                      onChange={handleEditQuizInputChange}
                      name="description"
                    />
                  </Box>
                  {/* <Box>
                    <Typography
                      variant="body2"
                      fontWeight="600"
                      sx={{ marginBottom: "5px" }}
                    >
                      Share test with teacher
                    </Typography>
                    <TextField
                      // label="Title"
                      variant="outlined"
                      fullWidth
                      // value={quizDetails.title}
                      // onChange={handleQuizInputChange}
                      // name="title"
                    />
                  </Box> */}
                  <Box display="flex" justifyContent="space-between">
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        marginTop: "3px",
                        gap: "10px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        fontWeight="600"
                        // sx={{ width: "150px" }}
                      >
                        Marks for correct answer
                      </Typography>
                      <TextField
                        // label="Marks"
                        variant="outlined"
                        // fullWidth
                        value={editQuizDetails.marks}
                        onChange={handleEditQuizInputChange}
                        name="marks"
                        type="number"
                        sx={{
                          width: "100%",
                          // width: { sm: "220px", xl: "330px" },
                          // marginRight: { sm: "20px" },
                        }}
                      />
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        marginTop: "3px",
                        gap: "10px",
                      }}
                    >
                      <Typography
                        variant="body2"
                        fontWeight="600"
                        // sx={{ width: "150px" }}
                      >
                        Time
                      </Typography>
                      <TextField
                        // label="Marks"
                        variant="outlined"
                        // fullWidth
                        value={editQuizDetails.time}
                        onChange={handleEditQuizInputChange}
                        name="time"
                        type="number"
                        // sx={{width:""}}
                        // sx={{ width: { sm: "220px", xl: "330px" } }}
                      />
                    </Box>
                  </Box>
                </Box>
              </DialogContent>
              <DialogActions>
                <Box display="flex" gap={2}>
                  <Box>
                    <Button
                      onClick={handleCloseTestEdit}
                      color="primary"
                      variant="outlined"
                    >
                      <Typography textTransform="none" fontSize="18px">
                        Cancel
                      </Typography>
                    </Button>
                  </Box>
                  <Box>
                    <Button
                      onClick={() => handleSaveEditTest()}
                      color="primary"
                      variant="contained"
                    >
                      <Typography textTransform="none" fontSize="18px">
                        Update
                      </Typography>
                    </Button>
                  </Box>
                </Box>
              </DialogActions>
            </Dialog>
            <Dialog
              open={editAssignmentDialogOpen}
              onClose={handleEditAssignmentDialogClose}
              aria-labelledby="edit-assignment-title"
              maxWidth="sm"
              fullWidth
              PaperProps={{
                style: {
                  borderRadius: "20px",
                  padding: "10px",
                },
              }}
            >
              <DialogTitle id="assignment-dialog-title">
                Edit Assignment
              </DialogTitle>
              <DialogContent>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: "5px" }}
                >
                  <Box
                    sx={{
                      // display: "flex",
                      // alignItems: "center",
                      marginTop: "8px",
                      gap: "10px",
                    }}
                  >
                    {/* <Typography
                variant="body1"
                fontWeight="600"
                sx={{ width: "150px" }}
              >
                Title
              </Typography> */}
                    <TextField
                      label="Title"
                      variant="outlined"
                      placeholder="Enter the title"
                      fullWidth
                      value={editAssignmentDetails.title}
                      onChange={handleEditAssignmentInputChange}
                      name="title"
                    />
                  </Box>
                  {/* <Box marginTop={2}>
                    <Typography variant="body1">
                      View Assignment File
                    </Typography>
                    {openAssignmentFile ? (
                     <Button
                       variant="outlined"
                       color="primary"
                       onClick={() =>
                         window.open(
                          //  `/${openAssignmentFile}`,
                           `${openAssignmentFile}`,
                           "_blank"
                         )
                       }
                     >
                       View PDF
                     </Button>
                    ) : ("hello"
                      // <Button
                      //   variant="outlined"
                      //   color="primary"
                      //   onClick={() =>
                      //     window.open(
                      //       `YOUR_FILE_BASE_URL/${editAssignmentDetails.assignment_file}`,
                      //       "_blank"
                      //     )
                      //   }
                      // >
                      //   View PDF
                      // </Button>
                      // <Typography variant="body2" color="textSecondary">
                      //   No file available
                      // </Typography>
                    )}
                  </Box> */}
                  <Box marginTop={1}>
                    <Typography>Update Assignment Details</Typography>
                    <input
                      type="file"
                      accept="application/pdf,.doc, .docx, image/*"
                      onChange={handleEditAssignmentFileChange}
                      style={{
                        cursor: "pointer",
                        margin: "4px 0 10px 0",
                        width: "100%",
                        border: "1px solid #919191",
                        borderRadius: "6px",
                        padding: "4px",
                      }}
                    />
                  </Box>
                  <Box sx={{ minWidth: 120, marginTop: "15px" }}>
                    <FormControl fullWidth>
                      <InputLabel id="demo-simple-select-label">
                        Student Submission
                      </InputLabel>
                      <Select
                        labelId="demo-simple-select-label"
                        id="demo-simple-select"
                        value={editSelectInputType}
                        label="Student Submission"
                        onChange={handleEditAssignmentChange}
                      >
                        <MenuItem value={10}>File Type</MenuItem>
                        <MenuItem value={20}>Input Type</MenuItem>
                        <MenuItem value={30}>Both</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                  <Box display="flex" gap={4}>
                    <TextField
                      type="date"
                      label="From Date"
                      fullWidth
                      variant="outlined"
                      value={editAssignmentStartDate}
                      // onChange={(e) => setEditAssignmentStartDate(e.target.value)}

                      onChange={handleEditAssignmentStartDate}
                      error={!!editAssignmentDateError}
                      helperText={editAssignmentDateError}
                      margin="normal"
                      slotProps={{
                        input: {
                          // min: new Date().toISOString().split("T")[0],
                          min: today,
                        },
                        inputLabel: {
                          shrink: true,
                        },
                      }}
                    />
                    <TextField
                      type="date"
                      label="End Date"
                      fullWidth
                      variant="outlined"
                      value={editAssignmentEndDate}
                      onChange={handleEditAssignmentEndDate}
                      error={!!editAssignmentEndDateError}
                      helperText={editAssignmentEndDateError}
                      margin="normal"
                      slotProps={{
                        input: {
                          // min: new Date().toISOString().split("T")[1],
                          min: today,
                        },
                        inputLabel: {
                          shrink: true,
                        },
                      }}
                    />
                  </Box>
                  <Box
                    sx={{
                      // display: "flex",
                      // alignItems: "center",
                      // marginTop: "3px",
                      gap: "10px",
                    }}
                  >
                    {/* <Typography
                variant="body1"
                fontWeight="500"
                sx={{ width: "150px" }}
              >
                Marks
              </Typography> */}
                    <TextField
                      label="Assignment Marks"
                      variant="outlined"
                      fullWidth
                      value={editAssignmentDetails.marks}
                      onChange={handleEditAssignmentInputChange}
                      name="marks"
                      type="number"
                    />
                  </Box>
                </Box>
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={handleEditAssignmentDialogClose}
                  color="primary"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdateAssignment}
                  color="primary"
                  variant="contained"
                  disabled={
                    editAssignmentDateError ||
                    !editAssignmentStartDate ||
                    !editAssignmentEndDate ||
                    editAssignmentEndDateError ||
                    !editAssignmentDetails.marks
                  }
                >
                  Update
                </Button>
              </DialogActions>
            </Dialog>
            <Dialog
              open={createTopicDialogOpen}
              onClose={handleTopicDialogClose}
              aria-labelledby="create-topic-title"
              maxWidth="sm"
              fullWidth
              PaperProps={{
                style: {
                  borderRadius: "20px",
                  padding: "10px",
                },
              }}
            >
              <DialogTitle id="topic-dialog-title">Create Topic</DialogTitle>
              <DialogContent>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: "5px" }}
                >
                  <Box
                    sx={{
                      marginTop: "8px",
                      gap: "10px",
                    }}
                  >
                    <TextField
                      label="Title"
                      required
                      variant="outlined"
                      placeholder="Enter the title"
                      fullWidth
                      value={createTopicDetails.title}
                      onChange={handelCreateTopicInputChange}
                      name="title"
                    />
                  </Box>
                  <Box
                    sx={{
                      marginTop: "8px",
                      gap: "10px",
                    }}
                  >
                    <TextField
                      label="Description"
                      variant="outlined"
                      placeholder="Enter the description"
                      fullWidth
                      value={createTopicDetails.description}
                      // disabled={liveClassCreateCheck}
                      onChange={handelCreateTopicInputChange}
                      name="description"
                    />
                  </Box>
                </Box>
              </DialogContent>
              <DialogActions>
                <Button onClick={handleTopicDialogClose} color="primary">
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateTopic}
                  color="primary"
                  variant="contained"
                  // disabled={liveClassDetails.link === "" && !liveClassCreateCheck}
                >
                  Create
                </Button>
              </DialogActions>
            </Dialog>
          </Box>
        </Box>
      )}
      <Snackbar
        open={toast.open}
        autoHideDuration={6000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default CourseTopicsComponent;
