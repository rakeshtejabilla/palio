import React, { useEffect, useState } from "react";
import styled from "./DashBoardCourseMgmnt.module.css";
import {
  Box,
  Typography,
  Grid2,
  Stack,
  Button,
  Tooltip,
  Backdrop,
  CircularProgress,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Alert,
} from "@mui/material";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import Popover from "@mui/material/Popover";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import PopupState, { bindTrigger, bindPopover } from "material-ui-popup-state";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import VideoCameraFrontOutlinedIcon from "@mui/icons-material/VideoCameraFrontOutlined";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import EditIconSvg from "../../assets/Icons/EditIconSvg";
import DeleteIconSvg from "../../assets/Icons/DeleteIconSvg";
import theme from "../../theme";
import { useNavigate } from "react-router-dom";
import {
  adminLiveSessionApi,
  deleteCourseApi,
  getAllCourseInfoApi,
  publishCourseRestApi,
} from "../../service/services/moduleApi";

const DashBoardCourseMgmnt = () => {
  const navigate = useNavigate();
  const [screenLoader, setScreenLoader] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [courseToUnpublish, setCourseToUnpublish] = useState(null);
  const [draftList, setDraftList] = useState([]);

  const navigateToCreateCourse = () => {
    navigate("/dashboard/create/course");
  };

  const navigateToEditCourse = (courseId) => {
    navigate(`/dashboard/edit/course/${courseId}`);
  };

  // const deleteCourse = async (course_id, popupState) => {
  //   // let payload = {
  //   //   course_id: course_id,
  //   // };
  //   popupState.close();
  //   try {
  //     setScreenLoader(true);
  //     const response = deleteCourseApi(course_id);
  //     if (response?.data === "Deleted Course") {
  //       await getAllCoursesData();
  //     }
  //     console.log(response);
  //   } catch (error) {
  //     console.log(error);
  //   }finally{
  //     setScreenLoader(false);
  //   }
  // };

  const deleteCourse = async (course_id, popupState) => {
    popupState.close();
    setScreenLoader(true); // Show loader when deletion starts
    let payload = {
      course_id: course_id,
    };
    try {
      const response = await deleteCourseApi(payload); // Add await here
      // console.log(response); // Should log "Deleted Course"
      setOpenSnackbar(true);
      setSnackbarMessage("Course deleted successfully!");
      await getAllCoursesData(); // Refresh the data after successful deletion
    } catch (error) {
      console.log(error);
      setOpenSnackbar(true);
      setSnackbarMessage("Failed to delete course");
    } finally {
      setScreenLoader(false); // Hide loader when operation completes
    }
  };

  const getAllCoursesData = async () => {
    try {
      setScreenLoader(true);
      const { data } = await getAllCourseInfoApi();
      const liveClassTitlesArray = [];
      if (data?.getAllCourse) {
        setDraftList([...data.getAllCourse]);
      }
    } catch (e) {
      throw e;
    } finally {
      setScreenLoader(false);
    }
  };

  const handleLiveClassButton = async (subTopic, popupState) => {
    let response;
    try {
      if (subTopic.type === "live-class") {
        response = await adminLiveSessionApi(subTopic.sub_topic_id);
      }
    } catch (error) {
      throw error;
    } finally {
      popupState.close();
      window.open(response, "_blank");
    }
  };

  const handlePublish = async (data, popupState) => {
    // console.log(data);
    setScreenLoader(true);
    let response;
    setScreenLoader(true);
    const payload = {
      courseId: data.course_id,
      is_published: true,
    };
    try {
      response = await publishCourseRestApi(payload);
      popupState.close();
    } catch (e) {
      throw e;
    } finally {
      if (response.is_published === true) {
        setOpenSnackbar(true);
        setSnackbarMessage("Course published successfully!");
      }
      getAllCoursesData();
      setScreenLoader(false);
      return response;
    }
  };

  const handleUnpublish = (data, popupState) => {
    setCourseToUnpublish(data);
    setOpenDialog(true);
    popupState.close();
  };

  const confirmUnpublish = async () => {
    setOpenDialog(false);
    setScreenLoader(true);
    let response;
    if (courseToUnpublish) {
      const payload = {
        courseId: courseToUnpublish.course_id,
        is_published: false,
      };
      try {
        response = await publishCourseRestApi(payload);
        setOpenDialog(false);
      } catch (e) {
        throw e;
      } finally {
        if (response.is_published === false) {
          setOpenSnackbar(true);
          setSnackbarMessage("Course unpublished successfully!");
        }
        getAllCoursesData();
        setScreenLoader(false);
        return response;
      }
    }
  };

  const handleStudentsEnrolled = (course_id, popupState) => {
    navigate(`/course/${course_id}/students-enrolled`);
  };

  useEffect(() => {
    getAllCoursesData();
  }, []);

  return (
    <div className={styled.dashboard_course_mgmnt_conatiner}>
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
        <Box id="course_management">
          <Grid2
            container
            spacing={3}
            style={{
              display: "flex",
              alignItems: "center",
              // padding: "10px",
            }}
          >
            {draftList?.map((data, index) => {
              return (
                <Grid2
                  key={data.course_id}
                  size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                  sx={{
                    // border: "1px solid",
                    // borderColor: theme.palette.primary.main,
                    display: "flex",
                    backgroundColor:"#fff",
                    boxShadow:3,
                    justifyContent: "center",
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
                    //   md: "380px",
                    // },
                    flexShrink: 0,
                  }}
                >
                  {data?.course_image ? (
                    <Box>
                      <img
                        src={data.course_image}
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
                        border:"1px solid #ddd",
                        width: {
                          xs: "400px",
                          md: "210px",
                        },
                        height: {
                          xs: "400px",
                          md: "200px",
                        },
                        borderRadius: "8px",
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
                        />
                        <Typography
                          variant="body1"
                          color="textDisabled"
                          sx={{ textAlign: "center" }}
                        >
                          Add Image
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  <Stack direction={"column"}>
                    <Box
                      display="flex"
                      alignItems="start"
                      justifyContent="space-between"
                    >
                      <Box
                      >
                        <Typography
                          component="span"
                          variant="subtitle2"
                          // color="primary"
                          sx={{
                            display: "-webkit-box",
                            WebkitBoxOrient: "vertical",
                            // overflow: "hidden",
                            WebkitLineClamp: 1,
                            lineHeight: "1.5",
                            maxHeight: "2.5em",
                            minHeight: "2.5em",
                            fontWeight: "600",
                          }}
                        >
                          {data.course_title}{" "}
                        </Typography>
                       
                      </Box>
                      <Box display="flex">
                        {data.is_published ? (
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
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <Typography
                        component="span"
                        variant="caption"
                        sx={{
                          display: "-webkit-box",
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          WebkitLineClamp: 2,
                          lineHeight: "1.5",
                          maxHeight: "3em",
                          minHeight: "3em",
                        }}
                      >
                        {data.course_description || "Description"}
                      </Typography>
                    </Box>
                  </Stack>
                  <Box
                    display="flex"
                    width="100%"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box display="flex">
                      <PopupState
                        variant="popover"
                        popupId="demo-popup-popover"
                      >
                        {(popupState) => (
                          <div>
                            {data.topic.some((topic) =>
                              topic.subTopic.some(
                                (subTopic) => subTopic.type === "live-class"
                              )
                            ) && (
                              <Button
                                sx={{
                                  minWidth: "40px",
                                  padding: "0px",
                                }}
                                {...bindTrigger(popupState)}
                              >
                                <VideoCameraFrontOutlinedIcon color="primary" />
                              </Button>
                            )}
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
                                padding={1}
                              >
                                {data.topic.some((topic) =>
                                  topic.subTopic.some(
                                    (subTopic) => subTopic.type === "live-class"
                                  )
                                ) ? (
                                  data.topic.map((topic, index) => {
                                    return topic.subTopic.map(
                                      (subTopic) =>
                                        subTopic.type === "live-class" && (
                                          <Button
                                            key={subTopic.sub_topic_id}
                                            onClick={() =>
                                              handleLiveClassButton(
                                                subTopic,
                                                popupState
                                              )
                                            }
                                          >
                                            {subTopic.sub_topic_title}
                                          </Button>
                                        )
                                    );
                                  })
                                ) : (
                                  <Typography
                                    variant="body2"
                                    color="textSecondary"
                                  >
                                    No live class created
                                  </Typography>
                                )}
                              </Box>
                            </Popover>
                          </div>
                        )}
                      </PopupState>
                    </Box>
                    <Box display="flex">
                      <Box display="flex">
                        <Button
                          size="small"
                          sx={{
                            minWidth: "55px",
                            padding: "0px",
                          }}
                          onClick={() => navigateToEditCourse(data.course_id)}
                        >
                          <Typography
                            sx={{
                              cursor: "pointer",
                              textTransform: "none",
                              display: "flex",
                              justifyContent: "start",
                              alignItems: "center",
                            }}
                            color="primary"
                            fontSize="15px"
                            fontWeight="500"
                          >
                            <EditIconSvg
                              sx={{
                                fontSize: "16px",
                                marginRight: "4px",
                                "& path": {
                                  fill: "#4a90e2 !important",
                                },
                                marginBottom: "2px",
                              }}
                            />
                            Edit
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
                                      Publish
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
                                      Unpublish
                                    </Typography>
                                  </Button>
                                  <Divider />
                                  <Button
                                    sx={{
                                      width: "100%",
                                      display: "flex",
                                      justifyContent: "flex-start",
                                    }}
                                    onClick={() =>
                                      handleStudentsEnrolled(
                                        data.course_id,
                                        popupState
                                      )
                                    }
                                  >
                                    <Typography
                                      textTransform="none"
                                      fontWeight="600"
                                    >
                                      Students Enrolled
                                    </Typography>
                                  </Button>
                                  <Divider />
                                  <Button
                                    sx={{
                                      width: "100%",
                                      display: "flex",
                                      justifyContent: "flex-start",
                                    }}
                                    onClick={() =>
                                      deleteCourse(data.course_id, popupState)
                                    }
                                  >
                                    <Typography
                                      textTransform="none"
                                      fontWeight="600"
                                    >
                                      Delete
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
              );
            })}
            <Grid2
              sx={{
                display: "flex",
                justifyContent: "center",
                alignContent: "center",
                flexDirection: "column",
                padding: "10px",
                borderRadius: "50%",
                height: "100%",
                background: "secondary",
                gap: "20px",
                cursor: "pointer",
                "&:hover": {
                  background: "#f7f7f7",
                },
              }}
              onClick={() => navigateToCreateCourse()}
            >
              <Tooltip title="Add Course">
                <AddCircleOutlineOutlinedIcon
                  color="primary"
                  sx={{
                    width: "40px",
                    height: "40px",
                    cursor: "pointer",
                    padding: "5px",

                    borderRadius: "20px",
                  }}
                />
              </Tooltip>
            </Grid2>
          </Grid2>
        </Box>
      )}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={3000}
        onClose={() => setOpenSnackbar(false)}
      >
        <Alert
          onClose={() => setOpenSnackbar(false)}
          severity="success"
          sx={{ backgroundColor: "#000", color: "white" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Confirm Unpublish</DialogTitle>
        <DialogContent>
          <Typography>Do you really want to unpublish the course?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={confirmUnpublish} color="primary">
            Yes
          </Button>
          <Button onClick={() => setOpenDialog(false)} color="primary">
            No
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default DashBoardCourseMgmnt;
