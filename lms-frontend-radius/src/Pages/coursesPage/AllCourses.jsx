import React from "react";
import styled from "./AllCourses.module.css";
import {
  Box,
  Grid2,
  Stack,
  Typography,
  Skeleton,
  LinearProgress,
  Chip,
} from "@mui/material";
import logoImg from "../../assets/Rectangle 24.png";
import theme from "../../theme";
import EastIcon from "@mui/icons-material/East";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import { useNavigate } from "react-router-dom";

function AllCourses({ id, title, allCourse, screen, loading, progressData }) {
  const navigate = useNavigate();

  const handelCourseRoute = (id) => {
    navigate(`/courses/${id}`);
  };

  const navigateToCourses = () => {
    navigate(`/courses`);
  };

  const navigateToAllCoursesDiv = () => {
    const element = document.getElementById("allCourses");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navigateToAllCoursesPage = () => {
    navigate("/courses");
  };

  const requiredCourses = () => {
    let result = allCourse;
    if (allCourse?.length && screen === "home") {
      result = JSON.parse(JSON.stringify(allCourse))?.splice(0, 3);
    }
    return result;
  };

  const getCourseProgress = (courseId) => {
    if (!progressData || !progressData[courseId]) {
      return {
        completed: 0,
        total: 1, // Avoid division by zero
        percentage: 0,
      };
    }

    return {
      completed: progressData[courseId].completed_topics || 0,
      total: progressData[courseId].total_topics || 1,
      percentage: progressData[courseId].progress_percentage || 0,
    };
  };

  const ProgressDisplay = ({ progress }) => {
    return (
      <Box sx={{ width: "100%", mt: 1 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            Progress
          </Typography>
          <Typography variant="caption" fontWeight="bold">
            {progress.percentage}%
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={progress.percentage}
          sx={{
            height: 10,
            borderRadius: 5,
            backgroundColor: theme.palette.grey[300],
            "& .MuiLinearProgress-bar": {
              borderRadius: 5,
              backgroundColor: theme.palette.success.main,
            },
          }}
        />

        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.5 }}>
          <Chip
            label={`${progress.completed} completed`}
            size="small"
            sx={{
              backgroundColor: theme.palette.success.light,
              color: theme.palette.success.dark,
            }}
          />
          <Chip
            label={`${progress.total - progress.completed} remaining`}
            size="small"
            sx={{
              backgroundColor: theme.palette.grey[300],
              color: theme.palette.text.secondary,
            }}
          />
        </Box>
      </Box>
    );
  };

  return (
    <>
      {screen === "dashboard" ? (
        <div className={styled.dashboard_allCourses_main_container}>
          <Box
            className={styled.allcourses_container}
            sx={{
              width: { xs: "100%", sm: "100%", md: "100%" },
              borderRadius: "10px",
            }}
          >
            <Typography variant="h6" id={id}>
              {title}
            </Typography>
            {loading ? (
              <Grid2
                container
                spacing={2}
                style={{
                  display: "flex",
                  flexWrap: "nowrap",
                  // overflowX: "auto",
                }}
              >
                {[1, 2, 3, 4]?.map((data) => {
                  return (
                    <Grid2
                      key={data}
                      size={3}
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignContent: "center",
                        flexDirection: "column",
                        width: {
                          xs: "85%",
                          sm: "85%",
                          md: "22%",
                          lg: "22%",
                          xl: "22%",
                        },
                        gap: "20px",
                        flexShrink: 0,
                      }}
                    >
                      <Box
                        sx={{ pt: 0.5, marginBottom: "10px", height: "380px" }}
                      >
                        <Skeleton
                          variant="rectangular"
                          width="100%"
                          height="80%"
                          sx={{ borderRadius: "10px" }}
                        />
                        <Skeleton sx={{ borderRadius: "10px" }} />
                        <Skeleton width="60%" sx={{ borderRadius: "10px" }} />
                      </Box>
                    </Grid2>
                  );
                })}
              </Grid2>
            ) : (
              <Grid2
                container
                spacing={2}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  // overflowX: "auto",
                }}
              >
                {/* {requiredCourses()?.map((data, index) => { */}
                {requiredCourses()?.map((data) => {
                  // Get progress data for this course
                  const progress =
                    progressData && progressData[data.course_id]
                      ? {
                          completed:
                            progressData[data.course_id].completed_topics || 0,
                          total: progressData[data.course_id].total_topics || 1,
                          percentage:
                            progressData[data.course_id].progress_percentage ||
                            0,
                        }
                      : {
                          completed: 0,
                          total: 1,
                          percentage: 0,
                        };
                  return (
                    <Grid2
                      key={data.course_id}
                      size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                      sx={{
                        border: "1px solid",
                        borderColor: theme.palette.primary.main,
                        display: "flex",
                        justifyContent: "center",
                        flexDirection: "column",
                        padding: "10px",
                        borderRadius: "30px",
                        gap: "20px",
                        width: {
                          xs: "39%",
                          sm: "80%",
                          md: "47%",
                          lg: "26%",
                          xl: "20%",
                        },
                        height: "auto",
                        flexShrink: 0,
                        "&:hover": {
                          "& .east-icon": {
                            backgroundColor: `${theme.palette.primary.main}`,
                            color: "white",
                          },
                        },
                      }}
                    >
                      <img
                        src={data.course_image || logoImg}
                        style={{ borderRadius: "12px" }}
                        height="auto"
                        width="100%"
                        alt="img"
                      />
                      <Stack direction={"column"} gap={1}>
                        <Stack
                          direction={"row"}
                          justifyContent={"space-between"}
                          alignItems={"center"}
                        >
                          <Typography
                            variant="body1"
                            color="primary"
                            style={{
                              width: "auto",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {data.course_title}
                          </Typography>
                          <EastIcon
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
                            onClick={() => handelCourseRoute(data.course_id)}
                          />
                        </Stack>

                        {/* Progress Bar */}
                        {/* <Box sx={{ width: '100%' }}>
                        <LinearProgress
                          variant="determinate"
                          value={getCourseProgress(data.course_id)}
                          sx={{ height: 8, borderRadius: 4 }}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                          <Typography variant="caption">
                            {getCompletionText(data.course_id)}
                          </Typography>
                          <Typography variant="caption">
                            {getCourseProgress(data.course_id)}% complete
                          </Typography>
                        </Box>
                      </Box> */}

                        {/* <ProgressDisplay progress={progress} /> */}

                        {/* <Box sx={{ width: "100%", mt: 1 }}>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              mb: 0.5,
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Progress
                            </Typography>
                            <Typography variant="caption" fontWeight="bold">
                              {progress.percentage}%
                            </Typography>
                          </Box>

                          <LinearProgress
                            variant="determinate"
                            value={progress.percentage}
                            sx={{
                              height: 10,
                              borderRadius: 5,
                              backgroundColor: theme.palette.grey[300],
                              "& .MuiLinearProgress-bar": {
                                borderRadius: 5,
                                backgroundColor: theme.palette.success.main,
                              },
                            }}
                          />

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              mt: 0.5,
                            }}
                          >
                            <Chip
                              label={`${progress.completed} completed`}
                              size="small"
                              sx={{
                                backgroundColor: theme.palette.success.light,
                                color: theme.palette.success.dark,
                              }}
                            />
                            <Chip
                              label={`${progress.total - progress.completed} remaining`}
                              size="small"
                              sx={{
                                backgroundColor: theme.palette.grey[300],
                                color: theme.palette.text.secondary,
                              }}
                            />
                          </Box>
                        </Box> */}

                        <Typography
                          variant="caption"
                          sx={{
                            display: "-webkit-box",
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            WebkitLineClamp: 3,
                            lineHeight: "1.5",
                            maxHeight: "4.5em",
                          }}
                        >
                          {data.course_description}
                        </Typography>
                      </Stack>
                    </Grid2>
                  );
                })}
                {screen === "home" && allCourse?.length > 3 ? (
                  <Grid2
                    sx={{
                      border: "1px solid",
                      borderColor: theme.palette.primary.main,
                      display: {
                        xs: "none",
                        sm: "none",
                        md: "flex",
                        lg: "flex",
                        xl: "flex",
                      },
                      justifyContent: "center",
                      alignContent: "center",
                      flexDirection: "column",
                      padding: "10px",
                      borderRadius: "30px",
                      height: "100%",
                      width: {
                        xs: "85%",
                        sm: "85%",
                        md: "24%",
                        lg: "23%",
                        xl: "23%",
                      },
                      gap: "20px",
                      cursor: "pointer",
                      background: "#f7f7f7",
                      "&:hover": {
                        background: "#f7f7f7",
                        "& .east-icon": {
                          backgroundColor: `${theme.palette.primary.main}`,
                          color: "white",
                        },
                      },
                    }}
                    onClick={() => navigateToCourses()}
                    //
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Typography sx={{ textAlign: "center" }} color="primary">
                        View all ...
                      </Typography>
                      <EastIcon
                        className="east-icon"
                        color="primary"
                        sx={{
                          width: "40px",
                          height: "40px",
                          cursor: "pointer",
                          padding: "5px",
                          marginLeft: "10px",
                          borderRadius: "20px",
                          ":hover": {
                            backgroundColor: `${theme.palette.primary.main}`,
                            color: "white",
                          },
                        }}
                      />
                    </div>
                  </Grid2>
                ) : (
                  ""
                )}
                {title === "My Subjects" ? (
                  <Grid2
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignContent: "center",
                      flexDirection: "column",
                      padding: "10px",
                      borderRadius: "50%",
                      background: "secondary",
                      gap: "20px",
                      cursor: "pointer",
                      "&:hover": {
                        background: "#f7f7f7",
                      },
                    }}
                    onClick={() => navigateToAllCoursesPage()}
                  >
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
                  </Grid2>
                ) : (
                  ""
                )}
              </Grid2>
            )}
            {screen === "home" && allCourse?.length > 3 ? (
              <Typography
                variant="subtitle1"
                color="primary"
                sx={{
                  display: {
                    xs: "flex",
                    sm: "flex",
                    md: "none",
                    lg: "none",
                    xl: "none",
                  },
                  justifyContent: "center",
                  cursor: "pointer",
                  "&:hover": {
                    background: "#f7f7f7",
                  },
                }}
                onClick={() => navigateToCourses()}
              >
                View all
              </Typography>
            ) : (
              ""
            )}
          </Box>
        </div>
      ) : (
        <div className={styled.allCourses_main_container}>
          <Box
            className={styled.allcourses_container}
            sx={{
              width: {
                xs: "100%",
                sm: "100%",
                md: "75%",
                lg: "75%",
                xl: "75%",
              },
              borderRadius: "50px",
            }}
          >
            <Typography variant="h6" id={id}>
              {title}
            </Typography>
            {loading ? (
              <Grid2
                container
                spacing={2}
                style={{
                  display: "flex",
                  flexWrap: "nowrap",
                  // overflowX: "auto",
                }}
              >
                {[1, 2, 3, 4]?.map((data) => {
                  return (
                    <Grid2
                      key={data}
                      size={3}
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignContent: "center",
                        flexDirection: "column",
                        width: {
                          xs: "85%",
                          sm: "85%",
                          md: "22%",
                          lg: "22%",
                          xl: "22%",
                        },
                        gap: "20px",
                        flexShrink: 0,
                      }}
                    >
                      <Box
                        sx={{ pt: 0.5, marginBottom: "10px", height: "380px" }}
                      >
                        <Skeleton
                          variant="rectangular"
                          width="100%"
                          height="80%"
                          sx={{ borderRadius: "10px" }}
                        />
                        <Skeleton sx={{ borderRadius: "10px" }} />
                        <Skeleton width="60%" sx={{ borderRadius: "10px" }} />
                      </Box>
                    </Grid2>
                  );
                })}
              </Grid2>
            ) : (
              <Grid2
                container
                spacing={2}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  // overflowX: "auto",
                }}
              >
                {requiredCourses()?.map((data, index) => {
                  return (
                    <Grid2
                      key={data.course_id}
                      size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                      sx={{
                        border: "1px solid",
                        borderColor: theme.palette.primary.main,
                        display: "flex",
                        justifyContent: "center",
                        flexDirection: "column",
                        padding: "10px",
                        borderRadius: "30px",
                        gap: "20px",
                        width: {
                          xs: "30%",
                          sm: "30%",
                          md: "48%",
                          lg: "23%",
                          xl: "24%",
                        },
                        flexShrink: 0,
                        "&:hover": {
                          "& .east-icon": {
                            backgroundColor: `${theme.palette.primary.main}`,
                            color: "white",
                          },
                        },
                      }}
                    >
                      <img
                        src={data.course_image || logoImg}
                        style={{ borderRadius: "12px" }}
                        height="auto"
                        width="100%"
                        className={styled.course_image}
                        alt="img"
                      />
                      <Stack direction={"column"} gap={1}>
                        <Stack
                          direction={"row"}
                          justifyContent={"space-between"}
                          alignItems={"center"}
                        >
                          <Typography
                            variant="body1"
                            style={{
                              width: "auto",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                            color="primary"
                          >
                            {data.course_title}
                          </Typography>
                          <EastIcon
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
                            onClick={() => handelCourseRoute(data.course_id)}
                          />
                        </Stack>

                        <Typography
                          variant="caption"
                          sx={{
                            display: "-webkit-box",
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            WebkitLineClamp: 3,
                            lineHeight: "1.5",
                            maxHeight: "4.5em",
                          }}
                        >
                          {data.course_description}
                        </Typography>
                      </Stack>
                    </Grid2>
                  );
                })}
                {screen === "home" && allCourse?.length > 3 ? (
                  <Grid2
                    sx={{
                      border: "1px solid",
                      borderColor: theme.palette.primary.main,
                      display: {
                        xs: "none",
                        sm: "none",
                        md: "flex",
                        lg: "flex",
                        xl: "flex",
                      },
                      justifyContent: "center",
                      alignContent: "center",
                      flexDirection: "column",
                      padding: "10px",
                      borderRadius: "30px",
                      // height: "100%",
                      width: {
                        xs: "30%",
                        sm: "30%",
                        md: "48%",
                        lg: "23%",
                        xl: "23%",
                        //
                      },
                      gap: "20px",
                      cursor: "pointer",
                      background: "#f7f7f7",
                      "&:hover": {
                        background: "#f7f7f7",
                        "& .east-icon": {
                          backgroundColor: `${theme.palette.primary.main}`,
                          color: "white",
                        },
                      },
                    }}
                    onClick={() => navigateToCourses()}
                    //
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Typography sx={{ textAlign: "center" }} color="primary">
                        View all ...
                      </Typography>
                      <EastIcon
                        className="east-icon"
                        color="primary"
                        sx={{
                          width: "40px",
                          height: "40px",
                          cursor: "pointer",
                          padding: "5px",
                          marginLeft: "10px",
                          borderRadius: "20px",
                          ":hover": {
                            backgroundColor: `${theme.palette.primary.main}`,
                            color: "white",
                          },
                        }}
                      />
                    </div>
                  </Grid2>
                ) : (
                  ""
                )}
                {title === "My Subjects" ? (
                  <Grid2
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignContent: "center",
                      flexDirection: "column",
                      padding: "10px",
                      borderRadius: "50%",
                      // height: "100%",
                      background: "secondary",
                      gap: "20px",
                      cursor: "pointer",
                      "&:hover": {
                        background: "#f7f7f7",
                      },
                    }}
                    onClick={() => navigateToAllCoursesDiv()}
                  >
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
                  </Grid2>
                ) : (
                  ""
                )}
              </Grid2>
            )}
            {screen === "home" && allCourse?.length > 3 ? (
              <Typography
                variant="subtitle1"
                color="primary"
                sx={{
                  display: {
                    xs: "flex",
                    sm: "flex",
                    md: "none",
                    lg: "none",
                    xl: "none",
                  },
                  justifyContent: "center",
                  cursor: "pointer",
                  "&:hover": {
                    background: "#f7f7f7",
                  },
                }}
                onClick={() => navigateToCourses()}
              >
                View all
              </Typography>
            ) : (
              ""
            )}
          </Box>
        </div>
      )}
    </>
  );
}

export default AllCourses;
