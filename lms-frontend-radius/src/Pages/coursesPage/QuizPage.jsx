import {
  Box,
  Button,
  Typography,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  createQuizAttemptApi,
  // updateQuizAttemptApi,
  updateQuizProgressApi,
  getQuizApi,
  getCourseApi,
} from "../../service/services/moduleApi";
// import { quizAttemptQuery } from "../../service/queries/module";

const QuizPage = ({ data, quizTopic }) => {
  const { quiz_id, quiz } = data;
  const quizId = quiz_id;
  // console.log(data, "quiz data");
  // console.log(quizTopic, "topic");

  const { id: courseId } = useParams();
  const navigate = useNavigate();

  const instructions = [
    "Click Start Quiz at the bottom of the screen to start the  quiz.",
    "The Clock has been set at the server and count down at the top right side of the screen will display left our time to closure from where you can monitor time you have to complete the quiz.",
    "Click on Next Buttom for the next question.",
    "The color coded diagram on the right side of the screen shows the status of the question.",
  ];

  const [isChecked, setIsChecked] = useState(false);

  const handleCheckboxChange = (event) => {
    setIsChecked(event.target.checked);
  };

  // let quizTopicId = (quizTopic?.topic_id);
  // console.log(quizTopic?.topic_id);

  // const handleCreateQuizAttempt = async () => {
  //   try {
  //     const { data } = await createQuizAttemptApi(quizId);
  //     // const getQuizData = await getQuizApi(quizId);
      // const courseData = await getCourseApi(courseId);
      // const selectedTopic = courseData?.data?.getCourse?.topic.find(
      //   (eachTopic) => eachTopic.topic_id === quizTopic.topic_id
      // );
      // const selectedQuiz = selectedTopic.quiz.find(
      //   (eachQuiz) => eachQuiz.quiz_id === quizId
      // );
      // if (!selectedQuiz.is_viewed) {
      //   const response = await updateQuizProgressApi(quizId);
      // }
  //     if (data?.quizAttempt?.quiz_attempt_id) {
  //       window.sessionStorage.setItem(
  //         "quizAttemptId",
  //         data.quizAttempt.quiz_attempt_id
  //       );
  //     }
  //   } catch (e) {
  //     throw e;
  //   }
  // };

  // const quizData = JSON.parse(localStorage.getItem("quizData"));

  // if (quizData) {
  //   const { quizId, quizScore, userScore } = quizData;
  //   // console.log(quizId, quizScore, userScore);
  // }

  const quizData = JSON.parse(localStorage.getItem(quizId));

  if (quizData) {
    const { userScore, quizScore } = quizData;
    // console.log(userScore, quizScore);
  }

  // console.log(quizData);

  const enterFullScreen = () => {
    const elem = document.documentElement;

    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
      elem.webkitRequestFullscreen(); // Safari
    } else if (elem.mozRequestFullScreen) {
      elem.mozRequestFullScreen(); // Firefox
    } else if (elem.msRequestFullscreen) {
      elem.msRequestFullscreen(); // Internet Explorer / Edge
    }
  };

  // const handleStartQuiz = () => {
  //   handleCreateQuizAttempt();
  //   // enterFullScreen();
  //   navigate(
  //     // `/quizPage/subTopic/${sub_topic_id}/quizId/${quizId}/courseId/${courseId}`
  //     // `/quizPage/topicId/${topicId}/quizId/${quizId}/courseId/${courseId}`
  //     `/quizPage/quizId/${quizId}/courseId/${courseId}`,
  //     {
  //       state: {
  //         quizTopic: quizTopic,
  //       },
  //     }
  //   );
  // };

  const handleStartQuiz = async () => {
    let response;
    try {
      const { data } = await createQuizAttemptApi(quizId);

      const courseData = await getCourseApi(courseId);

      const selectedTopic = courseData?.data?.getCourse?.topic.find(
        (eachTopic) => eachTopic.topic_id === quizTopic.topic_id
      );

      const selectedQuiz = selectedTopic.quiz.find(
        (eachQuiz) => eachQuiz.quiz_id === quizId
      );
      if (!selectedQuiz.is_viewed) {
        response = await updateQuizProgressApi(quizId);
      }

      if (data?.quizAttempt?.quiz_attempt_id) {
        window.sessionStorage.setItem("quizAttemptId", data.quizAttempt.quiz_attempt_id);
      }
      navigate(`/quizPage/quizId/${quizId}/courseId/${courseId}`, {
        state: { quizTopic: quizTopic },
      });
    } catch (error) {
      console.error("Error starting quiz:", error);
    }finally{
      return response;
    }
  };

  return (
    <>
      <Box
        gap={2}
        paddingY="35px"
        sx={{
          backgroundColor: "#ffffff",
          minHeight: "600px",
          borderRadius: "10px",
        }}
        paddingX="50px"
        display="flex"
        flexDirection="column"
      >
        <Typography
          variant="h5"
          fontWeight="600"
          textAlign="center"
          sx={{ textDecoration: "underline" }}
        >
          {data?.quiz_title}
        </Typography>
        <Box>
          <Typography variant="h5" fontWeight="600" textAlign="center">
            Instructions for Quiz
          </Typography>
        </Box>
        <Box paddingTop="25px">
          <Typography color="#ff1515" variant="body3" fontWeight="500">
            Please read the instructions carefully before starting the quiz
          </Typography>
        </Box>
        <Box paddingX="40px">
          {instructions.map((instruction, index) => (
            <Typography
              key={index}
              variant="body1"
              p
              fontWeight="400"
              color="#000000"
            >
              {index + 1}. {instruction}
            </Typography>
          ))}
        </Box>
        <Box
          paddingX="30px"
          paddingY="20px"
          display="flex"
          flexDirection="column"
          gap={3}
        >
          <Box display="flex" alignItems="center" gap={3}>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              sx={{ backgroundColor: "#ff1515" }}
              height="60px"
              width="90px"
              fontWeight="600"
              color="#ffffff"
            >
              Red
              {/* Orange */}
            </Box>
            <Typography color="#000000" fontWeight="500">
              Not Answered / Not Visited Questions
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={3}>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              sx={{ backgroundColor: "#07D981" }}
              height="60px"
              width="90px"
              fontWeight="600"
              color="#ffffff"
            >
              Green
            </Box>
            <Typography color="#000000" fontWeight="500">
              Answered / Attempted Questions
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={3}>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              sx={{ backgroundColor: "#D5E5F7" }}
              height="60px"
              width="90px"
              fontWeight="600"
              color="#000000"
            >
              White
            </Box>
            <Typography color="#000000" fontWeight="500">
              Not Visited
            </Typography>
          </Box>
        </Box>
        <Box paddingX="30px">
          <FormControlLabel
            control={
              <Checkbox
                size="medium"
                checked={isChecked}
                onChange={handleCheckboxChange}
              />
            }
            label="I have read and understood the instructions given above"
          />
        </Box>
        <Box display="flex" justifyContent="center" paddingY="20px">
          <Button
            variant="contained"
            sx={{ width: "200px", height: "50px", borderRadius: "10px" }}
            onClick={handleStartQuiz}
            disabled={!isChecked}
          >
            <Typography fontWeight="600" textTransform="none" fontSize="20px">
              Start Quiz
            </Typography>
          </Button>
        </Box>
      </Box>
      {quizData ? (
        <Box
          sx={{ backgroundColor: "#ffffff", borderRadius: "30px" }}
          display="flex"
          flexDirection="column"
          paddingY="20px"
          justifyContent="center"
          alignItems="center"
          gap={2}
        >
          <Box>
            <Typography variant="h5" color="primary" fontWeight="600">
              Your Previous Quiz Score
            </Typography>
          </Box>
          <Box>
            <Typography color="" variant="h6" fontWeight="500">
              Your Score: {quizData?.userScore}
            </Typography>
            <Typography variant="h6" fontWeight="500">
              Quiz Score: {quizData?.quizScore}
            </Typography>
          </Box>
        </Box>
      ) : (
        ""
      )}
    </>
  );
};

export default QuizPage;
