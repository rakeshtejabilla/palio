import React, { useState, useEffect } from "react";
import {
  Typography,
  Box,
  Grid2,
  List,
  ListItem,
  ListItemText,
  IconButton,
  TextField,
} from "@mui/material";
import DeleteIconSvg from "../../assets/Icons/DeleteIconSvg";
import EditIconSvg from "../../assets/Icons/EditIconSvg";
import {
  AddCircleOutlineOutlined as AddCircleOutlineOutlinedIcon,
  Done as DoneIcon,
} from "@mui/icons-material";

const CourseMgntLearningIntro = ({ saveCourseData, storedCourseInfo }) => {
  const [descriptionList, setDescriptionList] = useState([]);

  const [editElmtId, setEditElmtId] = useState(null);

  const addNewListItem = () => {
    setDescriptionList((prev) => [
      ...prev,
      { id: prev.length + 1, description: "Add description" },
    ]);
  };

  const handleEditElmt = (id) => {
    setEditElmtId(id);
  };

  const handleDelete = (id) => {
    setDescriptionList((prevList) => prevList.filter((item) => item.id !== id));
  };

  const handleSave = () => {
    setEditElmtId(null);
  };

  const handleInputText = (id, value) => {
    setDescriptionList((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, description: value ? value : item.description }
          : item
      )
    );
  };

  useEffect(() => {
    saveCourseData(
      "what_you_will_learn",
      descriptionList.length
        ? descriptionList.map((item) => item.description)
        : []
    );
  }, [descriptionList]);

  useEffect(() => {
    if (Object.keys(storedCourseInfo).length) {
      setDescriptionList(storedCourseInfo.what_you_will_learn);
    }
  }, []);

  return (
    <Box
      sx={{ padding: "30px", minHeight: "500px" }}
      onMouseLeave={editElmtId ? () => handleEditElmt(null) : null}
    >
      <Typography variant="h6">What you will learn</Typography>
      <Grid2 xs={12} md={6}>
        <List>
          {descriptionList.map((item) =>
            editElmtId === item.id ? (
              <ListItem key={item.id} sx={{ paddingX: "0px" }}>
                <ListItemText>
                  <TextField
                    variant="outlined"
                    fullWidth
                    placeholder="Add description"
                    multiline
                    rows={4}
                    value={item.description}
                    // onChange={(event) =>
                    //   handleInputText(item.id, event.target.value)
                    // }
                    onChange={(event) => {
                      const value = event.target.value.replace(/^\s+/, "");
                      handleInputText(item.id, value);
                    }}
                  />
                </ListItemText>
                <IconButton
                  edge="end"
                  aria-label="done"
                  onClick={() => handleEditElmt(null)}
                >
                  <DoneIcon color="primary" />
                </IconButton>
              </ListItem>
            ) : (
              <ListItem
                key={item.id}
                sx={{
                  backgroundColor: "#f5f5f5",
                  borderRadius: "10px",
                  marginBottom: "10px",
                }}
              >
                <IconButton edge="start" aria-label="done">
                  <DoneIcon color="primary" />
                </IconButton>
                <ListItemText
                  primary={
                    <Typography variant="body2">{item.description}</Typography>
                  }
                />
                <IconButton
                  edge="end"
                  aria-label="edit"
                  sx={{ marginRight: "5px" }}
                  size="small"
                  onClick={() => handleEditElmt(item.id)}
                >
                  <EditIconSvg
                    sx={{
                      fontSize: "18px",
                      "& path": {
                        fill: "#4a90e2 !important",
                      },
                    }}
                  />
                </IconButton>
                <IconButton
                  edge="end"
                  aria-label="delete"
                  size="small"
                  onClick={() => handleDelete(item.id)}
                >
                  <DeleteIconSvg sx={{ fontSize: "18px" }} />
                </IconButton>
              </ListItem>
            )
          )}
        </List>
      </Grid2>
      <Box
        sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <AddCircleOutlineOutlinedIcon
          color="primary"
          fontSize="large"
          sx={{ cursor: "pointer" }}
          onClick={() => addNewListItem()}
        />
      </Box>
    </Box>
  );
};

export default CourseMgntLearningIntro;
