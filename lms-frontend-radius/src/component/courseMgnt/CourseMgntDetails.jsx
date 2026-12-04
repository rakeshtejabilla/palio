import React, { useEffect, useState } from "react";
import styled from "./CourseMgntWrapper.module.css";
import { Box, TextField, Typography } from "@mui/material";
import EditIconSvg from "../../assets/Icons/EditIconSvg";
import CloseIcon from "@mui/icons-material/Close";
import CustomSelection from "../CustomComponents/CustomSelection";

const CourseMgntDetails = ({ saveCourseData, storedCourseInfo }) => {
  const skillOptions = [
    {
      title: "Beginner",
      value: "BEGINNER",
    },
    {
      title: "Intermediate",
      value: "INTERMEDIATE",
    },
    {
      title: "Expert",
      value: "EXPERT",
    },
  ];
  const [editElmtId, setEditElmtId] = useState("");
  const [skillType, setSkillType] = useState(skillOptions[0].value);
  const [lessonContent, setLessonContent] = useState({
    title: "Lessons",
    value: "0",
  });

  const [duration, setDuration] = useState("0");

  // Prevent leading spaces in text fields
  const handleTextChange = (value) => {
    return value.replace(/^\s+/, "");
  };

  // Ensure positive numbers only
  const handleNumberChange = (value) => {
    if (value === "") return "";
    const num = parseInt(value, 10);
    return isNaN(num) || num < 0 ? "0" : num.toString();
  };

  // const handleTextField = (event, id) => {
  //   setLessonContent((prev) => ({
  //     ...prev,
  //     [id]: event.target.value,
  //   }));
  // };

  const handleTextField = (event, id) => {
    const value =
      id === "value"
        ? handleNumberChange(event.target.value)
        : handleTextChange(event.target.value);

    const updatedContent = {
      ...lessonContent,
      [id]: value,
    };

    setLessonContent(updatedContent);
  };

  const handleEditElmt = (elmId) => {
    setEditElmtId(elmId);
  };

  const handleSkillSelction = (value) => {
    setSkillType(value);
    saveCourseData("skill_level", value);
  };

  const handleDurationChange = (event) => {
    // setDuration(event.target.value);
    // saveCourseData("duration", event.target.value);
    const value = handleNumberChange(event.target.value);
    setDuration(value);
    saveCourseData("duration", value);
  };

  useEffect(() => {
    saveCourseData("course_content", [lessonContent]);
  }, [lessonContent]);

  // useEffect(() => {
  //   if (Object.keys(storedCourseInfo).length) {
  //     setSkillType(storedCourseInfo.skill_level.toUpperCase());
  //     setLessonContent(storedCourseInfo.course_content[0]);
  //     setDuration(storedCourseInfo.duration || "0");
  //   }
  // }, []);

  useEffect(() => {
    if (Object.keys(storedCourseInfo).length) {
      setSkillType(
        storedCourseInfo.skill_level?.toUpperCase() || skillOptions[0].value
      );
      setLessonContent(
        storedCourseInfo.course_content?.[0] || { title: "Lessons", value: "0" }
      );
      setDuration(storedCourseInfo.duration || "0");
    }
  }, [storedCourseInfo]);

  // console.log(lessonContent, "less");

  return (
    <Box
      sx={{ display: "flex", gap: "20px" }}
      onMouseLeave={editElmtId ? () => handleEditElmt("") : null}
    >
      <Box
        className={styled.course_mgnt_details_content}
        sx={{
          width: "300px",
          height: "160px",
          padding: "20px",
          position: "relative",
        }}
      >
        {editElmtId === "lessons" ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              padding: "10px",
            }}
          >
            <TextField
              variant="outlined"
              fullWidth
              placeholder="Lessons"
              label="Title"
              required
              size="small"
              value={lessonContent.title}
              onChange={(event) => handleTextField(event, "title")}
              // inputProps={{ maxLength: 50 }}
            ></TextField>
            <TextField
              variant="outlined"
              fullWidth
              placeholder="Count"
              label="Count"
              required
              type="number"
              size="small"
              value={lessonContent.value}
              onChange={(event) => handleTextField(event, "value")}
              // inputProps={{ 
              //   min: "0",
              //   step: "1"
              // }}
            ></TextField>
            <CloseIcon
              sx={{
                position: "absolute",
                top: 10,
                right: 10,
                cursor: "pointer",
              }}
              onClick={() => handleEditElmt("")}
            />
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: "500" }}>
              {lessonContent?.title}
            </Typography>
            <Typography>{lessonContent?.value} Videos</Typography>
            <EditIconSvg
              sx={{
                fontSize: "18px",
                "& path": {
                  fill: "#4a90e2 !important",
                },
                position: "absolute",
                top: 10,
                right: 10,
                cursor: "pointer",
              }}
              onClick={() => handleEditElmt("lessons")}
            />
          </Box>
        )}
      </Box>
      <Box sx={{ position: "relative", width: "300px", height: "160px" }}>
        {editElmtId === "skill" ? (
          <Box
            className={styled.course_mgnt_details_content}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              height: "160px",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: "500" }}>
              Skill Level
            </Typography>
            <CustomSelection
              options={skillOptions}
              defaultValue={skillType}
              onChange={handleSkillSelction}
              isDisabled={false}
            />
            <CloseIcon
              sx={{
                position: "absolute",
                top: 10,
                right: 10,
                cursor: "pointer",
              }}
              onClick={() => handleEditElmt("")}
            />
          </Box>
        ) : (
          <Box
            className={styled.course_mgnt_details_content}
            sx={{
              height: "160px",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: "500" }}>
              Skill Level
            </Typography>
            <CustomSelection
              options={skillOptions}
              defaultValue={skillType}
              onChange={handleSkillSelction}
              isDisabled={true}
            />
            <EditIconSvg
              sx={{
                fontSize: "18px",
                "& path": {
                  fill: "#4a90e2 !important",
                },
                position: "absolute",
                top: 10,
                right: 10,
                cursor: "pointer",
              }}
              onClick={() => handleEditElmt("skill")}
            />
          </Box>
        )}
      </Box>
      <Box sx={{ position: "relative", width: "300px", height: "160px" }}>
        {editElmtId === "duration" ? (
          <Box
            className={styled.course_mgnt_details_content}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              height: "160px",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: "500" }}>
              Duration
            </Typography>
            <TextField
              variant="outlined"
              fullWidth
              placeholder="Duration"
              label="Duration (in hours)"
              size="small"
              value={duration}
              onChange={handleDurationChange}
              type="number"
              // inputProps={{ 
              //   min: "0",
              //   step: "1"
              // }}
            />
            <CloseIcon
              sx={{
                position: "absolute",
                top: 10,
                right: 10,
                cursor: "pointer",
              }}
              onClick={() => handleEditElmt("")}
            />
          </Box>
        ) : (
          <Box
            className={styled.course_mgnt_details_content}
            sx={{
              height: "160px",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: "500" }}>
              Duration
            </Typography>
            <Typography>{duration} hours</Typography>
            <EditIconSvg
              sx={{
                fontSize: "18px",
                "& path": {
                  fill: "#4a90e2 !important",
                },
                position: "absolute",
                top: 10,
                right: 10,
                cursor: "pointer",
              }}
              onClick={() => handleEditElmt("duration")}
            />
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default CourseMgntDetails;
