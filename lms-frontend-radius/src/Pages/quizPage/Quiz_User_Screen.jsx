import {
  Container,
  Box,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import CircleIcon from "@mui/icons-material/Circle";
import styles from "./Quiz_User_Screen.module.css";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  getQuizApi,
  // getQuizScoreApi,
  getTotalQuizScoreApi,
  updateQuizAttemptApi,
} from "../../service/services/moduleApi";

const Quiz_User_Screen = () => {
  const navigate = useNavigate();
  const { quizId: quizId } = useParams();

  const [score, setScore] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [questionStatus, setQuestionStatus] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [openFinishDialog, setOpenFinishDialog] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [immediateResult, setImmediateResult] = useState();
  const [backStep, setBackStep] = useState(false);
  const [selectedAnswerId, setSelectedAnswerId] = useState([]);
  const [rightAnswer, setRightAnswer] = useState([]);
  const [buttonStyle, setButtonStyle] = useState({});
  const [data, setData] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [userScore, setUserScore] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [openScoreDialog, setOpenScoreDialog] = useState(false);
  const [submitPreviewBtn, setSubmitPreviewBtn] = useState(true);
  const [answersPayload, setAnswersPayload] = useState([]);
  // const [quizAttemptId, setQuizAttemptId] = useState();
  const [quizAttemptId, setQuizAttemptId] = useState(
    window.sessionStorage.getItem("quizAttemptId")
  );
  const location = useLocation().state;

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData();
    // console.log(location.quizTopic, "final");
  }, []);

  const { courseId: courseId } = useParams();

  const fetchData = async () => {
    try {
      const response = await getQuizApi(quizId);
      setData(response.data);
      // console.log(response.data);
      setBackStep(response.data.getQuiz.back_step);
      // setBackStep(false);
      setImmediateResult(response.data.getQuiz.immediate_result);
      setQuestions(response.data.getQuiz.question);
      setQuestionStatus(
        Array(response.data.getQuiz.question.length).fill("notSeen")
      );
    } catch (error) {
      console.error("Error fetching quiz data:", error);
    }
  };
  // console.log(backStep, "b");
  // console.log(immediateResult, "i");

  useEffect(() => {
    const updatedStatus = [...questionStatus];
    updatedStatus[0] = "seen";
    setQuestionStatus(updatedStatus);
  }, [questions]);

  // const handleAnswerChange = (event, questionId) => {
  //   if (answered) return;

  //   let selectedAnswer;

  //   if (questions[currentQuestion].answer.length <= 1) {
  //     selectedAnswer = event.target.value;
  //   } else {
  //     selectedAnswer = questions
  //       .find((q) => q.question_id === questionId)
  //       .answer.find((a) => a.answer === event.target.value);
  //   }

  //   // const selectedAnswer = questions
  //   //   .find((q) => q.question_id === questionId)
  //   //   .answer.find((a) => a.answer === event.target.value);

  //   const newAnswers = {
  //     ...selectedAnswers,
  //     [questionId]: selectedAnswer.answer_id || selectedAnswer,
  //   };
  //   setSelectedAnswers(newAnswers);

  //   const updatedStatus = [...questionStatus];
  //   updatedStatus[questions.findIndex((q) => q.question_id === questionId)] =
  //     "answered";
  //   setQuestionStatus(updatedStatus);
  //   setSubmitPreviewBtn(false);
  // };

  const handleAnswerChange = (event, questionId) => {
    if (answered) return;

    let selectedAnswer;

    if (questions[currentQuestion].answer.length <= 1) {
      selectedAnswer = event.target.value;
    } else {
      selectedAnswer = questions
        .find((q) => q.question_id === questionId)
        .answer.find((a) => a.answer === event.target.value);
    }

    const newAnswers = {
      ...selectedAnswers,
      [questionId]: selectedAnswer.answer_id || selectedAnswer,
    };
    setSelectedAnswers(newAnswers);

    const updatedStatus = [...questionStatus];
    updatedStatus[questions.findIndex((q) => q.question_id === questionId)] =
      "answered";
    setQuestionStatus(updatedStatus);
    setSubmitPreviewBtn(false);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      const updatedStatus = [...questionStatus];

      if (updatedStatus[currentQuestion] === "notSeen") {
        updatedStatus[currentQuestion] = "seen";
      } else if (updatedStatus[currentQuestion] === "answered") {
        updatedStatus[currentQuestion] = "answered";
      } else {
        updatedStatus[currentQuestion] = "seen";
      }

      if (updatedStatus[currentQuestion + 1] === "notSeen") {
        updatedStatus[currentQuestion + 1] = "seen";
      }

      setQuestionStatus(updatedStatus);
      setCurrentQuestion(currentQuestion + 1);

      // const currentAnswerId =
      //   selectedAnswers[questions[currentQuestion]?.question_id];

      // const correctAnswer = questions[currentQuestion]?.answer.find(
      //   (a) => a.is_correct === true
      // );

      // if (correctAnswer && correctAnswer.answer_id === currentAnswerId) {
      //   setScore((prevScore) => prevScore + 1);
      // }
    }
    setAnswered(false);
    setSubmitPreviewBtn(true);
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleJumpToQuestion = (index) => {
    const updatedStatus = [...questionStatus];
    if (updatedStatus[index] === "notSeen") {
      updatedStatus[index] = "seen";
    }
    setQuestionStatus(updatedStatus);
    setCurrentQuestion(index);
  };

  const handleExit = () => {
    // sessionStorage.removeItem("quizAttemptId");
    setOpenDialog(true);
  };

  const handleConfirmExit = () => {
    setOpenDialog(false);
  };

  const handleCancelExit = () => {
    setOpenDialog(false);
    sessionStorage.removeItem("quizAttemptId");
    // console.log(data.getQuiz, quizId);
    localStorage.setItem("selectedTopic", JSON.stringify(location.quizTopic));
    localStorage.setItem("selectedSubTopic", JSON.stringify(data.getQuiz));
    navigate(`/course-view-page/${courseId}`, {
      state: {
        topicId: location.quizTopic,
        subTopicId: data.getQuiz,
      },
    });
    // navigate(-1);
  };

  // const handleSubmitPreview = async () => {
  //   setQuizAttemptId(window.sessionStorage.getItem("quizAttemptId"));
  //   const currentQuestionId = questions[currentQuestion].question_id;
  //   const selectedAnswerId = selectedAnswers[currentQuestionId];

  //   const answerObject = {
  //     question_id: currentQuestionId,
  //     user_answers: selectedAnswerId,
  //   };

  //   setAnswersPayload((prevState) => [...prevState, answerObject]);

  //   if (quizAttemptId && selectedAnswerId) {
  //     const payload = {
  //       questionId: currentQuestionId,
  //       userAnswers: selectedAnswerId,
  //     };

  //     try {
  //       const { data } = await updateQuizAttemptApi(quizAttemptId, payload);
  //       const rightAns = data.updateQuizattempt.correct_answer_ids;

  //       const radioButtonStyle = {};

  //       for (const eachAnswerId of rightAns) {
        //   radioButtonStyle[eachAnswerId] = { backgroundColor: "#7CFC00" };
        //   if (selectedAnswerId !== eachAnswerId) {
        //     radioButtonStyle[selectedAnswerId] = {
        //       backgroundColor: "red",
        //     };
        //   }
        // }
        // setButtonStyle(radioButtonStyle);
        // setAnswered(true);
  //     } catch (e) {
  //       throw e;
  //     }
  //   }
  // };

  const handleSubmitPreview = async () => {
    // const currentQuizAttemptId = window.sessionStorage.getItem("quizAttemptId") || quizAttemptId;
    const currentQuestionId = questions[currentQuestion].question_id;
    const selectedAnswerId = selectedAnswers[currentQuestionId];

    const answerObject = {
      question_id: currentQuestionId,
      user_answers: selectedAnswerId,
    };

    setAnswersPayload((prevState) => [...prevState, answerObject]);

    if (quizAttemptId && selectedAnswerId) {
      const payload = {
        questionId: currentQuestionId,
        userAnswers: selectedAnswerId,
      };

      try {
        const { data } = await updateQuizAttemptApi(quizAttemptId, payload);
        const rightAns = data.updateQuizattempt.correct_answer_ids;

        const radioButtonStyle = {};

        // Track if this answer was correct
        let isCorrect = false;

        for (const eachAnswerId of rightAns) {
          radioButtonStyle[eachAnswerId] = { backgroundColor: "#7CFC00" };
          if (selectedAnswerId !== eachAnswerId) {
            radioButtonStyle[selectedAnswerId] = {
              backgroundColor: "red",
              color: "white",
            };
          }
        }
        setButtonStyle(radioButtonStyle);
        setAnswered(true);
        //   radioButtonStyle[eachAnswerId] = { backgroundColor: "#7CFC00" };
        //   if (selectedAnswerId === eachAnswerId) {
        //     isCorrect = true;
        //   }
        // }

        // if (!isCorrect && selectedAnswerId) {
        //   radioButtonStyle[selectedAnswerId] = { backgroundColor: "red" };
        // }

        // setButtonStyle(radioButtonStyle);
        // setAnswered(true);

        // Update score only if this question hasn't been scored yet
        // if (isCorrect && !questionStatus[currentQuestion].includes('scored')) {
        //   setScore(prev => prev + 1);
        //   const updatedStatus = [...questionStatus];
        //   updatedStatus[currentQuestion] = 'answered-scored';
        //   setQuestionStatus(updatedStatus);
        // }
      } catch (e) {
        console.error("Error submitting answer:", e);
      }
    }
  };

  // const handleFinish = async () => {
  //   try {
  //     const { data } = await getQuizScoreApi(quizAttemptId);

  //     const userScore = data.getQuizAttemptScore.user_score;
  //     const quizScore = data.getQuizAttemptScore.quiz_score;

  //     const quizData = {
  //       userScore: userScore,
  //       quizScore: quizScore,
  //     };

  //     localStorage.setItem(quizId, JSON.stringify(quizData));

  //     setUserScore(userScore);
  //     setQuizScore(quizScore);
  //     setOpenFinishDialog(true);
  //   } catch (error) {
  //     console.error("Error fetching quiz score:", error);
  //   }
  // };

  const handleFinishOpenDialog = () => {
    setOpenFinishDialog(true);
  };

  const handleFinishCloseDialog = () => {
    setOpenFinishDialog(false);
  };

  const handleFinish = async () => {
    setOpenFinishDialog(false);
    try {
      const finalPayload = Object.entries(selectedAnswers)
        .map(([question_id, user_answers]) => ({
          question_id,
          user_answers,
        }))
        .filter(
          (item) =>
            item.user_answers !== undefined && item.user_answers !== null
        );

      // console.log("Final payload being sent:", finalPayload);

      // if (finalPayload.length === 0) {
      //   alert("Please answer at least one question before finishing.");
      //   return;
      // }

      const { data } = await getTotalQuizScoreApi(quizAttemptId, finalPayload);

      // const userScore = backStep
      //   ? data.submitQuizattempt.user_score
      //   : data.submitQuizattempt.user_score / 2;
      const userScore = data.submitQuizattempt.user_score;
      const quizScore = data.submitQuizattempt.quiz_score;

      const quizData = {
        userScore: userScore,
        quizScore: quizScore,
      };

      localStorage.setItem(quizId, JSON.stringify(quizData));

      setUserScore(userScore);
      setQuizScore(quizScore);
      setOpenScoreDialog(true);
      sessionStorage.removeItem("quizAttemptId");
    } catch (error) {
      console.error("Error submitting quiz:", error);
    }
  };

  // const handleFinish = async () => {
  //   try {
  //     const { data } = await getTotalQuizScoreApi(
  //       quizAttemptId,
  //       answersPayload
  //     );

  //     const userScore = data.submitQuizattempt.user_score / 2;
  //     const quizScore = data.submitQuizattempt.quiz_score;

  //     const quizData = {
  //       userScore: userScore,
  //       quizScore: quizScore,
  //     };

  //     localStorage.setItem(quizId, JSON.stringify(quizData));

  //     setUserScore(userScore);
  //     setQuizScore(quizScore);
  //     setOpenFinishDialog(true);
  //     sessionStorage.removeItem("quizAttemptId");
  //   } catch (error) {
  //     console.error("Error submitting quiz:", error);
  //   }
  // };

  const handleDialogClose = () => {
    setOpenScoreDialog(false);
    navigate(`/course-view-page/${courseId}`);
  };

  if (!questions.length) {
    return <div>Loading the quiz...</div>;
  }

  return (
    <div>
      <Container className={styles.maincontainer} style={{ maxWidth: "100vw" }}>
        <div>
          <Typography
            variant="h2"
            textAlign="center"
            fontWeight="500"
            style={{
              fontSize: "34px",
              fontFamily: "poppins",
              lineHeight: "36px",
            }}
          >
            Online Test
          </Typography>
        </div>
        <Container
          className={styles.secondcontainer}
          style={{ minWidth: "94vw" }}
        >
          <Box className={styles.first}>
            <div className={styles.question}>
              <div>
                <Typography
                  style={{
                    display: "flex",
                    fontSize: "24px",
                    fontFamily: "poppins",
                    lineHeight: "36px",
                  }}
                  fontWeight="600"
                >
                  Question {currentQuestion + 1}
                </Typography>
              </div>
              <br />
              <div
                style={{
                  display: "flex",
                  gap: "15px",
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <Typography
                  variant="h4"
                  color="#666666"
                  style={{
                    display: "flex",
                    fontSize: "20px",
                    fontFamily: "poppins",
                    lineHeight: "36px",
                    fontWeight: "500",
                  }}
                >
                  {questions[currentQuestion].question}
                </Typography>
              </div>
              <br />
              <div>
                {questions[currentQuestion].answer.length > 1 ? (
                  <RadioGroup
                    name={`question${questions[currentQuestion].question_id}`}
                    value={
                      questions[currentQuestion].answer.find(
                        (a) =>
                          a.answer_id ===
                          selectedAnswers[
                            questions[currentQuestion].question_id
                          ]
                      )?.answer || ""
                    }
                    onChange={(e) =>
                      handleAnswerChange(
                        e,
                        questions[currentQuestion].question_id
                      )
                    }
                  >
                    {questions[currentQuestion].answer.map((answer, index) => (
                      <FormControlLabel
                        style={buttonStyle[answer.answer_id]}
                        sx={{ width: "fit-content", paddingRight: "10px" }}
                        key={index}
                        disabled={answered}
                        value={answer.answer}
                        control={<Radio sx={{ transform: "scale(1.1)" }} />}
                        label={
                          <Typography
                            variant="h5"
                            fontSize="20px"
                            fontWeight="500"
                            // color="#666666"
                          >
                            {answer.answer}
                          </Typography>
                        }
                      />
                    ))}
                  </RadioGroup>
                ) : (
                  <TextField
                    style={{ height: "200px" }}
                    label="Type Your Answer"
                    rows={10}
                    multiline
                    slotProps={{
                      input: {
                        style: {
                          height: "260px",
                          alignItems: "flex-start",
                          fontSize: "20px",
                        },
                      },
                    }}
                    variant="outlined"
                    fullWidth
                    value={
                      selectedAnswers[questions[currentQuestion].question_id] ||
                      ""
                    }
                    onChange={(e) =>
                      handleAnswerChange(
                        e,
                        questions[currentQuestion].question_id
                      )
                    }
                    disabled={answered}
                  />
                )}
              </div>
            </div>
            <br />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                // justifyContent:"flex-end",
                paddingRight: "30px",
                paddingLeft: "30px",
              }}
              className={styles.Buttons}
            >
              {!immediateResult && (
                <Button
                  color="#000000"
                  sx={{
                    width: "146px",
                    backgroundColor: "#D5E5F7",
                    fontSize: "20px",
                    border: "1px solid #D5E5F7",
                    borderRadius: "30px",
                    textTransform: "none",
                  }}
                  disabled={!backStep || currentQuestion === 0}
                  onClick={handlePrevious}
                >
                  <ArrowBackIosIcon fontSize="medium" />
                  <Typography variant="p" paddingLeft="5px" fontSize="18px">
                    Previous
                  </Typography>
                </Button>
              )}
              {!backStep && (
                <Button
                  variant="outlined"
                  sx={{
                    // width: "146px",
                    paddingX: "15px",
                    fontSize: "20px",
                    border: "1px solid",
                    borderRadius: "30px",
                    textTransform: "none",
                  }}
                  onClick={handleSubmitPreview}
                  disabled={answered || submitPreviewBtn}
                >
                  <Typography
                    variant="p"
                    paddingRight="5px"
                    fontSize="18px"
                    fontWeight="600"
                  >
                    Submit & Preview
                  </Typography>
                </Button>
              )}
              <Button
                color="#000000"
                disabled={questions.length - 1 === currentQuestion}
                sx={{
                  // width: "146px",
                  paddingX: "20px",
                  backgroundColor: "#D5E5F7",
                  fontSize: "20px",
                  border: "1px solid #D5E5F7",
                  borderRadius: "30px",
                  textTransform: "none",
                }}
                onClick={handleNext}
              >
                <Typography variant="p" paddingRight="5px" fontSize="18px">
                  Next
                </Typography>
                <ArrowForwardIosIcon fontSize="medium" />
              </Button>
            </div>
            <br />
            <br />
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                paddingRight: "20px",
                paddingLeft: "20px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <CircleIcon style={{ color: "#07D981" }} />
                <Typography variant="h6" fontSize="17px" fontWeight="500">
                  Answered
                </Typography>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <CircleIcon style={{ color: "#4a90e2" }} />
                <Typography variant="h6" fontSize="17px" fontWeight="500">
                  Review
                </Typography>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <CircleIcon style={{ color: "#D5E5F7" }} />
                <Typography variant="h6" fontSize="17px" fontWeight="500">
                  Not Visited
                </Typography>
              </div>
            </div>
          </Box>
          <Box className={styles.second}>
            <br />
            <Typography
              style={{
                fontFamily: "poppins",
                fontWeight: "600",
                fontSize: "28px",
                lineHeight: "30px",
                color: "#000000",
              }}
            >
              Question Palette
            </Typography>
            <br />
            <br />
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                flex: "0 auto",
                gap: "24px",
                padding: "28px",
              }}
            >
              {questions.map((_, index) => (
                <Button
                  key={index}
                  disabled={!backStep}
                  onClick={() => handleJumpToQuestion(index)}
                  style={{
                    width: "60px",
                    height: "60px",
                    fontSize: "18px",
                    fontWeight: "600",
                    border: "1px solid #ccc",
                    borderRadius: "10px",
                    color:
                      questionStatus[index] === "answered"
                        ? "#ffffff"
                        : questionStatus[index] === "review"
                          ? "#ffffff"
                          : questionStatus[index] === "seen"
                            ? "#ffffff"
                            : "#000000",
                    backgroundColor:
                      questionStatus[index] === "answered"
                        ? "#07D981"
                        : questionStatus[index] === "review"
                          ? "#FD4242"
                          : questionStatus[index] === "seen"
                            ? "#4a90e2"
                            : "#D5E5F7",
                    cursor: "pointer",
                  }}
                >
                  {index + 1}
                </Button>
              ))}
            </div>
            <div
              style={{
                marginTop: "auto",
                display: "flex",
                justifyContent: "space-around",
              }}
            >
              <Button
                style={{
                  backgroundColor: "#FD4242",
                  width: "160px",
                  height: "55px",
                  color: "#ffffff",
                  border: "1px solid #FD4242",
                  borderRadius: "30px",
                  borderColor: " #FD4242",
                }}
                onClick={handleExit}
              >
                <Typography variant="h6" textTransform="none">
                  Exit Quiz
                </Typography>
              </Button>
              <Button
                variant="contained"
                disabled={!(questions.length - 1 === currentQuestion)}
                style={{
                  width: "180px",
                  height: "55px",
                  color: "#ffffff",
                  fontSize: "25px",
                  // border: "1px solid #4a90e2",
                  borderRadius: "30px",
                }}
                // onClick={handleFinish}
                onClick={handleFinishOpenDialog}
              >
                <Typography variant="h6" textTransform="none">
                  Finish
                </Typography>
              </Button>
            </div>
          </Box>
        </Container>
      </Container>

      <div style={{ width: "770px" }}>
        <Dialog
          maxWidth="lg"
          open={openDialog}
          // onClose={handleCancelExit}
          onClose={(_event, reason) => {
            if (reason === "backdropClick" || reason === "escapeKeyDown") {
              return;
            }
            handleCancelExit;
          }}
          style={{ color: "#F6F6F6", size: "false" }}
          PaperProps={{
            sx: {
              width: "550px",
              height: "260px",
              color: "#000000",
              borderRadius: "10px",
            },
          }}
        >
          <Typography
            style={{
              display: "flex",
              paddingLeft: "30px",
              paddingTop: "30px",
              fontFamily: "poppins",
              fontWeight: "500",
              fontSize: "24px",
              lineHeight: "30px",
              color: "#000000",
            }}
          >
            Confirm Exit
          </Typography>
          <Typography
            style={{
              display: "flex",
              paddingLeft: "30px",
              paddingTop: "25px",
              fontFamily: "poppins",
              fontWeight: "400",
              fontSize: "20px",
              lineHeight: "30px",
              color: "#000000",
            }}
          >
            Do you want to exit the quiz?
          </Typography>
          <DialogContent></DialogContent>
          <DialogActions
            style={{ paddingRight: "30px", paddingBottom: "27px" }}
          >
            <Button
              onClick={handleCancelExit}
              // color="primary"
              variant="contained"
              style={{
                width: "100px",
                height: "50px",
                borderRadius: "12px",
                marginRight: "5px",
              }}
            >
              <Typography variant="h6">Yes</Typography>
            </Button>
            <Button
              onClick={handleConfirmExit}
              variant="outlined"
              // color="black"
              style={{
                width: "100px",
                height: "50px",
                borderRadius: "12px",
                // backgroundColor: "#DADADA",
              }}
            >
              <Typography variant="h6">No</Typography>
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={openScoreDialog}
          onClose={handleDialogClose}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              padding: "20px",
              borderRadius: "10px",
              backgroundColor: "#fff",
            },
          }}
        >
          <DialogTitle style={{ fontWeight: "600", fontSize: "24px" }}>
            Quiz Results
          </DialogTitle>
          <DialogContent>
            <DialogContentText
              style={{ fontSize: "18px", marginBottom: "10px" }}
            >
              <strong>Your Score: </strong>
              {userScore}
            </DialogContentText>
            <DialogContentText style={{ fontSize: "18px" }}>
              <strong>Quiz Score: </strong>
              {quizScore}
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleDialogClose}
              color="primary"
              variant="contained"
              style={{ width: "100px" }}
            >
              OK
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          maxWidth="lg"
          open={openFinishDialog}
          // onClose={handleCancelExit}
          onClose={(_event, reason) => {
            if (reason === "backdropClick" || reason === "escapeKeyDown") {
              return;
            }
            handleCancelFinishDialog;
          }}
          style={{ color: "#F6F6F6", size: "false" }}
          PaperProps={{
            sx: {
              width: "600px",
              height: "280px",
              color: "#000000",
              borderRadius: "10px",
            },
          }}
        >
          <Typography
            style={{
              display: "flex",
              paddingLeft: "30px",
              paddingTop: "30px",
              fontFamily: "poppins",
              fontWeight: "500",
              fontSize: "24px",
              lineHeight: "30px",
              color: "#000000",
            }}
          >
            Confirm Finish
          </Typography>
          <Typography
            style={{
              display: "flex",
              paddingLeft: "30px",
              paddingTop: "25px",
              fontFamily: "poppins",
              fontWeight: "400",
              fontSize: "20px",
              lineHeight: "30px",
              color: "#000000",
            }}
          >
            Do you want to exit the quiz?
            <br />
            Click Yes!
          </Typography>
          <DialogContent></DialogContent>
          <DialogActions
            style={{ paddingRight: "30px", paddingBottom: "27px" }}
          >
            <Button
              onClick={handleFinish}
              // color="primary"
              variant="contained"
              style={{
                width: "100px",
                height: "50px",
                borderRadius: "12px",
                marginRight: "5px",
              }}
            >
              <Typography variant="h6">Yes</Typography>
            </Button>
            <Button
              onClick={handleFinishCloseDialog}
              variant="outlined"
              // color="black"
              style={{
                width: "100px",
                height: "50px",
                borderRadius: "12px",
                // backgroundColor: "#DADADA",
              }}
            >
              <Typography variant="h6">No</Typography>
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    </div>
  );
};

export default Quiz_User_Screen;
