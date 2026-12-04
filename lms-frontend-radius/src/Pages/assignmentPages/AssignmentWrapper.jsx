import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Typography,
  TextField,
  Divider,
  Snackbar,
  Alert,
  CircularProgress,
} from "@mui/material";
import Assessment_Header from "./Assessment_Header";
import ArrowCircleLeftOutlinedIcon from "@mui/icons-material/ArrowCircleLeftOutlined";
import { useDropzone } from "react-dropzone";
import { createAssignmentSubmission } from "../../service/services/moduleApi";
import { updateAssignmentProgress } from "../../service/services/moduleApi";

const AssignmentWrapper = ({
  data,
  assignmentTopic,
  onAssignmentSubmit,
  onAssignmentTopicSubmit,
}) => {
  const {
    assignment_id,
    assignment_title,
    assignment_file,
    start_date,
    end_date,
    assignment_weightage,
    submission_type,
  } = data;

  // const endDate = end_date;

  // const endDateObject = new Date(endDate).toLocaleDateString();

  // console.log(endDateObject, "assignment data");
  const [mediaData, setMediaData] = useState();
  // const [date, setDate] = useState(null);
  const [inputPage, setInputPage] = useState(false);
  const [file, setFile] = useState(null);
  const [link, setLink] = useState("");
  const [description, setDescription] = useState("");
  const [isLinkOrDescriptionEntered, setIsLinkOrDescriptionEntered] =
    useState(false);
  const [loading, setLoading] = useState(true);
  const [affectedStatus, setaffectedStatus] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false); // Add this state

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "info", // 'error', 'warning', 'info', 'success'
  });

  // Add handler to close toast
  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  // Add helper function to show toast
  const showToast = (message, severity = "info") => {
    setToast({
      open: true,
      message,
      severity,
    });
  };

  useEffect(() => {
    if (assignment_file) {
      const encodedUrl = encodeURI(assignment_file.replace(/ /g, "+"));
      setMediaData(encodedUrl);
    }
    // const encodedUrl = sub_topic_file;
    // setMediaData(encodedUrl);
    // setDate(new Date().toISOString().split("T")[0]);
    setInputPage(true);
  }, [assignment_file]);

  const today = new Date().toISOString().split("T")[0];

  const handleSubmitButton = () => {
    if (end_date < today) {
      alert(
        "Upload Unavailable, \nThe deadline for submitting this assignment has passed, and no further uploads are allowed at this time. If you have any concerns or need assistance, please contact your instructor or course administrator."
      );
    } else {
      setInputPage(false);
    }
  };

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  function formatDate(dateString) {
    const date = new Date(dateString);

    function getOrdinalSuffix(day) {
      if (day > 3 && day < 21) return "th";
      switch (day % 10) {
        case 1:
          return "st";
        case 2:
          return "nd";
        case 3:
          return "rd";
        default:
          return "th";
      }
    }

    const day = date.getDate();
    const month = date.toLocaleString("default", { month: "short" });
    const year = date.getFullYear();

    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    minutes = minutes < 10 ? "0" + minutes : minutes;

    const timezone = "IST";

    // const formattedDate = `${day}${getOrdinalSuffix(day)} ${month}, ${year} ${hours}:${minutes} ${ampm} (${timezone})`;
    const formattedDate = `${day}${getOrdinalSuffix(day)} ${month}, ${year} (${timezone})`;

    return formattedDate;
  }

  const isoDateString = end_date;
  // console.log(formatDate(isoDateString)); // Output: "11th Feb, 2025 11:59 PM (IST)"

  const handleSubmitAssignment = async () => {
    // console.log(file, link, description);
    setButtonLoading(true);
    let assignment_submission_id = window.sessionStorage.getItem(
      "assignment_submission_id"
    );
    let response;
    let assignmentProgress;
    try {
      let payloadData;
      payloadData = {
        assignment_submission_id: assignment_submission_id,
        assignment_submission_url: link,
        assignment_submission_description: description,
        file: file,
        assignment_submission_stage: "submitted",
      };
      response = await createAssignmentSubmission(payloadData);
      // console.log(payloadData, "payloadData");
      if (response?.affected === 1) {
        if (onAssignmentSubmit) {
          onAssignmentSubmit(assignment_id);
          assignmentProgress = await updateAssignmentProgress(assignment_id);
        }
        if (onAssignmentTopicSubmit) {
          // console.log(assignmentTopic);
          onAssignmentTopicSubmit(assignmentTopic.topic_id);
        }
      }
    } catch (error) {
      throw error;
    } finally {
      setButtonLoading(false);
      if (response?.affected === 1) {
        setButtonLoading(false);
        setaffectedStatus(true);
        // assignmentProgress = await
        showToast("Your assignment is submitted");
        // console.log("success");
        setLink("");
        setFile("");
        setDescription("");
      } else if (response?.affected === 0) {
        showToast("Your assignment is not submitted");
        // console.log("try again");
      }
    }
  };

  const handlePdfLoad = () => {
    setLoading(false); // Stop loading when the PDF has loaded
  };

  // const disableSubmit = () => {

  // }

  return (
    <Box
      sx={{
        backgroundColor: "#ffffff",
        borderTopRightRadius: "10px",
        borderTopLeftRadius: "10px",
        paddingTop: "14px",
      }}
    >
      <Box display="flex" justifyContent="center">
        {/* <Assessment_Header /> */}
        <Typography fontSize="26px" fontWeight="600">
          {assignment_title || "Assignment"}
        </Typography>
      </Box>
      {inputPage ? (
        <Box>
          <Box
            paddingTop="30px"
            paddingBottom="15px"
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            paddingX="12px"
          >
            <Box>
              <Typography fontSize="17px" fontWeight="500">
                {/* Due Date: 11:59 PM (IST) */}
                <span style={{ color: "#000000", fontStyle: "italic" }}>
                  Assignment Marks:
                </span>
                <span style={{ color: "#4a90e2", fontWeight: "600" }}>
                  {" "}
                  {assignment_weightage}
                </span>
                <br />
                <span style={{ color: "#000000", fontStyle: "italic" }}>
                  Due Date:
                </span>
                <span style={{ color: "#4a90e2", fontWeight: "600" }}>
                  {" "}
                  {formatDate(isoDateString)}
                </span>
                {/* Due Date: {formatDate(isoDateString)} */}
              </Typography>
            </Box>
            {/* <Box>
              <Typography variant="h6" fontWeight="500" color="primary">
                Marks: {assignment_weightage}
              </Typography>
            </Box> */}
            <Box>
              <Button
                variant="contained"
                onClick={() => handleSubmitButton()}
                sx={{
                  textTransform: "none",
                  borderRadius: "12px",
                  fontSize: "16px",
                  fontWeight: "600",
                }}
              >
                Submit Assignment
              </Button>
            </Box>
          </Box>
          <Box>
            {mediaData && assignment_file?.includes("pdf") ? (
              <Box sx={{ position: "relative" }}>
                {loading && (
                  <Box
                    sx={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    <CircularProgress />
                  </Box>
                )}
                <iframe
                  style={{ width: "100%", height: "100vh" }}
                  src={`https://docs.google.com/viewer?url=${encodeURIComponent(mediaData)}&embedded=true&chrome=false&disablePopups=true`}
                  title="PDF Viewer"
                  onLoad={handlePdfLoad}
                >
                  <p>
                    Your browser does not support PDF viewing.
                    <a
                      href={mediaData}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Click here to view the PDF
                    </a>
                  </p>
                </iframe>
              </Box>
            ) : (
              <img
                src={assignment_file}
                alt="Content"
                width="70%"
                height="auto"
              />
            )}
          </Box>
        </Box>
      ) : (
        <Box paddingBottom="25px">
          <Box>
            <Button onClick={() => setInputPage(true)}>
              <ArrowCircleLeftOutlinedIcon fontSize="large" />
            </Button>
          </Box>
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            gap={2}
            paddingTop="20px"
            borderTop="2px solid #919191"
          >
            <Box
              display="flex"
              flexDirection="column"
              justifyContent="center"
              alignItems="center"
              gap={2}
              width="85%"
            >
              <Box>
                {/* <Button
                  variant="contained"
                  sx={{
                    width: "150px",
                    borderRadius: "10px",
                    textTransform: "none",
                  }}
                  LinkComponent="label"
                >
                  Browse Files
                  <input
                    type="file"
                    accept="application/pdf,.doc, .docx"
                    hidden
                    // onChange={handleFileChange}
                    onChange={(event) => setFile(event.target.files[0])}
                    style={{
                      cursor: "pointer",
                      // margin: "4px 0 10px 0",
                      // width: "100%",
                      // border: "1px solid #919191",
                      // borderRadius: "6px",
                      // padding: "4px",
                    }}
                  />
                </Button> */}
                <Box display="flex" justifyContent="center" width="100%">
                  {file?.name}
                </Box>
                <Box display="flex" justifyContent="center">
                  <Button
                    variant="contained"
                    size="large"
                    disabled={!!link}
                    sx={{
                      marginTop: "10px",
                      textTransform: "none",
                      borderRadius: "12px",
                    }}
                    component="label"
                  >
                    Browse Files
                    <input
                      type="file"
                      hidden
                      accept="application/pdf, application/zip"
                      onChange={handleFileChange}
                      // onChange={(e) => setFile(e.target.files[0])}
                    />
                  </Button>
                </Box>
              </Box>
              {/* <Box>
                <Typography textAlign="center">
                  You can upload only one file for an assignment. If you wish to
                  attach more files, kindly add them to a zip file and upload
                  it.
                </Typography>
              </Box> */}
              <Box>
                {/* <Typography textAlign="center">
                  Maximum file size: 20 MB
                </Typography> */}
                <Typography textAlign="center" fontWeight="500">
                  You can upload only one file for an assignment.
                  <br />
                  Accepted File: <b>PDF</b> or <b>ZIP</b> file.
                </Typography>
              </Box>
            </Box>
            <Box>
              {/* <Typography color="primary" variant="h6" fontWeight="700">
                Or
              </Typography> */}
            </Box>
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              gap={2}
            >
              {/* <Typography variant="h5" fontWeight="600">
                Bigger File?
              </Typography> */}
              <Typography
                variant="p"
                fontSize="15px"
                fontWeight="500"
                textAlign="center"
              >
                If the file is too large, please provide the Dropbox/ Google
                Drive link in the box below:
              </Typography>
              <Box>
                <TextField
                  label="Link"
                  fullWidth
                  placeholder="Paste your link here"
                  variant="outlined"
                  autoComplete="off"
                  value={link}
                  disabled={!!file}
                  onChange={(e) => setLink(e.target.value)}
                  margin="normal"
                />
                <TextField
                  label="Description"
                  placeholder="Please add a description for your assignment..."
                  autoComplete="off"
                  multiline
                  rows={5}
                  fullWidth
                  required
                  variant="outlined"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  margin="normal"
                />
              </Box>
              <Button
                variant="contained"
                disabled={(!link && !file) || !description || buttonLoading}
                onClick={handleSubmitAssignment}
                sx={{
                  textTransform: "none",
                  borderRadius: "12px",
                  fontSize: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {buttonLoading ? (
                  <CircularProgress size={24} color="primary" />
                ) : (
                  "Submit"
                )}
              </Button>
            </Box>
          </Box>
        </Box>
      )}
      <Box>
        <Snackbar
          open={toast.open}
          autoHideDuration={4000}
          onClose={handleCloseToast}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
          sx={{
            width: "100%",
            "& .MuiSnackbar-root": {
              left: "50%",
              transform: "translateX(-50%)",
            },
          }}
        >
          <Alert
            onClose={handleCloseToast}
            severity={toast.severity}
            variant="filled"
            sx={{
              width: "100%",
              minWidth: "300px",
              display: "flex",
              alignItems: "center",
              "& .MuiAlert-message": {
                flex: 1,
                textAlign: "center",
              },
            }}
          >
            {toast.message}
          </Alert>
        </Snackbar>
      </Box>
    </Box>
  );
};

export default AssignmentWrapper;

// import React, { useState, useEffect } from "react";
// import { Box, Button, Typography, TextField, Divider } from "@mui/material";
// import Assessment_Header from "./Assessment_Header";
// import ArrowCircleLeftOutlinedIcon from "@mui/icons-material/ArrowCircleLeftOutlined";
// import { useDropzone } from "react-dropzone";

// const AssignmentWrapper = ({ data }) => {
//   const {
//     assignment_title,
//     assignment_file,
//     start_date,
//     end_date,
//     assignment_weightage,
//     submission_type,
//   } = data;

//   const endDate = end_date;

//   const endDateObject = new Date(endDate).toLocaleDateString();

//   // console.log(endDateObject, "assignment data");

//   const [mediaData, setMediaData] = useState();
//   // const [date, setDate] = useState(null);
//   const [inputPage, setInputPage] = useState(false);
//   const [file, setFile] = useState(null);
//   const [link, setLink] = useState("");
//   const [description, setDescription] = useState("");
//   const [fileError, setFileError] = useState("");
//   const [isLinkOrDescriptionEntered, setIsLinkOrDescriptionEntered] =
//     useState(false);

//   useEffect(() => {
//     if (assignment_file) {
//       const encodedUrl = encodeURI(assignment_file.replace(/ /g, "+"));
//       setMediaData(encodedUrl);
//     }
//     // const encodedUrl = sub_topic_file;
//     // setMediaData(encodedUrl);
//     // setDate(new Date().toISOString().split("T")[0]);
//     setInputPage(false); // change
//   }, [assignment_file]);

//   const handleSubmitButton = () => {
//     // console.log("click");
//     setInputPage(false);
//   };

//   // Handle Dropzone file selection with file size validation
//   // const onDrop = (acceptedFiles, rejectedFiles) => {
//   //   if (rejectedFiles.length > 0) {
//   //     setFileError("File size exceeds 20MB. Please select a smaller file.");
//   //     setFile(null);
//   //   } else {
//   //     setFile(acceptedFiles[0]);
//   //     setFileError(""); // Clear any previous error
//   //   }
//   // };

//   const onDrop = (acceptedFiles, rejectedFiles) => {
//     console.log("Accepted Files: ", acceptedFiles);
//     console.log("Rejected Files: ", rejectedFiles);
//     if (rejectedFiles.length > 0) {
//       setFileError("File size exceeds 20MB or invalid file type.");
//       setFile(null);
//     } else {
//       setFile(acceptedFiles[0]);
//       setFileError(""); // Clear any previous error
//     }
//   };

//   // const handleFileChange = (event) => {
//   //   setFile(event.target.files[0]);
//   // };

//   const handleFileChange = (event) => {
//     const selectedFile = event.target.files[0];
//     // const validExtensions = ["pdf", "docx", "jpg", "png", "txt"];
//     const validExtensions = ["application/pdf"];
//     const fileExtension = selectedFile.name.split(".").pop().toLowerCase();

//     if (!validExtensions.includes(fileExtension)) {
//       setFileError("Invalid file type. Please upload a valid file.");
//       setFile(null);
//     } else {
//       setFile(selectedFile);
//       setFileError("");
//     }
//   };

//   function formatDate(dateString) {
//     const date = new Date(dateString);

//     function getOrdinalSuffix(day) {
//       if (day > 3 && day < 21) return "th";
//       switch (day % 10) {
//         case 1:
//           return "st";
//         case 2:
//           return "nd";
//         case 3:
//           return "rd";
//         default:
//           return "th";
//       }
//     }

//     const day = date.getDate();
//     const month = date.toLocaleString("default", { month: "short" });
//     const year = date.getFullYear();

//     let hours = date.getHours();
//     let minutes = date.getMinutes();
//     const ampm = hours >= 12 ? "PM" : "AM";
//     hours = hours % 12;
//     hours = hours ? hours : 12;
//     minutes = minutes < 10 ? "0" + minutes : minutes;

//     const timezone = "IST";

//     // const formattedDate = `${day}${getOrdinalSuffix(day)} ${month}, ${year} ${hours}:${minutes} ${ampm} (${timezone})`;
//     const formattedDate = `${day}${getOrdinalSuffix(day)} ${month}, ${year} (${timezone})`;

//     return formattedDate;
//   }

//   const isoDateString = end_date;
//   // console.log(formatDate(isoDateString)); // Output: "11th Feb, 2025 11:59 PM (IST)"

//   const { getRootProps, getInputProps } = useDropzone({
//     onDrop,
//     multiple: false, // Single file upload
//     // accept: "application/pdf,.doc,.docx", // Allowed file types
//     accept: "application/pdf",
//     maxSize: 20 * 1024 * 1024, // 20 MB file size limit
//   });

//   // Handle the API submission of form data
//   // const handleSubmitForm = () => {
//   //   const data = {
//   //     singleLineInput,
//   //     multiLineInput,
//   //     file,
//   //   };

//   //   // Simulating API request (you would replace this with an actual API call)
//   //   console.log("Form Data Submitted: ", data);

//   //   // Reset the inputs after submit
//   //   setSingleLineInput("");
//   //   setMultiLineInput("");
//   //   setFile(null);
//   // };

//   return (
//     <Box
//       sx={{
//         backgroundColor: "#ffffff",
//         borderTopRightRadius: "28px",
//         borderTopLeftRadius: "28px",
//         paddingTop: "14px",
//       }}
//     >
//       <Box display="flex" justifyContent="center">
//         {/* <Assessment_Header /> */}
//         <Typography fontSize="26px" fontWeight="600">
//           Assignment
//         </Typography>
//       </Box>
//       {inputPage ? (
//         <Box>
//           <Box
//             paddingTop="30px"
//             paddingBottom="15px"
//             display="flex"
//             justifyContent="space-between"
//             alignItems="end"
//             paddingX="12px"
//           >
//             <Box>
//               <Typography fontSize="17px" fontWeight="600" color="primary">
//                 {/* Due Date: 11:59 PM (IST) */}
//                 Due Date: {formatDate(isoDateString)}
//               </Typography>
//             </Box>
//             <Box>
//               <Typography variant="h6" fontWeight="500" color="primary">
//                 Marks: {assignment_weightage}
//               </Typography>
//             </Box>
//             <Box>
//               <Button
//                 variant="contained"
//                 onClick={() => handleSubmitButton()}
//                 sx={{
//                   textTransform: "none",
//                   borderRadius: "12px",
//                   fontSize: "16px",
//                 }}
//               >
//                 Submit Assignment
//               </Button>
//             </Box>
//           </Box>
//           <Box>
//             {mediaData && assignment_file?.includes("pdf") ? (
//               <iframe
//                 style={{ width: "100%", height: "100vh" }}
//                 src={`https://docs.google.com/viewer?url=${encodeURIComponent(mediaData)}&embedded=true&chrome=false&disablePopups=true`}
//                 title="PDF Viewer"
//               >
//                 <p>
//                   Your browser does not support PDF viewing.
//                   <a href={mediaData} target="_blank" rel="noopener noreferrer">
//                     Click here to view the PDF
//                   </a>
//                 </p>
//               </iframe>
//             ) : (
//               <img
//                 src={assignment_file}
//                 alt="Content"
//                 width="70%"
//                 height="auto"
//               />
//             )}
//           </Box>
//         </Box>
//       ) : (
//         <Box paddingBottom="25px">
//           <Box>
//             <Button onClick={() => setInputPage(true)}>
//               <ArrowCircleLeftOutlinedIcon fontSize="large" />
//             </Button>
//           </Box>
//           <Box
//             display="flex"
//             flexDirection="column"
//             alignItems="center"
//             gap={2}
//             paddingTop="20px"
//             borderTop="2px solid #919191"
//           >
//             <Box
//               display="flex"
//               flexDirection="column"
//               alignItems="center"
//               gap={2}
//               width="85%"
//             >
//               <Box>
//                 {/* File Upload Section */}
//                 <Box sx={{ marginTop: "20px", paddingX: "12px" }}>
//                   <Typography
//                     fontSize="17px"
//                     fontWeight="600"
//                     color="primary"
//                     mb={2}
//                   >
//                     Upload Your File:
//                   </Typography>
//                   <Box
//                     {...getRootProps()}
//                     sx={{
//                       border: "2px dashed #ccc",
//                       padding: "20px",
//                       textAlign: "center",
//                     }}
//                   >
//                     <input {...getInputProps()} />
//                     <Typography color="textSecondary">
//                       Drag & Drop your file here, or click to select a file
//                     </Typography>
//                     {file && (
//                       <Typography mt={2}>Selected File: {file.name}</Typography>
//                     )}
//                   </Box>
//                   {fileError && (
//                     <Typography color="error" sx={{ marginTop: "10px" }}>
//                       {fileError}
//                     </Typography>
//                   )}
// <Button
//   variant="outlined"
//   sx={{ marginTop: "10px", textTransform: "none" }}
//   component="label"
// >
//   Browse Files
//   <input
//     type="file"
//     hidden
//     // accept="application/pdf"
//     // onChange={(e) => setFile(e.target.files[0])}
//     onChange={() => handleFileChange}
//   />
// </Button>
//                 </Box>
//               </Box>
//               {/* <Box>
//                 <Button
//                   variant="contained"
//                   sx={{
//                     width: "150px",
//                     borderRadius: "10px",
//                     textTransform: "none",
//                   }}
//                   LinkComponent="label"
//                 >
//                   Browse Files
//                   <input
//                     type="file"
//                     accept="application/pdf,.doc, .docx"
//                     hidden
//                     // onChange={handleFileChange}
//                     onChange={(event) => setFile(event.target.files[0])}
//                     style={{
//                       cursor: "pointer",
//                       // margin: "4px 0 10px 0",
//                       // width: "100%",
//                       // border: "1px solid #919191",
//                       // borderRadius: "6px",
//                       // padding: "4px",
//                     }}
//                   />
//                 </Button>
//               </Box> */}
//               <Box>
//                 <Typography textAlign="center">
//                   You can upload only one file for an assignment. If you wish to
//                   attach more files, kindly add them to a zip file and upload
//                   it.
//                 </Typography>
//               </Box>
//               <Box>
//                 <Typography textAlign="center">
//                   Maximum file size: 20 MB
//                 </Typography>
//               </Box>
//             </Box>
//             <Box>
//               <Typography color="primary" fontWeight="600">
//                 Or
//               </Typography>
//             </Box>
//             <Box
//               display="flex"
//               flexDirection="column"
//               alignItems="center"
//               gap={2}
//             >
//               <Typography variant="h5" fontWeight="500">
//                 Bigger File?
//               </Typography>
//               <Typography variant="body2" fontWeight="500">
//                 Please provide the Dropbox/ Google Drive link in the box below:
//               </Typography>
//               <Box>
//                 <TextField
//                   label="Link"
//                   fullWidth
//                   placeholder="Paste your link here"
//                   variant="outlined"
//                   autoComplete="off"
//                   // value={notificationName}
//                   // onChange={(e) => setNotificationName(e.target.value)}
//                   margin="normal"
//                 />
//                 <TextField
//                   label="Description"
//                   placeholder="Please add a description for your assignment..."
//                   autoComplete="off"
//                   multiline
//                   rows={5}
//                   fullWidth
//                   variant="outlined"
//                   // value={notificationDescription}
//                   // onChange={(e) => setNotificationDescription(e.target.value)}
//                   margin="normal"
//                 />
//               </Box>
//               <Button variant="contained" disabled>
//                 Submit
//               </Button>
//             </Box>
//           </Box>
//         </Box>
//       )}
//     </Box>
//   );
// };

// export default AssignmentWrapper;
