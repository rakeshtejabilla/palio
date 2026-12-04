import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  Button,
  Drawer,
  useMediaQuery,
  useTheme,
  Tooltip,
  Container,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import ArrowForwardIosSharpIcon from "@mui/icons-material/ArrowForwardIosSharp";
import MuiAccordion from "@mui/material/Accordion";
import MuiAccordionSummary, {
  accordionSummaryClasses,
} from "@mui/material/AccordionSummary";
import MuiAccordionDetails from "@mui/material/AccordionDetails";
import MenuIcon from "@mui/icons-material/Menu";
import { useParams, useNavigate } from "react-router-dom";
import styled1 from "./PalioStdViewPage.module.css";
import {
  getAllTopicSubTopicsApi,
  getAllSubTopicDeepTopicsApi,
} from "../../service/services/palioManagementApi";
import { CircularProgress } from "@mui/material"; // Make sure this is imported
import theme from "../../theme";
import no_file_found_svg from "../../assets/palio/no_file_found_svg.svg";
import { ArrowBack } from "@mui/icons-material";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import RadiusIntroPage from "../radiusquiz/RadiusIntroPage";
import { getCurrentUser } from "../../utils/getCurrentUser";

// Styled Accordion
const Accordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  "&:not(:last-child)": {
    borderBottom: `1px solid ${theme.palette.divider}`,
  },
  "&::before": {
    display: "none",
  },
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: "0.9rem" }} />}
    {...props}
  />
))(({ theme }) => ({
  flexDirection: "row-reverse",
  [`& .${accordionSummaryClasses.expandIconWrapper}.${accordionSummaryClasses.expanded}`]:
    {
      transform: "rotate(90deg)",
    },
  [`& .${accordionSummaryClasses.content}`]: {
    marginLeft: theme.spacing(1),
  },
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({}));

const PalioStdViewPage = () => {
  const currentUser = getCurrentUser();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [courseData, setCourseData] = useState([]);
  const [selectedTabItem, setSelectedTabItem] = useState(null);
  const [deepSubTopicName, setDeepSubTopicName] = useState("");
  const [deepTopicsBySubTopic, setDeepTopicsBySubTopic] = useState({});
  const topicId = useParams().topic;

  const navigate = useNavigate();
  const getUserName = currentUser.first_name;
  const [loadingCourseData, setLoadingCourseData] = useState(true);
  const [loadingSubTopic, setLoadingSubTopic] = useState(null);

  const [deepTopicId, setdeepTopicId] = useState("");

  // console.log(useParams())
  // const topic = useParams().topic;

  const getAllTopicSubTopicsData = async (topic_id) => {
    try {
      const response = await getAllTopicSubTopicsApi(topic_id);
      setCourseData(response?.data?.getAllTopicSubTopics || []);
    } catch (error) {
      console.error("Failed to fetch subtopics:", error);
    } finally {
      setLoadingCourseData(false);
    }
  };

  const getDeepTopics = async (sub_topic_id) => {
    setLoadingSubTopic(sub_topic_id);
    let response;
    try {
      response = await getAllSubTopicDeepTopicsApi(sub_topic_id);
      const topics = response?.data?.getAllSubtopicDeepTopics || [];
      setDeepTopicsBySubTopic((prev) => ({
        ...prev,
        [sub_topic_id]: topics,
      }));
    } catch (error) {
      console.error("Failed to fetch deep topics:", error);
      setDeepTopicsBySubTopic((prev) => ({
        ...prev,
        [sub_topic_id]: [],
      }));
    } finally {
      setLoadingSubTopic(null);
    }
  };

  useEffect(() => {
    if (topicId) {
      getAllTopicSubTopicsData(topicId);
    }
  }, [topicId]);

  const truncateText = (text, limit = 22) =>
    text.length > limit ? `${text.slice(0, limit)}...` : text;

  const handleChange = (panel) => async (event, isExpanded) => {
    setExpanded(isExpanded ? panel : null);

    if (isExpanded && !deepTopicsBySubTopic[panel]) {
      // Immediately set loading state
      setLoadingSubTopic(panel);
      // Then fetch data
      await getDeepTopics(panel);
    }
  };

  const handleListItemClick = (deepSubTopic, subTopic) => {
    setSelectedTabItem(deepSubTopic);
    setDeepSubTopicName(deepSubTopic.name);
    setdeepTopicId(deepSubTopic.deep_topic_id);
    if (isMobile) {
      setDrawerOpen(false);
    }
  };

  const handleTopicButton = () => {
    navigate("/student/dashboard");
  };

  const renderContentList = () => {
    if (!courseData || courseData.length === 0)
      return (
        <Box padding="20px">
          <Typography variant="h6">No subtopics found.</Typography>
        </Box>
      );

    return (
      <Box>
        <List>
          {courseData.map((subTopic) => (
            <Accordion
              key={subTopic.sub_topic_id}
              expanded={expanded === subTopic.sub_topic_id}
              onChange={handleChange(subTopic.sub_topic_id)}
            >
              <AccordionSummary>
                {/* <Typography
                  title={subTopic.name}
                  sx={{
                    fontSize: "17px",
                    fontWeight: 500,
                  }}
                >
                  {truncateText(subTopic.name)}
                </Typography> */}
                <Typography
                  sx={{
                    fontWeight: expanded === subTopic.sub_topic_id ? 600 : 500,
                    // backgroundColor:
                    //   expanded === subTopic.sub_topic_id
                    //     ? "#E3F2FD"
                    //     : "transparent",
                    // padding: "6px 12px",
                    borderRadius: "6px",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                    fontSize: "13px",
                    // maxWidth: "210px",
                    maxWidth: { xs: "210px", md: "220px" },
                    // fontFamily:
                    //   "'Inter', 'Roboto', 'Helvetica Neue', sans-serif",
                  }}
                >
                  {subTopic.name}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                {loadingSubTopic === subTopic.sub_topic_id ? (
                  <Box
                    display="flex"
                    justifyContent="center"
                    alignItems="center"
                    py={2}
                    minHeight="50px"
                  >
                    <CircularProgress size={24} />
                  </Box>
                ) : (
                  <List disablePadding>
                    {deepTopicsBySubTopic[subTopic.sub_topic_id] ? (
                      deepTopicsBySubTopic[subTopic.sub_topic_id].length > 0 ? (
                        deepTopicsBySubTopic[subTopic.sub_topic_id].map(
                          (deep) => (
                            <ListItemButton
                              key={deep.deep_topic_id}
                              selected={
                                selectedTabItem?.deep_topic_id ===
                                deep.deep_topic_id
                              }
                              onClick={() =>
                                handleListItemClick(deep, subTopic)
                              }
                              // sx={{
                              //   backgroundColor:
                              //     selectedTabItem?.deep_topic_id ===
                              //     deep.deep_topic_id
                              //       ? "blue"
                              //       : "transparent",
                              //   "&:hover": {
                              //     backgroundColor:
                              //       selectedTabItem?.deep_topic_id ===
                              //       deep.deep_topic_id
                              //         ? "#BBDEFB"
                              //         : "#f5f5f5",
                              //   },
                              // }}
                            >
                              <ListItemText
                                primary={
                                  <Typography
                                    sx={{
                                      fontWeight:
                                        selectedTabItem?.deep_topic_id ===
                                        deep.deep_topic_id
                                          ? 600
                                          : 400,
                                      overflow: "hidden",
                                      whiteSpace: "nowrap",
                                      textOverflow: "ellipsis",
                                      maxWidth: "210px",
                                      fontSize: "13px",
                                      // fontFamily:
                                      //   "'Inter', 'Roboto', 'Helvetica Neue', sans-serif",
                                    }}
                                  >
                                    {deep.name}
                                  </Typography>
                                }
                              />
                            </ListItemButton>
                          )
                        )
                      ) : (
                        <Typography
                          fontSize="13px"
                          sx={{
                            px: 2,
                            // py: 1
                          }}
                        >
                          No deep topics found.
                        </Typography>
                      )
                    ) : null}
                  </List>
                )}
              </AccordionDetails>
            </Accordion>
          ))}
        </List>
      </Box>
    );
  };

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "center" }}>
        <Box
          display="flex"
          justifyContent="space-between"
          sx={{
            width: { xs: "100%", md: "98%", lg: "98%", xl: "98%" },
            paddingX: "10px",
          }}
        >
          <Box
            width="100%"
            display="flex"
            gap={2}
            justifyContent={isMobile ? "space-between" : "left"}
            alignItems="center"
          >
            {isMobile && (
              <Button
                variant="outlined"
                onClick={() => setDrawerOpen(true)}
                sx={{ padding: 0, borderRadius: "5px" }}
              >
                <MenuIcon fontSize="large" />
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      <div className={styled1.dashboard_main_conatiner}>
        <Box
          sx={{
            width: { xs: "100%", md: "98%", lg: "98%", xl: "98%" },
            display: "grid",
            // gridTemplateColumns: {
            //   md: "1fr 5fr",
            //   xl: "1fr 5fr",
            // },
            gridTemplateColumns: {
              xs: "1fr", // Full width on mobile
              sm: "1fr", // Still single on small tablets
              md: "1fr 2fr", // Side menu and content on tablets
              lg: "1fr 3fr", // More space to content on larger screens
              xl: "1fr 4fr", // Even more on widescreens
            },
            gap: "20px",
          }}
        >
          {isMobile && (
            <Drawer
              anchor="left"
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              sx={{
                "& .MuiDrawer-paper": {
                  width: "80%",
                  maxWidth: "300px",
                  padding: "10px",
                },
              }}
            >
              {renderContentList()}
            </Drawer>
          )}

          {!isMobile && (
            <Box
              className={styled1.dashboard_menu_conatiner}
              sx={{
                display: "flex",
                flexDirection: "column",
                // backgroundColor: "#F9FAFB", // Light grey background
                // borderRadius: "8px",
                // padding: 1,
                boxShadow: 1,
              }}
            >
              {renderContentList()}
            </Box>
          )}

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            {loadingCourseData ? (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="200px"
              >
                <CircularProgress size={40} />
              </Box>
            ) : (
              <>
                {!selectedTabItem && courseData?.length > 0 ? (
                  <Box paddingTop="20px">
                    <Box
                      sx={{
                        backgroundColor: "#fff",
                        boxShadow: 2,
                        borderRadius: "6px",
                      }}
                      padding="20px"
                    >
                      <Typography fontSize="16px" fontWeight="400">
                        Hello,{" "}
                        <span style={{ fontWeight: "500" }}>
                          {getUserName || "Student"}
                        </span>{" "}
                      </Typography>
                      <Box>
                        <ul
                          style={{
                            lineHeight: "30px",
                            margin: "8px 0px",
                            fontSize: "15px",
                            fontWeight: "300",
                            // color: "#4f4f4f",
                            listStyleType: "none",
                            // fontFamily:"Arial"
                          }}
                        >
                          <li>
                            <span style={{ fontWeight: "500" }}>
                              Step - 1 :
                            </span>{" "}
                            Please select a subtopic
                          </li>
                          <li>
                            <span style={{ fontWeight: "500" }}>
                              Step - 2 :
                            </span>{" "}
                            Choose the deep topic
                          </li>
                          <li>
                            <span style={{ fontWeight: "500" }}>
                              Step - 3 :
                            </span>{" "}
                            Start your practice module
                          </li>
                        </ul>
                      </Box>
                    </Box>
                  </Box>
                ) : (
                  <Box>
                    {" "}
                    <RadiusIntroPage
                      topicId={topicId}
                      deepTopicId={deepTopicId}
                    />
                  </Box>
                )}
                {!loadingCourseData && courseData?.length === 0 && (
                  <Box>
                    <Box width="100%" textAlign="center">
                      <img src={no_file_found_svg} width="50%" height="auto" />
                      <Typography
                        variant="h5"
                        color="text.primary"
                        fontWeight="600"
                      >
                        Sorry, No Deep Topics Found
                      </Typography>
                    </Box>
                  </Box>
                )}
              </>
            )}
          </Box>
        </Box>
      </div>
    </>
  );
};

export default PalioStdViewPage;
