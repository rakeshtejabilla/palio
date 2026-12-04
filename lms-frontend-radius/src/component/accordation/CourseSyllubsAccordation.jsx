import * as React from "react";
import { styled } from "@mui/material/styles";
import ArrowForwardIosSharpIcon from "@mui/icons-material/ArrowForwardIosSharp";
import MuiAccordion from "@mui/material/Accordion";
import MuiAccordionSummary from "@mui/material/AccordionSummary";
import MuiAccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
// import List from "@mui/material/List";
// import ListItem from "@mui/material/ListItem";
// import ListItemText from "@mui/material/ListItemText";
import logo from "../../assets/courseDetailimg.png";
import { Box, LinearProgress } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import "./accordation.css";

const OuterAccordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  backgroundColor: theme.palette.grey[100], // Light grey background for outer accordion
  "&::before": {
    display: "none",
  },
  borderBottom: `1px solid ${theme.palette.divider}`,
  "&:last-of-type": {
    borderBottom: "none",
  },
  borderRadius: "0px",
}));

const InnerAccordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  backgroundColor: theme.palette.background.paper, // White background for inner accordion
  "&::before": {
    display: "none",
  },
  borderBottom: `1px solid ${theme.palette.divider}`,
  "&:last-of-type": {
    borderBottom: "none",
  },
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: "0.9rem" }} />}
    {...props}
  />
))(({ theme }) => ({
  flexDirection: "row-reverse",
  "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
    transform: "rotate(90deg)",
  },
  "& .MuiAccordionSummary-content": {
    marginLeft: theme.spacing(1),
  },
  padding: "10px 20px",
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
}));

const CustomAccordionSummary = ({ topic, handleClick, isSubscribed }) => {
  // console.log(topic);
  return (
    <div
      onClick={handleClick}
      className="custom-hover-card"
      style={{
        display: "grid",
        gridTemplateColumns: "1.5fr 8fr 1.6fr",
        gridColumnGap: "10px",
        paddingBottom: "10px",
        cursor: "pointer",
        background: "#f5f5f5",
      }}
    >
      <img
        src={logo}
        alt="img"
        style={{
          width: "150px",
          height: "80px",
          borderRadius: "10px",
        }}
      ></img>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "80%",
        }}
      >
        <Typography variant="subtitle1" style={{ fontWeight: "500" }}>
          {topic.sub_topic_title || topic.quiz_title || topic.assignment_title}
        </Typography>
        <Typography variant="body2">{topic.sub_topic_description}</Typography>
        {isSubscribed &&
          (topic.is_viewed ? (
            <LinearProgress variant="determinate" value={100} />
          ) : (
            <LinearProgress variant="determinate" value={0} />
          ))}
      </div>
      <Box
        display="flex"
        alignItems="flex-end"
        justifyContent="flex-end"
        paddingBottom="6px"
      >
        {isSubscribed ? (
          topic.is_viewed ? (
            <Typography variant="body1" fontWeight="600" color="primary">
              100%
              <span style={{ fontWeight: "400" }}> Completed</span>
            </Typography>
          ) : (
            <Typography variant="body1" fontWeight="600" color="primary">
              0%
              <span style={{ fontWeight: "400" }}> Completed</span>
            </Typography>
          )
        ) : (
          <LockOutlinedIcon style={{ alignSelf: "center" }} />
        )}
      </Box>
    </div>
  );
};

const InnerAccordionComponent = ({ subtopics }) => {
  const [expanded, setExpanded] = React.useState(false);

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  return (
    <>
      {subtopics?.map((subtopic, index) => (
        <InnerAccordion
          key={index}
          expanded={expanded === `panel${index}`}
          onChange={handleChange(`panel${index}`)}
        >
          <AccordionSummary
            aria-controls={`panel${index}d-content`}
            id={`panel${index}d-header`}
          >
            <Typography>{subtopic.sub_topic_title}</Typography>
          </AccordionSummary>
          <AccordionDetails></AccordionDetails>
        </InnerAccordion>
      ))}
    </>
  );
};

export default function CourseSyllabusAccordion({ courseDetail }) {
  const [expanded, setExpanded] = React.useState(false);
  const navigate = useNavigate();
  const { id: courseId } = useParams();
  const courseIds = JSON.parse(localStorage.getItem("courseIds")) || [];

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handleNavigateToLearn = (
    topic,
    eachTopic,
    eachQuiz,
    eachAssignment
  ) => {
    // console.log(courseId, topic, eachTopic, "subt");
    // if (courseIds.includes(courseDetail?.courseId)) {
    //   navigate(`/courses/${courseDetail?.courseId}/learning`);
    // }
    // if(eachTopic) {
    if (getSubscriptionStatus() === false) {
      return;
    } else {
      localStorage.setItem("selectedTopic", JSON.stringify(topic));
      localStorage.setItem("selectedSubTopic", JSON.stringify(eachTopic));
      navigate(`/course-view-page/${courseId}`, {
        state: {
          topicId: topic,
          subTopicId: eachTopic,
          // subTopicId: eachTopic || eachQuiz || eachAssignment,
        },
      });
    }
    // } else if(eachQuiz){

    // }
  };

  const getSubscriptionStatus = () => {
    // console.log(courseDetail.courseData.is_subscribed)
    return courseDetail.courseData.is_subscribed;
  };

  return (
    <div style={{ borderRadius: "20px", overflow: "hidden" }}>
      {courseDetail?.topics?.map((topic, index) => (
        <OuterAccordion
          key={topic.topic_id}
          expanded={expanded === `panel${index}`}
          onChange={handleChange(`panel${index}`)}
          sx={
            expanded === `panel${index}`
              ? {
                  "& .MuiAccordionSummary-expandIconWrapper ": {
                    color: "#ff5722",
                  },
                }
              : ""
          }
        >
          <AccordionSummary
            aria-controls={`panel${index}d-content`}
            id={`panel${index}d-header`}
            style={{ height: "20px" }}
          >
            <Typography
              variant="h6"
              color={expanded === `panel${index}` ? "primary" : ""}
              fontWeight={500}
            >
              {topic.topic_title}
            </Typography>
          </AccordionSummary>
          <AccordionDetails style={{ padding: "0px 20px 20px" }}>
            {topic?.subTopic
              ? topic.subTopic.map((eachTopic) => (
                  <CustomAccordionSummary
                    key={eachTopic.sub_topic_id}
                    topic={eachTopic}
                    handleClick={() => handleNavigateToLearn(topic, eachTopic)}
                    isSubscribed={getSubscriptionStatus()}
                  />
                ))
              : ""}
            {topic?.quiz
              ? topic.quiz.map((eachQuiz) => (
                  <CustomAccordionSummary
                    key={eachQuiz.quiz_id}
                    topic={eachQuiz}
                    handleClick={() => handleNavigateToLearn(topic, eachQuiz)}
                    isSubscribed={getSubscriptionStatus()}
                  />
                ))
              : ""}
            {topic?.assignment
              ? topic.assignment.map((eachAssignment) => (
                  <CustomAccordionSummary
                    key={eachAssignment.assignment_id}
                    topic={eachAssignment}
                    handleClick={() =>
                      handleNavigateToLearn(topic, eachAssignment)
                    }
                    isSubscribed={getSubscriptionStatus()}
                  />
                ))
              : ""}
          </AccordionDetails>
        </OuterAccordion>
      ))}
    </div>
  );
}
