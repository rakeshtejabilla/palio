import {
  Box,
  Button,
  Divider,
  Grid2,
  Popover,
  Stack,
  Typography,
} from "@mui/material";
import styled from "../../Pages/palio/PalioDeepSubTopics.module.css";
import PopupState, { bindPopover, bindTrigger } from "material-ui-popup-state";
import theme from "../../theme";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import maths from "../../assets/palio/maths.png";
import science from "../../assets/palio/science.png";
import chemistry from "../../assets/palio/chemistry.png";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export default function PalioTeacherDeepSubTopicsPage() {
  const params = useParams();
  const selectedSubject = params.subject;
  const selectedTopic = params.topic;
  const selectedClass = params.cls;
  const selectedSubtopic = params.subtopic;
  const navigate = useNavigate();
  //   console.log(params);

  const handleOpenPalioSubject = (cls, subject, topic, subtopic) => {
    navigate(
      `/palio-teacher-deepsubtopics-page/${cls}/${subject}/${topic}/${subtopic}`
    );
  };

  const handleDeepSubTopicBtn = () => {
    navigate(`/palio-teacher-subtopics-page/${selectedClass}/${selectedSubject}/${selectedTopic}`)
  }

  //   const subTopicsToRender =
  //     data?.classes
  //       ?.filter((cls) => cls.id === selectedClass)
  //       .flatMap((cls) =>
  //         cls.subjects.flatMap((subject) =>
  //           subject.topics
  //             .filter((topic) => topic.id === selectedTopic)
  //             .flatMap((topic) =>
  //               topic.subTopics?.map((subTopic) => ({
  //                 cls,
  //                 subject,
  //                 topic,
  //                 subTopic,
  //               }))
  //             )
  //         )
  //       ) || [];

  const deepSubTopicsToRender =
    data?.classes
      ?.filter((cls) => cls.id === selectedClass)
      .flatMap((cls) =>
        cls.subjects
          .filter((subject) => subject.id === selectedSubject)
          .flatMap((subject) =>
            subject.topics
              .filter((topic) => topic.id === selectedTopic)
              .flatMap((topic) =>
                topic.subTopics
                  ?.filter((subTopic) => subTopic.id === selectedSubtopic)
                  .flatMap((subTopic) =>
                    subTopic.deepSubTopics?.map((deepSubTopic) => ({
                      cls,
                      subject,
                      topic,
                      subTopic,
                      deepSubTopic,
                    }))
                  )
              )
          )
      ) || [];

  return (
    <Box>
      <Box display="flex" justifyContent="center">
        <Box
          sx={{
            width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
          }}
        >
          <Button
            onClick={() => handleDeepSubTopicBtn()}
            sx={{ marginBottom: "15px", borderRadius: "5px", marginTop:"10px" }}
          >
            <Typography
              component="div"
              sx={{
                textTransform: "none",
                display: "flex",
                alignItems: "center",
              }}
              color="primary"
            >
              <ArrowBackIcon sx={{ marginRight: "5px" }} /> Back
            </Typography>
          </Button>
        </Box>
      </Box>
      <Box display="flex" justifyContent="center" marginBottom="25px">
        <Box
          height="auto"
          sx={{
            borderRadius: "35px",
            background: "white",
            width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
          }}
        >
          <Box paddingY="10px" textAlign="center">
            <Typography
              variant="h5"
              fontWeight="500"
              sx={{ textDecoration: "underline" }}
            >
              Deep-Sub-Topics
            </Typography>
          </Box>
          <Box id="course_management">
            <Grid2
              container
              spacing={3}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px",
              }}
            >
              {deepSubTopicsToRender.length > 0 ? (
                deepSubTopicsToRender.map(
                  ({ cls, subject, topic, subTopic, deepSubTopic }) => (
                    <Grid2
                      key={`${cls.id}-${subject.id}-${topic.id}-${subTopic.id}-${deepSubTopic.id}`}
                      size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                      sx={{
                        border: "1px solid",
                        borderColor: theme.palette.primary.main,
                        display: "flex",
                        flexDirection: "column",
                        padding: "10px",
                        borderRadius: "30px",
                        gap: "20px",
                        width: {
                          xs: "430px",
                          sm: "550px",
                          md: "230px",
                        },
                        flexShrink: 0,
                      }}
                    >
                      {subject.id === "math" ? (
                        <Box>
                          <img
                            src={maths}
                            alt="img"
                            className={styled.course_image}
                            style={{ borderRadius: "20px" }}
                          />
                        </Box>
                      ) : subject.id === "science" ? (
                        <Box>
                          <img
                            src={science}
                            alt="img"
                            className={styled.course_image}
                            style={{ borderRadius: "20px" }}
                          />
                        </Box>
                      ) : subject.id === "chemistry" ? (
                        <Box>
                          <img
                            src={chemistry}
                            alt="img"
                            className={styled.course_image}
                            style={{ borderRadius: "20px" }}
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
                          paddingBottom="15px"
                          //   display="flex"
                          //   alignItems="start"
                          //   justifyContent="space-between"
                        >
                          <Typography
                            color="primary"
                            fontSize="14px"
                            sx={{
                              fontWeight: "600",
                              lineHeight: "1.5",
                              WebkitLineClamp: 1,
                              WebkitBoxOrient: "vertical",
                              maxHeight: "2.5em",
                              minHeight: "2.5em",
                            }}
                          >
                            {`${cls.name} - ${subject.name} - ${topic.name} - ${subTopic.name} - ${deepSubTopic.name}`}
                          </Typography>
                        </Box>
                      </Stack>

                      <Box
                        display="flex"
                        width="100%"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Box display="flex" paddingLeft="10px">
                          {!data?.is_published ? (
                            <TaskAltOutlinedIcon
                              color="primary"
                              sx={{ fontSize: "21px", marginRight: "10px" }}
                            />
                          ) : (
                            <UnpublishedIcon
                              color="primary"
                              sx={{ fontSize: "21px", marginRight: "10px" }}
                            />
                          )}
                        </Box>
                        <Box display="flex" alignItems="center">
                          {/* <Button
                          onClick={() =>
                            handleOpenPalioSubject(
                              cls.id,
                              subject.id,
                              topic.id,
                              subTopic.id
                            )
                          }
                        >
                          <Typography
                            textTransform="none"
                            fontWeight="600"
                            fontSize="14px"
                          >
                            Enable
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
                                        // disabled={data.is_published === true}
                                        sx={{
                                          width: "100%",
                                          display: "flex",
                                          justifyContent: "flex-start",
                                        }}
                                        // onClick={() =>
                                        //   handlePublish(data, popupState)
                                        // }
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
                        </Box>
                      </Box>
                    </Grid2>
                  )
                )
              ) : (
                <Box width="100%" textAlign="center" mt={5}>
                  <Typography variant="h6" color="text.secondary">
                    No subtopics to show
                  </Typography>
                </Box>
              )}
            </Grid2>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
