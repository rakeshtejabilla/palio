import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  IconButton,
  useMediaQuery,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIconSvg from "../../assets/Icons/EditIconSvg";
import DoneIcon from "@mui/icons-material/Done";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styles from "./HeaderInfo.module.css";

const HeaderInfo = ({ onPublish, storedQuizInfo, quizTitle }) => {
  const isMobile = useMediaQuery("(max-width:768px)");
  const { subTopicTitle: initialSubTopicTitle } = useLocation().state || {};
  const navigate = useNavigate();
  const { courseId } = useParams();

  const [subTopicTitle, setSubTopicTitle] = useState(
    initialSubTopicTitle || quizTitle || "Untitled"
  );
  const [isEditing, setIsEditing] = useState(false);

  // useEffect(() => {
  //   if(storedQuizInfo?.quiz_id){
  //     setSubTopicTitle(storedQuizInfo.quiz_title);
  //     // console.log()
  //   }
  // }, []);

  const handleBackClick = () => {
    // navigate(-1, {
    navigate(`/dashboard/edit/course/${courseId}`, {
      state: {
        showTopics: true,
        activeTab: 1,
        selectedComponent: "topics",
      },
    });
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleTitleChange = (event) => {
    setSubTopicTitle(event.target.value);
  };

  const handleSaveTitle = () => {
    setIsEditing(false);
  };

  return (
    <div className={styles.headerContainer}>
      <div className={styles.leftSection}>
        <Button
          size="small"
          // className={styles.backButton}
          onClick={handleBackClick}
        >
          <ArrowBackIcon />
          {/* {!isMobile && <span>Edited just now</span>} */}
        </Button>
        <div className={styles.titleSection}>
          {isEditing ? (
            <TextField
              variant="outlined"
              value={subTopicTitle}
              onChange={handleTitleChange}
              onBlur={handleSaveTitle}
              // onKeyPress={(event) => event.key === "Enter" && handleSaveTitle()}
              onKeyDown={(event) => event.key === "Enter" && handleSaveTitle()}
              autoFocus
            />
          ) : (
            <h3>{subTopicTitle}</h3>
          )}

          <IconButton onClick={isEditing ? handleSaveTitle : handleEditClick}>
            {isEditing ? (
              <DoneIcon color="primary" />
            ) : (
              <EditIconSvg
                sx={{
                  "& path": { fill: "#4a90e2 !important" },
                  marginRight: "8px",
                  fontSize: "18px",
                }}
              />
            )}
          </IconButton>
        </div>
      </div>
    </div>
  );
};

export default HeaderInfo;
