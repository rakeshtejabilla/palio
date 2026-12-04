import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  Box,
  Divider,
  DialogActions,
  Button,
  TextField,
  Alert,
  Snackbar,
  Checkbox,
  InputLabel,
  MenuItem,
  FormControl,
  Select,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
  FormGroup,
} from "@mui/material";
// import PdfIconSvg from "../../assets/Icons/PdfIconSvg";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import VideoIconSvg from "../../assets/Icons/VideoIconSvg";
import QuizIconsvg from "../../assets/Icons/QuizIconsvg";
import VideoCameraFrontOutlinedIcon from "@mui/icons-material/VideoCameraFrontOutlined";
import theme from "../../theme";
import { useDropzone } from "react-dropzone";
import { useNavigate, useParams } from "react-router-dom";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import { createAssignmentData } from "../../service/services/moduleApi";
import VideocamIcon from "@mui/icons-material/Videocam";
import QuizIcon from "@mui/icons-material/Quiz";
import AssignmentIcon from "@mui/icons-material/Assignment";
import VideoCameraFrontIcon from "@mui/icons-material/VideoCameraFront";

const CourseContentUploadDialog = ({
  dialogTopicId,
  handleAddSubTopic,
  handleAddDeeperTopic,
  openDialog,
  openDeeperTopicDialog,
  handleDeeperTopicClose,
  handleClose,
  getSavedFileData,
  handleAddAssignment,
  handleAddLiveClass,
  // getSaveButton,
}) => {
  const navigate = useNavigate();

  const { id: courseId } = useParams();

  const [subTopicTitle, setSubTopicTitle] = useState();
  const [deeperTopicTitle, setDeeperTopicTitle] = useState("");
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "warning",
  });

  const [quizDialogOpen, setQuizDialogOpen] = useState(false);
  const [quizDetails, setQuizDetails] = useState({
    title: "",
    description: "",
    subject: "",
    marks: 1,
    time: 0,
    // negative: "0",
  });

  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [assignmentDetailsFile, setAssignmentDetailsFile] = useState(null);
  const [assignmentStartDate, setAssignmentStartDate] = useState("");
  const [assignmentEndDate, setAssignmentEndDate] = useState("");
  const [assignmentDateError, setAssignmentDateError] = useState("");
  const [assignmentEndDateError, setAssignmentEndDateError] = useState("");
  const [selectInputType, setSelectInputType] = useState(10);
  const [assignmentDetails, setAssignmentDetails] = useState({
    title: "",
    marks: 0,
  });
  const [assignmentMarksError, setAssignmentMarksError] = useState("");
  const [testTopicId, setTestTopicId] = useState("");

  const [liveClassDialogOpen, setLiveClassDialogOpen] = useState(false);
  const [liveClassDetails, setLiveClassDetails] = useState({
    title: "",
    link: "",
    // create: "",
  });
  const [liveClassCreateCheck, setLiveClassCreateCheck] = useState(false);
  const [liveClassStartDate, setLiveClassStartDate] = useState("");
  const [liveClassEndDate, setLiveClassEndDate] = useState("");
  const [liveClassStartDateError, setLiveClassStartDateError] = useState("");
  const [liveClassEndDateError, setLiveClassEndDateError] = useState("");
  const today = new Date().toISOString().split("T")[0];

  const [uploadUrl, setUploadUrl] = useState("");
  const [urlFileType, setUrlFileType] = useState("");

  const [fileDowloadCheck, setFileDowloadCheck] = useState(false);

  const [time, setTime] = useState(0);

  const handleFileDownload = (event) => {
    setFileDowloadCheck(event.target.checked);
  };

  const handleChange = (event) => {
    setSelectInputType(event.target.value);
  };

  const handleUploadUrl = (event) => {
    if (event.target.value === "") {
      setUrlFileType("");
    }
    const value = event.target.value.replace(/^\s+/, "");
    setUploadUrl(value);
  };

  // const handleTime = (event) => {
  //   setTime(parseInt(event.target.value));
  // };

  const handleTime = (event) => {
    const value = parseInt(event.target.value);
    setTime(value >= 0 ? value : 0);
  };

  const handleSelectedUrlFileType = (event) => {
    setUrlFileType(event.target.value);
  };

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  const handleAssignmentFileChange = (event) => {
    setAssignmentDetailsFile(event.target.files[0]);
  };

  const buttonsList = [
    {
      label: "Upload Pdf",
      // icon: <PdfIconSvg sx={{ fontSize: "20px" }} />,
      icon: <PictureAsPdfIcon fontSize="large" />,
      supportedFileFormat: {
        "image/png": [".png"], // PNG images
        "image/jpeg": [".jpg", ".jpeg"], // JPEG images
        // "text/html": [".html", ".htm"], // HTML files
        "application/pdf": [".pdf"], // PDF files
      },
    },
    {
      label: "Upload Video",
      // icon: <VideoIconSvg sx={{ fontSize: "23px" }} />,
      icon: <VideocamIcon fontSize="large" />,
      supportedFileFormat: {
        "video/mp4": [".mp4"], // MP4 video files
        "video/quicktime": [".mov"], // MOV video files
        "video/webm": [".webm"], // WebM video files
      },
    },
    {
      label: "Create Quiz",
      // icon: <QuizIconsvg sx={{ fontSize: "26px" }} />,
      icon: <QuizIcon fontSize="large" />,
    },
    {
      label: "Assignment",
      // icon: (
      //   <AssignmentOutlinedIcon sx={{ fontSize: "28px" }} color="primary" />
      // ),
      icon: <AssignmentIcon fontSize="large" />,
    },
    {
      label: "Live Class",
      // icon: (
      //   <VideoCameraFrontOutlinedIcon
      //     sx={{ fontSize: "30px" }}
      //     color="primary"
      //   />
      // ),
      icon: <VideoCameraFrontIcon fontSize="large" />,
    },
  ];

  const [currentLabel, setCurrentLabel] = useState(buttonsList[0].label);
  const [currentSupportedFileFormat, setCurrentSupportedFileFormat] = useState(
    buttonsList[0].supportedFileFormat
  );

  const handleSelectedType = async (label, format) => {
    // console.log(label);
    if (
      label === "Upload Pdf" &&
      files.length > 0 &&
      (files[0].key.includes("mp4") ||
        files[0].key.includes("mov") ||
        files[0].key.includes("webm"))
    ) {
      setSubTopicTitle("");
      setUploadUrl("");
      setUrlFileType("");
      setTime(0);
      acceptedFiles.splice(0, acceptedFiles.length);
    } else if (
      label === "Upload Video" &&
      files.length > 0 &&
      (files[0].key.includes("jpg") ||
        files[0].key.includes("png") ||
        files[0].key.includes("jpgeg") ||
        files[0].key.includes("pdf"))
    ) {
      setSubTopicTitle("");
      setUploadUrl("");
      setUrlFileType("");
      setTime(0);
      acceptedFiles.splice(0, acceptedFiles.length);
    }
    if (label === "Create Quiz") {
      // if (!subTopicTitle) {
      // setToast({
      //   open: true,
      //   message: "Please enter a title before creating quiz",
      //   severity: "warning",
      // });
      // return;
      // }
      setUploadUrl("");
      setTime(0);
      setUrlFileType("");
      setSubTopicTitle("");
      setTestTopicId(dialogTopicId.topic_id);
      setCurrentLabel(label);
      setCurrentSupportedFileFormat(format);
      // handleClose();
      // setQuizDialogOpen(true);
      // const subTopicData = await handleAddSubTopic(
      //   dialogTopicId,
      //   [],
      //   subTopicTitle
      // );
      // setCurrentLabel(label);
      // navigate(`/createQuiz/${courseId}`, {
      //   state: {
      //     topicId: dialogTopicId,
      //     subTopicTitle: subTopicTitle,
      //     subTopicData: subTopicData,
      //   },
      // });
    } else if (label === "Assignment") {
      setUploadUrl("");
      setTime(0);
      setUrlFileType("");
      setSubTopicTitle("");
      setTestTopicId(dialogTopicId);
      setCurrentLabel(label);
      setCurrentSupportedFileFormat(format);
      // handleClose();
      // setAssignmentDialogOpen(true);
    } else if (label === "Live Class") {
      // handleClose();
      setTestTopicId(dialogTopicId);
      setCurrentLabel(label);
      setCurrentSupportedFileFormat(format);
      // setLiveClassDialogOpen(true);
    } else {
      setSubTopicTitle("");
      setUploadUrl("");
      setUrlFileType("");
      setTime(0);
      setCurrentLabel(label);
      setCurrentSupportedFileFormat(format);
    }
  };
  const { getInputProps, open, acceptedFiles, getRootProps } = useDropzone({
    // Disable click and keydown behavior
    noClick: true,
    noKeyboard: true,
    maxFiles: 1,
    accept: currentSupportedFileFormat,
  });

  const truncateFilename = (filename, maxLength = 30) => {
    if (filename.length <= maxLength) return filename;
    return `${filename.substring(0, maxLength)}...`;
  };

  const files = acceptedFiles.map((file) => (
    <li key={file.path}>
      {file.name} - {file.size} bytes
    </li>
  ));

  const handleDialogClose = () => {
    setTestTopicId("");
    setSubTopicTitle("");
    setUploadUrl("");
    setTime(0);
    setUrlFileType("");
    handleClose();
    acceptedFiles.splice(0, acceptedFiles.length);
  };

  const handleDeeperTopicDialogClose = () => {
    setDeeperTopicTitle("");
    handleDeeperTopicClose();
    // handleDeeperTopicDialogClose();
  };

  const handleCreateDeeperTopic = () => {
    handleAddSubTopic(
      dialogTopicId,
      deeperTopicTitle,
    );
    handleDeeperTopicClose();
  };

  const handleAssignmentStartDate = (e) => {
    const selectedDate = e.target.value;
    if (selectedDate < today) {
      setAssignmentDateError("Please select today or a future date.");
    } else {
      setAssignmentDateError("");
    }
    setAssignmentStartDate(selectedDate);
  };

  const handleAssignmentEndDate = (e) => {
    const selectedDate = e.target.value;
    if (selectedDate < today) {
      setAssignmentEndDateError("Please select today or a future date.");
    } else {
      setAssignmentEndDateError("");
    }
    setAssignmentEndDate(selectedDate);
  };

  const handleLiveClassStartDate = (e) => {
    const selectedDate = e.target.value;
    if (selectedDate < today) {
      setLiveClassStartDateError("Please select today or a future date.");
    } else {
      setLiveClassStartDateError("");
    }
    setLiveClassStartDate(selectedDate);
  };

  const handleLiveClassEndDate = (e) => {
    const selectedDate = e.target.value;
    if (selectedDate < today) {
      setLiveClassEndDateError("Please select today or a future date.");
    } else {
      setLiveClassEndDateError("");
    }
    setLiveClassEndDate(selectedDate);
  };

  const handleSave = () => {
    // console.log(currentLabel);
    if (currentLabel === "Create Quiz") {
      handleCreateQuiz();
    } else if (currentLabel === "Assignment") {
      handleCreateAssignment();
    } else if (currentLabel === "Live Class") {
      handleCreateLiveClass();
    } else if (!subTopicTitle) {
      setToast({
        open: true,
        message: "Please enter a title before creating subtopic",
        severity: "warning",
      });
      return;
    } else {
      if (uploadUrl && urlFileType.length === 0) {
        setToast({
          open: true,
          message: "Please select the url file type before creating subtopic",
          severity: "warning",
        });
        return;
      }
      // else
      if (time === 0 || time === "") {
        setToast({
          open: true,
          message: "Please enter the time before creating subtopic",
          severity: "warning",
        });
        return;
      } else {
        getSavedFileData(acceptedFiles);
        handleAddSubTopic(
          dialogTopicId,
          subTopicTitle,
          acceptedFiles,
          time,
          uploadUrl,
          urlFileType
        );
        // handleAddSubTopic(dialogTopicId, acceptedFiles, subTopicTitle);
        handleClose();
        setTimeout(() => {
          acceptedFiles.splice(0, acceptedFiles.length);
        }, 1000);
      }
    }
    // getSaveButton(false);
  };

  const handleQuizDialogClose = () => {
    setTestTopicId("");
    setQuizDetails({
      title: "",
      description: "",
      subject: "",
      marks: 1,
      time: 0,
    });
    setQuizDialogOpen(false);
  };

  const handleAssignmentDialogClose = () => {
    setTestTopicId("");
    setAssignmentDialogOpen(false);
    setTimeout(() => {
      setAssignmentDetailsFile(null);
      setAssignmentDetails({ title: "", marks: 0 });
      setAssignmentMarksError("");
      setAssignmentStartDate("");
      setAssignmentEndDate("");
      setSelectInputType(10);
    }, 1000);
  };

  const handleLiveClassDialogClose = () => {
    setLiveClassDetails({
      title: "",
      link: "",
    });
    setTestTopicId("");
    setLiveClassCreateCheck(false);
    setLiveClassStartDate("");
    setLiveClassEndDate("");
    setLiveClassDialogOpen(false);
  };

  const handleCreateQuiz = async () => {
    if (!quizDetails.title) {
      setToast({
        open: true,
        message: "Please enter a title before creating quiz",
        severity: "warning",
      });
      return;
    } else if (quizDetails.time === 0 || quizDetails.time === "") {
      setToast({
        open: true,
        message: "Please enter the time before creating quiz",
        severity: "warning",
      });
      return;
    } else {
      setQuizDialogOpen(false);
      // const subTopicData = await handleAddSubTopic(
      //   dialogTopicId,
      //   [],
      //   quizDetails.title
      // );
      // navigate(`/createQuiz/${courseId}`, {
      //   state: {
      //     topicId: dialogTopicId,
      //     subTopicTitle: quizDetails.title,
      //     subTopicData: subTopicData,
      //   },
      // });
      // navigate(`/createQuiz/${courseId}`);
      navigate(`/createQuiz/${courseId}`, {
        state: {
          topicId: testTopicId,
          subTopicTitle: quizDetails.title,
          subTopicData: quizDetails,
        },
      });
      // setQuizDetails({ title: "", subject: "", marks: "" });
    }
  };

  const handleCreateAssignment = async () => {
    // if (!assignmentDetails.title) {
    // setToast({
    //   open: true,
    //   message: "Please enter a title before creating assignment",
    //   severity: "warning",
    // });
    // return;
    // }
    if (
      !assignmentDetails.title ||
      !assignmentDetailsFile ||
      !assignmentStartDate ||
      !assignmentEndDate
    ) {
      setToast({
        open: true,
        message: "Please enter all the fields in assignment",
        severity: "warning",
      });
      return;
    } else if (parseInt(assignmentDetails.marks) <= 0) {
      setToast({
        open: true,
        message: "Please enter valid assignment marks (greater than 0)",
        severity: "warning",
      });
      return;
    } else {
      let submissionType;
      if (selectInputType === 10) {
        submissionType = "pdf";
      } else if (selectInputType === 20) {
        submissionType = "input";
      } else if (selectInputType === 30) {
        submissionType = "both";
      }
      // handleAddAssignment(
      //   assignmentDetails,
      //   assignmentDetailsFile,
      //   assignmentStartDate,
      //   assignmentEndDate,
      //   testTopicId,
      //   submissionType,
      // );
      let finalData;
      try {
        let payloadData;
        if (testTopicId !== 1) {
          payloadData = {
            assignment_title: assignmentDetails.title,
            assignment_file: assignmentDetailsFile,
            start_date: assignmentStartDate,
            end_date: assignmentEndDate,
            assignment_weightage: JSON.parse(assignmentDetails.marks),
            // submission_type: "pdf",
            submission_type: submissionType,
            topic_id: testTopicId,
            is_published: true,
          };
          handleAddAssignment(payloadData);
          // const response =
          // await createAssignmentData(payloadData);
          // finalData = response;
        }
      } catch (error) {
        throw error;
      }
      // setToast({
      //   open: true,
      //   message: "Please enter all the fields in assignment",
      //   severity: "warning",
      // });
      handleClose();
      setAssignmentDialogOpen(false);
      setAssignmentDetails({ title: "", marks: 0 });
      setAssignmentDetailsFile(null);
      setAssignmentStartDate("");
      setSelectInputType(10);
      setAssignmentEndDate("");
    }
  };

  const handleCreateLiveClass = async () => {
    if (!liveClassDetails.title) {
      setToast({
        open: true,
        message: "Please enter a title before creating live class",
        severity: "warning",
      });
      return;
    } else if (liveClassStartDate === "" || liveClassEndDate === "") {
      setToast({
        open: true,
        message: "Please select the dates before creating live class",
        severity: "warning",
      });
      return;
    } else if (liveClassDetails.title.length >= 1) {
      let payloadData;
      try {
        payloadData = {
          type: "live-class",
          sub_topic_title: liveClassDetails.title,
          sub_topic_description: "",
          start_date: liveClassStartDate,
          end_date: liveClassEndDate,
          sub_topic_url: liveClassDetails.link,
          topic_id: testTopicId.topic_id,
          topic_title: testTopicId.topic_title,
          topic_description: testTopicId.topic_description,
          create_check: liveClassCreateCheck,
        };
        handleAddLiveClass(payloadData);
      } catch (error) {
        throw error;
      }
    }
    setLiveClassDetails({ title: "", link: "" });
    // setLiveClassCreateCheck(false);
    handleClose();
    setLiveClassStartDate("");
    setLiveClassEndDate("");
    handleLiveClassDialogClose();
  };

  // const handleQuizInputChange = (event) => {
  //   const { name, value } = event.target;

  //   const processedValue = value.replace(/^\s+/, "");
  //   setQuizDetails((prevDetails) => ({
  //     ...prevDetails,
  //     [name]: processedValue,
  //   }));
  // };

  // const handleQuizInputChange = (event) => {
  //   const { name, value } = event.target;

  //   const processedValue = value.replace(/^\s+/, "");
  //   setQuizDetails((prevDetails) => ({
  //     ...prevDetails,
  //     [name]:
  //       name === "time"
  //         ? Math.max(0, parseInt(processedValue) || 0)
  //         : processedValue,
  //   }));
  // };

  const handleQuizInputChange = (event) => {
    const { name, value } = event.target;

    const processedValue = value.replace(/^\s+/, "");

    setQuizDetails((prevDetails) => ({
      ...prevDetails,
      [name]:
        name === "marks"
          ? Math.max(1, parseInt(processedValue) || 1)
          : name === "time"
            ? Math.max(0, parseInt(processedValue) || 0)
            : processedValue,
    }));
  };

  // const handleAssignmentInputChange = (event) => {
  //   const { name, value } = event.target;

  //   const processedValue = value.replace(/^\s+/, "");
  //   setAssignmentDetails((prevDetails) => ({
  //     ...prevDetails,
  //     [name]: processedValue,
  //   }));
  // };

  const handleAssignmentInputChange = (event) => {
    const { name, value } = event.target;
    const processedValue = value.replace(/^\s+/, "");

    if (name === "marks") {
      const marksValue = parseInt(processedValue) || 0;
      if (marksValue <= 0) {
        setAssignmentMarksError("Marks must be greater than 0");
      } else {
        setAssignmentMarksError("");
      }
    }

    setAssignmentDetails((prevDetails) => ({
      ...prevDetails,
      [name]: processedValue,
    }));
  };

  const handleLiveClassInputChange = (event) => {
    const { name, value } = event.target;

    const processedValue = value.replace(/^\s+/, "");
    setLiveClassDetails((prevDetails) => ({
      ...prevDetails,
      [name]: processedValue,
    }));
  };

  const handleLiveClassCreateCheck = (event) => {
    setLiveClassCreateCheck(event.target.checked);
  };

  // const handelQuizePages = (name) => {
  //   setCurrentLabel(name);
  //   // navigate("/createQuiz")
  // };

  return (
    <>
      <Dialog
        open={openDeeperTopicDialog}
        // onClose={handleTopicDialogClose}
        onClose={(_event, reason) => {
          if (reason !== "backdropClick") {
            handleDeeperTopicDialogClose();
          }
        }}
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
        <DialogTitle id="topic-dialog-title">Create Deeper Topic</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "5px" }}>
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
                value={deeperTopicTitle}
                onChange={(event) => {
                  const value = event.target.value.replace(/^\s+/, "");
                  setDeeperTopicTitle(value);
                }}
                name="title"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={handleDeeperTopicDialogClose} color="primary">
            Cancel
          </Button>
          <Button
            onClick={handleCreateDeeperTopic}
            color="primary"
            variant="contained"
            // disabled={liveClassDetails.link === "" && !liveClassCreateCheck}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={openDialog}
        onClose={(_event, reason) => {
          if (reason !== "backdropClick") {
            handleDialogClose();
          }
        }}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        maxWidth="md"
        // fullWidth
        PaperProps={{
          style: {
            borderRadius: "20px",
            // width: "40%",
            padding: "10px",
            // border: `2px solid ${theme.palette.primary.main}`,
            width: "750px",
          },
        }}
      >
        <DialogTitle
          id="alert-dialog-title"
          fontWeight="600"
          fontSize="22px"
          color="#d71920"
        >
          Add Course Content
        </DialogTitle>
        <DialogContent sx={{ paddingBottom: "0px" }}>
          {/* {
            <>
              <TextField
                variant="outlined"
                fullWidth
                placeholder="Title"
                label="Titile"
                rows={4}
                sx={{ marginTop: "20px", marginBottom: "20px" }}
                value={subTopicTitle}
                // onChange={(event) => setSubTopicTitle(event.target.value)}
                onChange={(event) => {
                  const value = event.target.value.replace(/^\s+/, "");
                  setSubTopicTitle(value);
                }}
              />
            </>
          } */}
          <Box>
            {(currentLabel === "Upload Pdf" ||
              currentLabel === "Upload Video") && (
              <Box display="flex" flexDirection="column" alignItems="center">
                <Box width="100%">
                  <TextField
                    variant="outlined"
                    fullWidth
                    placeholder="Title"
                    // label="Title"
                    rows={4}
                    sx={{
                      marginTop: "10px",
                      marginBottom: "20px",
                      width: "100%",
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
                    value={subTopicTitle}
                    // onChange={(event) => setSubTopicTitle(event.target.value)}
                    onChange={(event) => {
                      const value = event.target.value.replace(/^\s+/, "");
                      setSubTopicTitle(value);
                    }}
                  />
                </Box>
                <Box
                  sx={{
                    // background: "lightgrey",
                    // backgroundColor: "rgb(255, 229, 230)",
                    backgroundColor: "#ffe5e6",
                    // backgroundImage: "linear-gradient(to top,rgb(252, 194, 160),rgb(255, 243, 236))",
                    border: "0.1em solid rgb(215, 25, 32)",
                    borderRadius: "10px",
                    height: "120px",
                    display: "flex",
                    width: "100%",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  {...getRootProps()}
                >
                  <input {...getInputProps()} />
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Typography fontWeight="600" fontSize="21px">
                      Drag & Drop
                    </Typography>
                    {!uploadUrl.includes("http") && (
                      <Typography fontWeight="500" fontSize="17px">
                        or{" "}
                        <a
                          onClick={open}
                          style={{
                            cursor: "pointer",
                            color: "#d71920",
                            fontWeight: "600",
                            textDecoration: "underline",
                          }}
                        >
                          Browse
                        </a>
                      </Typography>
                    )}
                    <Typography sx={{ paddingTop: "5px" }}>
                      Supports:{" "}
                      {Object.values(currentSupportedFileFormat)
                        .flat()
                        .join(", ")}
                    </Typography>
                  </Box>
                </Box>
                {/* {acceptedFiles.length > 0 && (
                  <Box
                    display="flex"
                    justifyContent="flex-start"
                    width="100%"
                    alignItems="center"
                  >
                    <Typography fontSize="20px" fontWeight="500">
                      Files:
                    </Typography>
                    <ol style={{ margin: "0px" }}>
                      <Typography fontSize="15px">{files}</Typography>
                    </ol>
                    
                  </Box>
                )} */}
                {acceptedFiles.length > 0 && (
                  <Box
                    display="flex"
                    justifyContent="flex-start"
                    width="100%"
                    alignItems="center"
                  >
                    <Typography fontSize="20px" fontWeight="500">
                      Files:
                    </Typography>
                    <ol style={{ margin: "0px" }}>
                      <Typography fontSize="15px">
                        {acceptedFiles.map((file) => (
                          <li key={file.path}>
                            {truncateFilename(file.name)} - {file.size} bytes
                          </li>
                        ))}
                      </Typography>
                    </ol>
                  </Box>
                )}
                {/* {currentLabel === "Upload Pdf" && (
                <Box display="flex" justifyContent="right">
                  <FormGroup>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={fileDowloadCheck}
                          onChange={handleFileDownload}
                          inputProps={{ "aria-label": "controlled" }}
                        />
                      }
                      label="Download File"
                    />
                  </FormGroup>
                </Box>
              )} */}
                <Box sx={{ width: "100%" }}>
                  <Typography
                    textAlign="center"
                    variant="body1"
                    fontWeight="600"
                    // paddingY={2}
                    paddingY="10px"
                  >{`Upload File (Or) Insert Link`}</Typography>
                  <TextField
                    fullWidth
                    label="Link"
                    id="fullWidth"
                    placeholder="Paste the link"
                    disabled={acceptedFiles.length > 0}
                    value={uploadUrl}
                    onChange={handleUploadUrl}
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
                  />
                  {uploadUrl && (
                    <Box paddingTop="10px">
                      <FormControl>
                        <FormLabel
                          id="demo-row-radio-buttons-group-label"
                          required
                        >
                          Select File Type
                        </FormLabel>
                        <RadioGroup
                          row
                          aria-labelledby="demo-row-radio-buttons-group-label"
                          name="row-radio-buttons-group"
                          value={urlFileType}
                          onChange={handleSelectedUrlFileType}
                        >
                          <FormControlLabel
                            value="image/jpeg"
                            control={<Radio />}
                            label="Image"
                          />
                          <FormControlLabel
                            value="application/pdf"
                            control={<Radio />}
                            label="PDF"
                          />
                          <FormControlLabel
                            value="video/mp4"
                            control={<Radio />}
                            label="Video"
                          />
                        </RadioGroup>
                      </FormControl>
                    </Box>
                  )}
                  <Box
                    marginTop="12px"
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <TextField
                      type="number"
                      required
                      // fullWidth
                      label="Time"
                      value={time}
                      onChange={handleTime}
                      // inputProps={{ min: 0 }}
                      // slotProps={{ input: { min: 0 } }}
                      // placeholder="Time to complete the subtopic"
                      variant="outlined"
                    />
                    {currentLabel === "Upload Pdf" && (
                      <Box mr="10px">
                        <FormGroup>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={fileDowloadCheck}
                                onChange={handleFileDownload}
                                inputProps={{ "aria-label": "controlled" }}
                              />
                            }
                            label="Download File"
                          />
                        </FormGroup>
                      </Box>
                    )}
                  </Box>
                  {/* <Divider
                    sx={{
                      marginTop: "15px",
                      borderBottomWidth: 5,
                      color: "darkgrey",
                      borderColor: "none",
                      borderRadius: "20px",
                    }}
                  /> */}
                </Box>
              </Box>
            )}
            {currentLabel === "Create Quiz" && (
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
                    Quiz Title *
                  </Typography>
                  <TextField
                    // label="Title"
                    placeholder="Enter the quiz title"
                    required
                    variant="outlined"
                    fullWidth
                    value={quizDetails.title}
                    onChange={handleQuizInputChange}
                    name="title"
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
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
                    value={quizDetails.description}
                    onChange={handleQuizInputChange}
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
                    name="description"
                  />
                </Box>
                <Box display="flex" justifyContent="space-between" gap={2}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      marginTop: "3px",
                      gap: "10px",
                      minWidth: "100px",
                      width: "50%",
                      // width:"40%"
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
                      value={quizDetails.marks}
                      onChange={handleQuizInputChange}
                      name="marks"
                      type="number"
                      sx={{
                        backgroundColor: "#fdebeb",
                        borderRadius: "10px",
                        // width: "100%",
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
                      minWidth: "100px",
                      width: "50%",
                      gap: "10px",
                    }}
                  >
                    <Typography
                      variant="body2"
                      fontWeight="600"
                      // sx={{ width: "150px" }}
                    >
                      Time in min
                    </Typography>
                    <TextField
                      // label="Marks"
                      variant="outlined"
                      // fullWidth
                      value={quizDetails.time}
                      onChange={handleQuizInputChange}
                      name="time"
                      type="number"
                      // sx={{ width: { sm: "220px", xl: "330px" } }}
                    />
                  </Box>
                </Box>
                {/* <Divider
                  sx={{
                    marginTop: "15px",
                    borderBottomWidth: 5,
                    color: "darkgrey",
                    borderColor: "none",
                    borderRadius: "20px",
                  }}
                /> */}
              </Box>
            )}

            {currentLabel === "Assignment" && (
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
                    value={assignmentDetails.title}
                    onChange={handleAssignmentInputChange}
                    name="title"
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
                  />
                </Box>
                <Box marginTop={1}>
                  <Typography fontSize="16px" fontWeight="500">
                    Upload Assignment Details
                  </Typography>
                  <input
                    type="file"
                    accept="application/pdf,.doc, .docx, image/*"
                    onChange={handleAssignmentFileChange}
                    style={{
                      cursor: "pointer",
                      margin: "4px 0 10px 0",
                      width: "100%",
                      border: "1px solid #919191",
                      borderRadius: "6px",
                      padding: "4px",
                      backgroundColor: "#fdebeb",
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
                      value={selectInputType}
                      label="Student Submission"
                      onChange={handleChange}
                      sx={{
                        backgroundColor: "#fdebeb",
                        borderRadius: "10px",
                      }}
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
                    value={assignmentStartDate}
                    // onChange={(e) => setAssignmentStartDate(e.target.value)}
                    onChange={handleAssignmentStartDate}
                    error={!!assignmentDateError}
                    helperText={assignmentDateError}
                    margin="normal"
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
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
                    value={assignmentEndDate}
                    // onChange={(e) => setAssignmentEndDate(e.target.value)}
                    onChange={handleAssignmentEndDate}
                    error={!!assignmentEndDateError}
                    helperText={assignmentEndDateError}
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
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
                    value={assignmentDetails.marks}
                    onChange={handleAssignmentInputChange}
                    name="marks"
                    type="number"
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
                  />
                </Box>
                {/* <Divider
                  sx={{
                    marginTop: "15px",
                    borderBottomWidth: 5,
                    color: "darkgrey",
                    borderColor: "none",
                    borderRadius: "20px",
                  }}
                /> */}
              </Box>
            )}

            {currentLabel === "Live Class" && (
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
                    value={liveClassDetails.title}
                    onChange={handleLiveClassInputChange}
                    name="title"
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
                  />
                </Box>
                <Box
                  sx={{
                    marginTop: "8px",
                    gap: "10px",
                  }}
                >
                  {/* <Typography>Paste the link (or) select create checkbox</Typography> */}
                  <TextField
                    label="Link"
                    variant="outlined"
                    placeholder="Paste the Link"
                    fullWidth
                    value={liveClassDetails.link}
                    disabled={liveClassCreateCheck}
                    onChange={handleLiveClassInputChange}
                    name="link"
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
                  />
                </Box>
                <Box display="flex" justifyContent="center" marginTop="8px">
                  <Typography variant="p" fontWeight="500">
                    Paste the link (or) select create
                  </Typography>
                </Box>
                <Box
                // sx={{
                //   gap: "10px",
                // }}
                >
                  <FormControlLabel
                    control={<Checkbox />}
                    disabled={liveClassDetails.link.length >= 1}
                    name="create"
                    // value={liveClassDetails.create}
                    onChange={handleLiveClassCreateCheck}
                    label="Create Live Class"
                  />
                </Box>
                <Box display="flex" gap={4}>
                  <TextField
                    type="date"
                    label="From Date"
                    fullWidth
                    variant="outlined"
                    value={liveClassStartDate}
                    // onChange={(e) => setAssignmentStartDate(e.target.value)}
                    onChange={handleLiveClassStartDate}
                    error={!!liveClassStartDateError}
                    helperText={liveClassStartDateError}
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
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
                    value={liveClassEndDate}
                    // onChange={(e) => setAssignmentEndDate(e.target.value)}
                    onChange={handleLiveClassEndDate}
                    error={!!liveClassEndDateError}
                    helperText={liveClassEndDateError}
                    sx={{
                      backgroundColor: "#fdebeb",
                      borderRadius: "10px",
                    }}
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
                {/* <Divider
                  sx={{
                    marginTop: "15px",
                    borderBottomWidth: 5,
                    color: "darkgrey",
                    borderColor: "none",
                    borderRadius: "20px",
                  }}
                /> */}
              </Box>
            )}
          </Box>

          <Box
            sx={{
              // paddingY: "20px",
              display: "flex",
              justifyContent: "space-around",
              // gridTemplateColumns: { xs: "2fr 2fr 2fr", md: "2fr 2fr 2fr 2fr" },
              // gridTemplateColumns: "2fr 2fr 2fr 2fr",
              // gap: "10px",
              height: "130px",
              placeItems: "center",
            }}
          >
            {buttonsList.map((item) => (
              <Button
                variant={item.label === currentLabel ? "contained" : "outlined"}
                size="medium"
                sx={{
                  // border: `solid ${item.label === currentLabel ? theme.palette.primary.main : theme.palette.primary.light}`,
                  // borderWidth: `${item.label === currentLabel ? "4px" : "3px"}`,
                  borderWidth: "0.1716em",
                  // backgroundColor:`${item.label === currentLabel ? theme.palette.primary.main : "#fff"}`,
                  // backgroundColor:"#ddd",
                  padding: "0px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  borderRadius: "8px",
                  width: "110px",
                  // maxWidth: "200px",
                  height: "90px",
                  cursor: "",
                }}
                key={item.label}
                onClick={() =>
                  handleSelectedType(item.label, item.supportedFileFormat)
                }
                // onClick={handelQuizePages}
              >
                {item.icon}
                <Typography
                  fontWeight={`${item.label === currentLabel ? 600 : 500}`}
                  textAlign="center"
                  fontSize="14px"
                  textTransform="none"
                  // color={`${item.label === currentLabel ? "#fff" : "#000"}`}
                >
                  {item.label}
                </Typography>
              </Button>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            variant="outlined"
            // size="large"
            // color="white"
            sx={{ borderRadius: "10px", borderWidth: "2px" }}
            onClick={handleDialogClose}
          >
            <Typography
              sx={{ textTransform: "none", color: "black" }}
              fontWeight="500"
            >
              Cancel
            </Typography>
          </Button>
          <Button
            variant="contained"
            // size="large"
            sx={{ borderRadius: "10px", borderWidth: "2px" }}
            onClick={handleSave}
            // disabled={acceptedFiles?.length <= 0}
            disabled={
              (currentLabel === "Upload Pdf" ||
                currentLabel === "Upload Video") &&
              acceptedFiles?.length <= 0 &&
              !uploadUrl.includes("http")
            }
            // disabled={time === 0}
            // disabled={!uploadUrl.includes("http") && !
            // disabled={!urlFileType.length > 1}
          >
            <Typography sx={{ textTransform: "none" }} fontWeight="500">
              Save
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={assignmentDialogOpen}
        onClose={handleAssignmentDialogClose}
        aria-labelledby="create-assignment-title"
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
          Create Assignment
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "5px" }}>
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
                value={assignmentDetails.title}
                onChange={handleAssignmentInputChange}
                name="title"
              />
            </Box>
            <Box marginTop={1}>
              <Typography>Upload Assignment Details</Typography>
              <input
                type="file"
                accept="application/pdf,.doc, .docx, image/*"
                onChange={handleAssignmentFileChange}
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
                  value={selectInputType}
                  label="Student Submission"
                  onChange={handleChange}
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
                value={assignmentStartDate}
                // onChange={(e) => setAssignmentStartDate(e.target.value)}
                onChange={handleAssignmentStartDate}
                error={!!assignmentDateError}
                helperText={assignmentDateError}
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
                value={assignmentEndDate}
                // onChange={(e) => setAssignmentEndDate(e.target.value)}
                onChange={handleAssignmentEndDate}
                error={!!assignmentEndDateError}
                helperText={assignmentEndDateError}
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
                value={assignmentDetails.marks}
                onChange={handleAssignmentInputChange}
                error={!!assignmentMarksError}
                helperText={assignmentMarksError}
                name="marks"
                type="number"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleAssignmentDialogClose} color="primary">
            Cancel
          </Button>
          <Button
            onClick={handleCreateAssignment}
            color="primary"
            variant="contained"
            disabled={
              !!assignmentDateError ||
              !assignmentStartDate ||
              !assignmentEndDate ||
              !!assignmentEndDateError
            }
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={quizDialogOpen}
        onClose={handleQuizDialogClose}
        aria-labelledby="create-quiz-title"
        aria-describedby="create-quiz-description"
        maxWidth="sm"
        fullWidth
        PaperProps={{
          style: {
            borderRadius: "20px",
            padding: "10px",
          },
        }}
      >
        <DialogTitle id="quiz-dialog-title">Create Quiz</DialogTitle>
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
                Quiz Title *
              </Typography>
              <TextField
                // label="Title"
                required
                variant="outlined"
                fullWidth
                value={quizDetails.title}
                onChange={handleQuizInputChange}
                name="title"
              />
            </Box>
            {/* <Box
              sx={{
                display: "flex",
                alignItems: "center",
                marginTop: "3px",
                gap: "10px",
              }}
            >
              <Typography
                variant="body1"
                fontWeight="600"
                sx={{ width: "150px" }}
              >
                Subject
              </Typography>
              <TextField
                label="Subject"
                variant="outlined"
                fullWidth
                value={quizDetails.subject}
                onChange={handleQuizInputChange}
                name="subject"
              />
            </Box> */}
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
                value={quizDetails.description}
                onChange={handleQuizInputChange}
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
                  value={quizDetails.marks}
                  onChange={handleQuizInputChange}
                  name="marks"
                  type="number"
                  sx={
                    {
                      // width: "100%",
                      // width: { sm: "220px", xl: "330px" },
                      // marginRight: { sm: "20px" },
                    }
                  }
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
                  Time in min
                </Typography>
                <TextField
                  // label="Marks"
                  variant="outlined"
                  // fullWidth
                  value={quizDetails.time}
                  onChange={handleQuizInputChange}
                  name="time"
                  type="number"
                  // sx={{ width: { sm: "220px", xl: "330px" } }}
                />
              </Box>
              {/* <Box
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
                  Marks for incorrect answer
                </Typography>
                <TextField
                  // label="Marks"
                  variant="outlined"
                  // fullWidth
                  value={quizDetails.negative}
                  onChange={handleQuizInputChange}
                  name="negative"
                  type="number"
                  sx={{ width: { sm: "220px", xl: "330px" } }}
                />
              </Box> */}
            </Box>
            {/* <Box display="flex" alignItems="center">
              <Checkbox size="small" />
              <Typography variant="body2">
                Allow subjective, integer, coding, fill ups or true and false
                questions
              </Typography>
            </Box> */}
          </Box>
        </DialogContent>
        <DialogActions>
          <Box display="flex" gap={2}>
            <Box>
              <Button
                onClick={handleQuizDialogClose}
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
                onClick={handleCreateQuiz}
                color="primary"
                variant="contained"
              >
                <Typography textTransform="none" fontSize="18px">
                  Create
                </Typography>
              </Button>
            </Box>
          </Box>
        </DialogActions>
      </Dialog>
      <Dialog
        open={liveClassDialogOpen}
        onClose={handleLiveClassDialogClose}
        aria-labelledby="create-live-class-title"
        maxWidth="sm"
        fullWidth
        PaperProps={{
          style: {
            borderRadius: "20px",
            padding: "10px",
          },
        }}
      >
        <DialogTitle id="live-class-dialog-title">
          Create Live Class
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "5px" }}>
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
                value={liveClassDetails.title}
                onChange={handleLiveClassInputChange}
                name="title"
              />
            </Box>
            <Box
              sx={{
                marginTop: "8px",
                gap: "10px",
              }}
            >
              {/* <Typography>Paste the link (or) select create checkbox</Typography> */}
              <TextField
                label="Link"
                variant="outlined"
                placeholder="Paste the Link"
                fullWidth
                value={liveClassDetails.link}
                disabled={liveClassCreateCheck}
                onChange={handleLiveClassInputChange}
                name="link"
              />
            </Box>
            <Box display="flex" justifyContent="center" marginTop="8px">
              <Typography variant="p">
                Paste the link (or) Select create
              </Typography>
            </Box>
            <Box
            // sx={{
            //   gap: "10px",
            // }}
            >
              <FormControlLabel
                control={<Checkbox />}
                disabled={liveClassDetails.link.length >= 1}
                name="create"
                // value={liveClassDetails.create}
                onChange={handleLiveClassCreateCheck}
                label="Create Live Class"
              />
            </Box>
            <Box display="flex" gap={4}>
              <TextField
                type="date"
                label="From Date"
                fullWidth
                variant="outlined"
                value={liveClassStartDate}
                // onChange={(e) => setAssignmentStartDate(e.target.value)}
                onChange={handleLiveClassStartDate}
                error={!!liveClassStartDateError}
                helperText={liveClassStartDateError}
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
                value={liveClassEndDate}
                // onChange={(e) => setAssignmentEndDate(e.target.value)}
                onChange={handleLiveClassEndDate}
                error={!!liveClassEndDateError}
                helperText={liveClassEndDateError}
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
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleLiveClassDialogClose} color="primary">
            Cancel
          </Button>
          <Button
            onClick={handleCreateLiveClass}
            color="primary"
            variant="contained"
            disabled={liveClassDetails.link === "" && !liveClassCreateCheck}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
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

export default CourseContentUploadDialog;
