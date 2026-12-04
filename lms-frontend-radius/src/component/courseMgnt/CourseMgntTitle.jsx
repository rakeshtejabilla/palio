import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  IconButton,
  Snackbar,
  Alert,
} from "@mui/material";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import DeleteIconSvg from "../../assets/Icons/DeleteIconSvg";
import EditIconSvg from "../../assets/Icons/EditIconSvg";
import CloseIcon from "@mui/icons-material/Close";
import {
  ConvertImageToBase64,
  ExtractBase64String,
} from "../../service/imgToBase64";

const CourseMgntTitle = ({ saveCourseData, storedCourseInfo }) => {
  const [editElmtId, setEditElmtId] = useState("");
  const [dummyData, setDummyData] = useState({
    imgUrl: "",
    course_title: "",
    course_description: "",
  });
  const [isHovered, setIsHovered] = useState(false);
  const [error, setError] = useState({
    open: false,
    message: "",
  });

  const handleEditElmt = (elmtId) => {
    setEditElmtId(elmtId);
  };

  const handleChange = (keyName, value) => {
    setDummyData((prev) => ({ ...prev, [keyName]: value }));
    saveCourseData(keyName, value);
  };

  // const handleChange = (keyName, value) => {
  //   // Trim the value if it's a string (for title and description)
  //   const processedValue =
  //     typeof value === "string" ? value.trimStart() : value;

  //   setDummyData((prev) => ({ ...prev, [keyName]: processedValue }));
  //   saveCourseData(keyName, processedValue);
  // };

  // const trimLeadingSpaces = (value) => {
  //   return value.replace(/^\s+/, "");
  // };

  const fileInputRef = useRef(null);

  const handleIconClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  // const handleFileChange = (event) => {
  //   const file = event.target.files[0];
  //   if (file) {
  //     handleChange("file", event.target.files[0]);
  //     ConvertImageToBase64(file)
  //       .then((base64String) => {
  //         setDummyData((prev) => ({
  //           ...prev,
  //           imgUrl: ExtractBase64String(base64String),
  //         }));
  //       })
  //       .catch((error) => {
  //         console.error("Error converting file to base64:", error);
  //       });
  //   } else {
  //     console.warn("No file selected or file input reset.");
  //   }
  // };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) {
      handleChange("file", null);
      handleChange("course_image", null);
      // console.warn("No file selected or file input reset.");
      return;
    }

    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      setError({
        open: true,
        message: "Please select a valid image file (JPEG, JPG, or PNG)",
      });
      return;
    }

    // Validate file size (optional - example for 5MB limit)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setError({
        open: true,
        message: "Image size should be less than 5MB",
      });
      return;
    }

    // Process valid file
    // handleChange("file", file);
    // ConvertImageToBase64(file)
    //   .then((base64String) => {
    //     setDummyData((prev) => ({
    //       ...prev,
    //       imgUrl: ExtractBase64String(base64String),
    //     }));
    //   })
    //   .catch((error) => {
    //     console.error("Error converting file to base64:", error);
    //     setError({
    //       open: true,
    //       message: "Error processing image. Please try again.",
    //     });
    //   });
    handleChange("file", file);
    ConvertImageToBase64(file)
      .then((base64String) => {
        const imgUrl = ExtractBase64String(base64String);
        setDummyData((prev) => ({
          ...prev,
          imgUrl,
        }));
        // Also save the image URL to course data
        saveCourseData("course_image", imgUrl);
      })
      .catch((error) => {
        console.error("Error converting file to base64:", error);
        setError({
          open: true,
          message: "Error processing image. Please try again.",
        });
        // Clear any partial data if conversion fails
        handleChange("file", null);
        handleChange("course_image", null);
      });
  };

  // const handleDeleteClick = () => {
  //   setDummyData((prev) => ({
  //     ...prev,
  //     imgUrl: null,
  //   }));
  // };

  const handleDeleteClick = () => {
    setDummyData((prev) => ({
      ...prev,
      imgUrl: null,
    }));
    // Also clear the file reference in the course data
    saveCourseData("file", null);
    saveCourseData("course_image", null); // Clear the image URL reference
  };

  const handleCloseError = () => {
    setError({ ...error, open: false });
  };

  useEffect(() => {
    if (Object.keys(storedCourseInfo).length) {
      setDummyData({
        imgUrl: storedCourseInfo.course_image,
        course_title: storedCourseInfo.course_title,
        course_description: storedCourseInfo.course_description,
      });
    }
  }, []);

  return (
    <Box
      sx={{ padding: "20px" }}
      onMouseLeave={editElmtId ? () => handleEditElmt("") : null}
    >
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept="image/*"
        onChange={handleFileChange}
      />
      <Snackbar
        open={error.open}
        autoHideDuration={6000}
        onClose={handleCloseError}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseError}
          variant="filled"
          severity="error"
          sx={{ width: "100%" }}
        >
          {error.message}
        </Alert>
      </Snackbar>
      {dummyData?.imgUrl ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            position: "relative",
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <img
            src={
              dummyData.imgUrl.includes("https")
                ? dummyData.imgUrl
                : `data:image/jpeg;base64,${dummyData.imgUrl}`
            }
            alt="img"
            style={{ height: "100%", width: "100%", borderRadius: "10px" }}
          ></img>
          {isHovered && (
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                display: "flex",
                gap: "20px",
              }}
            >
              <IconButton
                sx={{
                  border: "1px solid #4a90e2",
                  background: "white",
                  "&:hover": {
                    background: "white",
                    filter: "drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.4))",
                  },
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleIconClick();
                }}
              >
                <EditIconSvg
                  sx={{
                    "& path": {
                      fill: "#4a90e2 !important",
                    },
                  }}
                />
              </IconButton>
              <IconButton
                onClick={() => handleDeleteClick()}
                sx={{
                  border: "1px solid #4a90e2",
                  background: "white",
                  "&:hover": {
                    background: "white",
                    filter: "drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.4))",
                  },
                }}
              >
                <DeleteIconSvg />
              </IconButton>
            </Box>
          )}
        </Box>
      ) : (
        <Box
          sx={{
            background: "#f5f5f5",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "350px",
            borderRadius: "40px",
          }}
        >
          <Box textAlign="center">
            <AddCircleOutlineOutlinedIcon
              sx={{
                width: "40px",
                height: "40px",
                cursor: "pointer",
                padding: "5px",
                borderRadius: "20px",
              }}
              onClick={handleIconClick}
            />
            <Typography
              variant="body1"
              color="textDisabled"
              sx={{ textAlign: "center" }}
            >
              Add Image (JPEG, JPG, or PNG)
            </Typography>
          </Box>
        </Box>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "2fr 3fr",
          gap: "20px",
          padding: "20px",
        }}
      >
        <Box sx={{ padding: "5px" }}>
          {dummyData?.course_title &&
          editElmtId !== "courseTitle" &&
          editElmtId !== "" ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <Typography variant="h5">{dummyData.course_title}</Typography>
              <EditIconSvg
                sx={{
                  fontSize: "18px",
                  "& path": {
                    fill: "#4a90e2 !important",
                  },
                }}
                onClick={() => handleEditElmt("courseTitle")}
              />
            </Box>
          ) : (
            <Box sx={{ display: "flex", justifyItems: "center", gap: "10px" }}>
              <TextField
                variant="outlined"
                fullWidth
                required
                placeholder="Title"
                label="Title"
                value={dummyData?.course_title ? dummyData?.course_title : ""}
                // onChange={(event) =>
                //   handleChange(
                //     "course_title",
                //     trimLeadingSpaces(event.target.value)
                //   )
                // }
                // onChange={(event) =>
                //   handleChange("course_title", event.target.value)
                // }
                onChange={(event) => {
                  // Remove leading spaces
                  const value = event.target.value.replace(/^\s+/, "");
                  handleChange("course_title", value);
                }}
              />
              <CloseIcon
                sx={{
                  cursor: "pointer",
                  marginLeft: "10px",
                }}
                onClick={() => handleEditElmt("")}
              />
            </Box>
          )}
        </Box>
        <Box sx={{ padding: "5px" }}>
          {dummyData?.course_description &&
          editElmtId !== "courseDesc" &&
          editElmtId !== "" ? (
            <Box sx={{ display: "flex", justifyItems: "center", gap: "10px" }}>
              <Typography variant="body2">
                {dummyData.course_description}
              </Typography>
              <EditIconSvg
                sx={{
                  fontSize: "18px",
                  "& path": {
                    fill: "#4a90e2 !important",
                  },
                }}
                onClick={() => handleEditElmt("courseDesc")}
              />
            </Box>
          ) : (
            <Box sx={{ display: "flex", justifyItems: "center", gap: "10px" }}>
              <TextField
                variant="outlined"
                fullWidth
                placeholder="Description"
                label="Description"
                multiline
                rows={4}
                value={
                  dummyData?.course_description
                    ? dummyData.course_description
                    : ""
                }
                // onChange={(event) =>
                //   handleChange("course_description", event.target.value)
                // }
                onChange={(event) => {
                  // Remove leading spaces
                  const value = event.target.value.replace(/^\s+/, "");
                  handleChange("course_description", value);
                }}
              />
              <CloseIcon
                sx={{
                  cursor: "pointer",
                  marginLeft: "10px",
                }}
                onClick={() => handleEditElmt("")}
              />
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default CourseMgntTitle;
