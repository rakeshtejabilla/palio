import React, { useState, useEffect } from "react";
import styled from "./QuizComponent.module.css";
import { Button, Typography } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { useRef } from "react";
import { InlineMath } from "react-katex";
import "katex/dist/katex.min.css";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import CancelIcon from "@mui/icons-material/Clear";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ArrowCircleLeftOutlinedIcon from "@mui/icons-material/ArrowCircleLeftOutlined";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  getUserPracticeModuleData,
  sendPracticeModule,
} from "../../service/services/moduleApi";

const RadiusQuizPage = () => {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [questionTimes, setQuestionTimes] = useState({});
  const [currentTime, setCurrentTime] = useState(0);
  const [correctStreak, setCorrectStreak] = useState(0);
  const [wrongStreak, setWrongStreak] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [showSolutionPopup, setShowSolutionPopup] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showExitConfirmation, setShowExitConfirmation] = useState(false);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [consecutiveWrong, setConsecutiveWrong] = useState(0);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const { subTopicId, deepTopicId } = useParams();
  const topic = useParams().topic;
  // const location = useLocation()
  // // console.log(location.state

  // //   )

  // useEffect(()=>{
  //   console.log(location.state
  //     // selectedDeeperTopicName
  //     )
  // },[]);

  const location = useLocation();
  const {
    selectedDeeperTopicName,
    selectedSubTopicName,
    selectedSubjectName,
    selectedTopicName,
  } = location.state || {};

  const timerRef = useRef(null);
  // Answers already sent, so that leaving does not send them again
  const savedIdsRef = useRef(new Set());
  const [isExiting, setIsExiting] = useState(false);
  const [exitError, setExitError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [questionsData, setQuestionData] = useState({});
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showRedirectPopup, setShowRedirectPopup] = useState(false);
  const [redirectData, setRedirectData] = useState({
    message: "",
    blooms_id: 1,
    redirect: false,
  });

  const formatLatexContent = (text) => {
    if (!text || typeof text !== "string") return text;

    text = text.replace(/\\\(/g, "$").replace(/\\\)/g, "$");
    text = text.replace(/\^(\d+)/g, "^{$1}");
    text = text.replace(/\^\{([^}]+)\}/g, "^{$1}");
    text = text.replace(/\\land\s*\{(\d+)\}/g, "^{$1}");
    text = text.replace(/\[Ar\]/g, "\\text{[Ar]}");
    text = text.replace(/(\d+)([spdf])(\d+)/g, "$1$2^{$3}");

    text = text.replace(/\[Ar\]/g, "\\text{[Ar]}");

    // Replace d^{10} style notation
    text = text.replace(/\^(\{[^}]+\}|\d+)/g, "^{$1}");

    // Replace electron configuration numbers
    text = text.replace(/(\d+)s(\d+)/g, "$1\\text{s}^{$2}");
    text = text.replace(/(\d+)p(\d+)/g, "$1\\text{p}^{$2}");
    text = text.replace(/(\d+)d(\d+)/g, "$1\\text{d}^{$2}");

    text = text.replace(/\\\(/g, "(").replace(/\\\)/g, ")");
    text = text.replace(/\^(\d+)/g, "^{$1}");
    text = text.replace(/\^\{([^}]+)\}/g, "^{$1}");
    text = text.replace(/\\land\s*\{(\d+)\}/g, "^{$1}");
    text = text.replace(/\[Ar\]/g, "\\text{[Ar]}");
    text = text.replace(/(\d+)([spdf])(\d+)/g, "$1$2^{$3}");

    // Additional formatting for chemical notation
    text = text.replace(/([A-Z][a-z]?)(\d+)/g, "$1_{$2}");
    text = text.replace(/([A-Z][a-z]?)_(\d+)/g, "$1_{$2}");

    return text;
  };

  const navigate = useNavigate();
  const navigateBackToDashBoard = () => {
    setShowExitConfirmation(true);
  };

  const MixedTextRenderer = ({ text }) => {
    try {
      if (!text) return <span>No content</span>;

      // If the entire string is just a LaTeX expression
      if (/^\$.*\$$/.test(text)) {
        const latexContent = text.slice(1, -1);
        return <InlineMath math={formatLatexContent(latexContent)} />;
      }

      // If the text contains inline LaTeX mixed with normal text
      const parts = text.split(/(\$[^$]+\$)/g);

      return (
        <>
          {parts.map((part, index) => {
            if (part.startsWith("$") && part.endsWith("$")) {
              const latexContent = part.slice(1, -1);
              return (
                <InlineMath
                  key={index}
                  math={formatLatexContent(latexContent)}
                />
              );
            } else {
              return <span key={index}>{part}</span>;
            }
          })}
        </>
      );
    } catch (error) {
      console.error("Error rendering content:", error);
      return <span>Error displaying content</span>;
    }
  };

  const normalizeMathExpr = (expr) => {
    if (!expr || typeof expr !== "string") return "";
    try {
      return expr.replace(/\^{/g, "^").replace(/}/g, "").trim();
    } catch (error) {
      console.error("Error normalizing math expression:", error);
      return expr; // Return original if normalization fails
    }
  };

  const loadPracticeData = async () => {
    try {
      setIsLoadingQuestions(true);
      const result = await getUserPracticeModuleData(deepTopicId);
      const questionList = result?.data?.getPracticeQuestion || [];

      // Process and validate questions
      const transformedQuestions = questionList
        .map((q) => {
          if (!q?.question || !q?.options || !q?.answer) {
            console.warn("Skipping invalid question:", q);
            return null;
          }

          const optionsObject = {};
          const optionLabels = ["a", "b", "c", "d"];

          q.options.forEach((option, i) => {
            optionsObject[optionLabels[i]] =
              typeof option === "string" ? option : "";
          });

          return {
            id: q.practice_question_id || Date.now() + Math.random(),
            deep_topic_id: q.deep_topic_id,
            blooms_id: q.blooms_id,
            difficulty_level: q.difficulty_level,
            question: q.question || "No question text available",
            options: optionsObject,
            answer: q.answer || "",
            solution: q.solution || "No solution available",
            created_at: q.created_at,
          };
        })
        .filter((q) => q !== null);

      // Shuffle only valid questions
      const shuffledQuestions = shuffleArray(transformedQuestions);

      setQuestions(shuffledQuestions);
    } catch (error) {
      console.error("Error loading practice data:", error);
      setQuestions([]);
      setPopupMessage("Failed to load questions. Please try again.");
      setShowPopup(true);
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  useEffect(() => {
    loadPracticeData();
  }, []);

  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const submitProgress = async (forceStatus = null) => {
    const currentQid = questions[current]?.id;
    if (!currentQid) return;

    const allAttemptedForVerdict = questions.filter(
      (q) => selectedAnswers.hasOwnProperty(q.id) || q.id === currentQid
    );

    // For data submission - only include answered questions
    const answeredQuestions = questions.filter(
      (q) =>
        selectedAnswers.hasOwnProperty(q.id) &&
        selectedAnswers[q.id] !== undefined
    );

    const finalTimes = {
      ...questionTimes,
      ...(selectedAnswers[currentQid] !== undefined && {
        [currentQid]: (questionTimes[currentQid] || 0) + currentTime,
      }),
    };

    let status = null;

    // If we're forcing a status (from streak detection)
    if (forceStatus !== null) {
      status = forceStatus ? "PASSED" : "FAILED";
    } else {
      // Calculate verdict based on streaks (including current question)
      let currentStreak = 0;

      // We need to check the last 3 answers in order
      const lastThree = allAttemptedForVerdict.slice(-3);

      if (lastThree.length >= 3) {
        const allCorrect = lastThree.every((q) => {
          const selected = selectedAnswers[q.id];
          return (
            selected !== undefined &&
            normalizeMathExpr(q.options[selected]) ===
              normalizeMathExpr(q.answer)
          );
        });

        const allWrong = lastThree.every((q) => {
          const selected = selectedAnswers[q.id];
          return (
            selected !== undefined &&
            normalizeMathExpr(q.options[selected]) !==
              normalizeMathExpr(q.answer)
          );
        });

        if (allCorrect) {
          status = "PASSED";
        } else if (allWrong) {
          status = "FAILED";
        }
      }
    }

    const payload = {
      status: status || "PASSED",
      questions: answeredQuestions.map((q) => ({
        practice_question_id: q.id,
        deep_topic_id: q.deep_topic_id,
        timeSpent: finalTimes[q.id] || 0,
        options: Object.values(q.options),
        answer: q.answer,
        selectedAnswer: q.options[selectedAnswers[q.id]],
        solution: q.solution || "",
        blooms_id: q.blooms_id,
      })),
    };

    try {
      const response = await sendPracticeModule(payload);
      if (response.data?.submitAnswers) {
        answeredQuestions.forEach((q) => savedIdsRef.current.add(q.id));
      }
      // console.log("Progress submitted successfully:", response);

      if (response.data?.submitAnswers?.redirect) {
        const redirectInfo = {
          message: response.data.submitAnswers.message || "",
          blooms_id: response.data.submitAnswers.blooms_id || 1,
          redirect: true,
        };

        // Store in localStorage
        localStorage.setItem("redirectInfo", JSON.stringify(redirectInfo));
        setRedirectData(redirectInfo);
        setShowRedirectPopup(true);

        return {
          response,
          status: "REDIRECT",
          shouldRedirect: true,
        };
      }
      // Enhanced success handling
      if (response.data?.submitAnswers?.message?.includes("mastered")) {
        setSuccessMessage(response.data.submitAnswers.message);
        setShowSuccessPopup(true);
        return {
          response,
          status: "MASTERED", // Add special status for mastered
          bloomsLevel: response.data.submitAnswers.blooms_id,
        };
      }

      return {
        response,
        status: payload.status,
      };
    } catch (error) {
      console.error("Error submitting progress:", error);
      throw error;
    }
  };

  useEffect(() => {
    const savedRedirect = localStorage.getItem("redirectInfo");
    if (savedRedirect) {
      const redirectInfo = JSON.parse(savedRedirect);
      setRedirectData(redirectInfo);
      setShowRedirectPopup(true);
    }
  }, []);

  const startTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setCurrentTime((prev) => prev + 1);
    }, 1000);
  };

  useEffect(() => {
    startTimer();
    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    if (showSolutionPopup || showPopup) {
      clearInterval(timerRef.current);
    } else {
      startTimer();
    }
  }, [showSolutionPopup, showPopup]);

  const switchQuestion = async (newIndex) => {
    const currentQid = questions[current].id;

    // Record time for the current question
    setQuestionTimes((prev) => ({
      ...prev,
      [currentQid]: (prev[currentQid] || 0) + currentTime,
    }));

    // Check streaks and submit progress if needed
    const isCorrect =
      selectedAnswers[currentQid] !== undefined &&
      normalizeMathExpr(
        questions[current].options[selectedAnswers[currentQid]]
      ) === normalizeMathExpr(questions[current].answer);

    let newCorrectStreak = isCorrect ? consecutiveCorrect + 1 : 0;
    let newWrongStreak = !isCorrect ? consecutiveWrong + 1 : 0;

    setConsecutiveCorrect(newCorrectStreak);
    setConsecutiveWrong(newWrongStreak);

    // Submit progress if streak threshold reached
    if (newCorrectStreak === 3 || newWrongStreak === 3) {
      try {
        setIsLoading(true);
        const forceStatus = newCorrectStreak === 3 ? true : false;
        const { status, shouldRedirect } = await submitProgress(forceStatus);

        // const { status, hasSimulations, simulations } = await submitProgress(forceStatus);

        // if (hasSimulations) {
        //   setSimulationsData(simulations);
        //   setShowSimulationsPopup(true);
        //   return;
        // }
        if (shouldRedirect) {
          return;
        }
        if (status === "MASTERED") {
          return;
        }

        // Load new questions for non-mastered cases
        const freshQuestions = await loadFreshQuestions(deepTopicId);
        if (freshQuestions.length > 0) {
          setQuestions(freshQuestions);
          setCurrent(0);
          setSelectedAnswers({});
          savedIdsRef.current.clear();
          setQuestionTimes({});
          setCurrentTime(0);
          setConsecutiveCorrect(0);
          setConsecutiveWrong(0);
          setShowExplanation(false);
          setShowFeedback(false);
          startTimer();
          setPopupMessage(
            newCorrectStreak === 3
              ? "Great job! New questions loaded."
              : "Let's try some new questions."
          );
          setShowPopup(true);
          return; // Stay on current question until popup is dismissed
        }
      } catch (error) {
        console.error("Error in streak handling:", error);
        setPopupMessage("Error processing your answers. Please try again.");
        setShowPopup(true);
      } finally {
        setIsLoading(false);
      }
    }

    // Proceed to next question
    clearInterval(timerRef.current);
    setCurrentTime(0);
    setCurrent(newIndex);
    setShowFeedback(false);
    setShowExplanation(false);
    startTimer();
  };

  const formatTime = (totalSeconds) => {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  const handleOptionSelect = (questionId, key) => {
    if (!questions[current] || showSuccessPopup) return;

    clearInterval(timerRef.current);
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: key }));
    setShowFeedback(true);
    setShowExplanation(false);
  };

  const loadFreshQuestions = async (deepTopicId) => {
    try {
      // Add cache busting parameter
      const result = await getUserPracticeModuleData(deepTopicId, true);
      const questionList = result?.data?.getPracticeQuestion || [];

      return processAndShuffleQuestions(questionList);
    } catch (error) {
      console.error("Error loading fresh questions:", error);
      return [];
    }
  };

  const processAndShuffleQuestions = (questionList) => {
    const transformed = questionList
      .map((q) => {
        if (!q?.question || !q?.options || !q?.answer) return null;

        const optionsObject = {};
        ["a", "b", "c", "d"].forEach((label, i) => {
          optionsObject[label] = q.options[i] || "";
        });

        return {
          id: q.practice_question_id || Date.now() + Math.random(),
          deep_topic_id: q.deep_topic_id,
          blooms_id: q.blooms_id,
          difficulty_level: q.difficulty_level,
          question: q.question || "No question text",
          options: optionsObject,
          answer: q.answer || "",
          solution: q.solution || "No solution available",
          created_at: q.created_at,
        };
      })
      .filter((q) => q !== null);

    return shuffleArray(transformed);
  };

  // Saves the answers given since the last save, then leaves the quiz
  const handleExit = async () => {
    const unsaved = questions.filter(
      (q) =>
        selectedAnswers[q.id] !== undefined && !savedIdsRef.current.has(q.id)
    );

    // After a failed save, a second click leaves without saving
    if (unsaved.length && !exitError) {
      const currentQid = questions[current].id;
      setIsExiting(true);
      try {
        const response = await sendPracticeModule({
          status: "PASSED", // not used: each answer is checked on its own
          leftEarly: true,
          questions: unsaved.map((q) => ({
            practice_question_id: q.id,
            deep_topic_id: q.deep_topic_id,
            timeSpent:
              (questionTimes[q.id] || 0) +
              (q.id === currentQid ? currentTime : 0),
            options: Object.values(q.options),
            answer: q.answer,
            selectedAnswer: q.options[selectedAnswers[q.id]],
            solution: q.solution || "",
            blooms_id: q.blooms_id,
          })),
        });
        if (!response.data?.submitAnswers) {
          throw new Error(response.errors?.[0]?.message);
        }
      } catch (error) {
        console.error("Error saving answers on exit:", error);
        setExitError(
          "Your last answers could not be saved. Click Yes to exit without saving them."
        );
        return;
      } finally {
        setIsExiting(false);
      }
    }

    setShowExitConfirmation(false);
    navigate(`/student/dashboard`);
  };

  const handleSubmit = () => {
    const currentQid = questions[current].id;
    const finalTimes = {
      ...questionTimes,
      [currentQid]: (questionTimes[currentQid] || 0) + currentTime,
    };

    const attempted = questions.filter(
      (q) => selectedAnswers.hasOwnProperty(q.id) || q.id === currentQid
    );

    const payload = questions.map((q) => ({
      questionId: q.id,
      selectedAnswer: selectedAnswers[q.id]
        ? q.options[selectedAnswers[q.id]]
        : null,
      timeSpent: finalTimes[q.id] || 0,
    }));

    // console.log("Payload to backend:", payload);
  };

  if (questions.length === 0)
    return <div className={styled.loading}>Loading...</div>;

  const currentQuestion = questions[current];
  const total = questions.length;

  return (
    <div className={styled.pageWrapper}>
      {(isLoading || isLoadingQuestions) && (
        <div className={styled.loaderOverlay}>
          <div className={styled.loaderContainer}>
            <div className={styled.loader}></div>
            <Typography>
              {isLoading
                ? "Loading new questions..."
                : "Preparing your practice question..."}
            </Typography>{" "}
          </div>
        </div>
      )}

      {!isLoadingQuestions && questions.length === 0 && (
        <div className={styled.errorState}>
          <Typography variant="h6">No questions available</Typography>
          <Button
            variant="contained"
            onClick={loadPracticeData}
            className={styled.retryButton}
          >
            Retry
          </Button>
        </div>
      )}

      {!isLoadingQuestions && questions.length > 0 && (
        <div
          className={`${styled.quizContainer} ${
            showPopup || showSolutionPopup ? styled.blur : ""
          }`}
        >
          <div className={styled.quizHeader}>
            {/* <img src={logo} style={{ height: "80px" }} /> */}
            {/* <Typography style={{ fontSize: "35px", fontWeight: "700" }}>
            Question
          </Typography> */}
            <div>
              <Button
                onClick={navigateBackToDashBoard}
                style={{
                  fontSize: "25px",
                  height: "60px",
                  display: "flex",
                  gap: "5px",
                }}
                className={styled.btnNext}
              >
                <ArrowCircleLeftOutlinedIcon sx={{ fontSize: "50px" }} />
              </Button>
            </div>

            <div className={styled.timer}>
              <AccessTimeIcon className={styled.clockIcon} />
              <Typography style={{ fontSize: "20px" }}>
                {formatTime(currentTime)}
              </Typography>
            </div>
          </div>
          <div></div>
          <div
            style={{ gap: "20px", display: "flex", flexDirection: "column" }}
          >
            <div>
              <Typography style={{ fontSize: "24px", fontWeight: "400" }}>
                {" "}
                <MixedTextRenderer text={currentQuestion.question} />
              </Typography>
            </div>
            {/* <div className={styled.progressBar}></div> */}

            <div className={styled.options}>
              {Object.entries(currentQuestion.options).map(([key, value]) => {
                const userAnswer = selectedAnswers[currentQuestion.id];
                const isSelected = userAnswer === key;
                const normalizeMathExpr = (expr) => {
                  return expr.replace(/\^{/g, "^").replace(/}/g, "").trim();
                };
                // const correctKey = Object.entries(currentQuestion.options).find(
                //   ([k, v]) => v === currentQuestion.answer
                // )?.[0];

                const correctKey = Object.entries(currentQuestion.options).find(
                  ([k, v]) =>
                    normalizeMathExpr(v) ===
                    normalizeMathExpr(currentQuestion.answer)
                )?.[0];

                const isCorrectAnswer = key === correctKey;

                let optionClass = styled.option;
                if (userAnswer) {
                  if (isSelected && isCorrectAnswer) {
                    optionClass += ` ${styled.correct}`;
                  } else if (isSelected && !isCorrectAnswer) {
                    optionClass += ` ${styled.incorrect}`;
                  } else if (!isSelected && isCorrectAnswer) {
                    optionClass += ` ${styled.correct}`;
                  }
                }

                return (
                  <button
                    key={key}
                    className={`${optionClass} flex w-full items-start rounded-lg border p-4 text-left transition-colors`}
                    onClick={() => handleOptionSelect(currentQuestion.id, key)}
                    disabled={!!userAnswer}
                  >
                    <div style={{ display: "flex", gap: "10px" }}>
                      <div
                        style={{
                          height: "28px",
                          width: "28px",
                          borderRadius: "50%",
                          border: "2px solid rgb(166, 171, 166)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {isSelected && isCorrectAnswer && (
                          <TaskAltIcon
                            style={{ fontSize: 20, color: "green" }}
                          />
                        )}
                        {isSelected && !isCorrectAnswer && (
                          <CancelOutlinedIcon
                            style={{ fontSize: 20, color: "red" }}
                          />
                        )}
                        {!isSelected && isCorrectAnswer && userAnswer && (
                          <TaskAltIcon
                            style={{ fontSize: 20, color: "green" }}
                          />
                        )}
                      </div>

                      <Typography
                        style={{
                          fontSize: "20px",
                          color: userAnswer
                            ? isSelected
                              ? isCorrectAnswer
                                ? "#2e7d32"
                                : "#d32f2f"
                              : isCorrectAnswer
                                ? "#2e7d32"
                                : "#000"
                            : "#000",
                          fontWeight: "500",
                        }}
                      >
                        <MixedTextRenderer text={value} />
                      </Typography>
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              {showFeedback && (
                <div className={`${styled.feedbackBox} mt-4`}>
                  {normalizeMathExpr(
                    questions[current].options[
                      selectedAnswers[currentQuestion.id]
                    ]
                  ) === normalizeMathExpr(currentQuestion.answer) ? (
                    <div className={styled.correctBox}>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                        }}
                      >
                        <TaskAltIcon
                          className="h-5 w-5 "
                          style={{ color: "green" }}
                        />

                        <Typography
                          style={{
                            color: "green",
                            fontWeight: "500",
                            fontSize: "18px",
                          }}
                        >
                          Correct!
                        </Typography>
                      </div>

                      {!showExplanation ? (
                        <Button
                          variant="text"
                          onClick={() => setShowExplanation(true)}
                          style={{
                            textTransform: "none",
                            fontSize: "16px",
                            marginTop: "8px",
                          }}
                        >
                          Show explanation
                        </Button>
                      ) : (
                        <Typography
                          style={{ fontSize: "20px", marginTop: "8px" }}
                        >
                          <MixedTextRenderer
                            text={
                              currentQuestion.solution ||
                              "No explanation available."
                            }
                          />
                        </Typography>
                      )}
                    </div>
                  ) : (
                    <div className={styled.incorrectBox}>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                        }}
                      >
                        <div
                          style={{
                            height: "28px",
                            width: "28px",
                            borderRadius: "50%",
                            border: "2px solid red",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <CancelIcon
                            style={{ color: "red", fontSize: "18px" }}
                          />
                        </div>

                        <Typography
                          style={{
                            color: "red",
                            fontWeight: "500",
                            fontSize: "18px",
                          }}
                        >
                          Incorrect. The correct answer is indicated above.
                        </Typography>
                      </div>

                      {!showExplanation ? (
                        <Button
                          variant="text"
                          onClick={() => setShowExplanation(true)}
                          style={{
                            textTransform: "none",
                            fontSize: "16px",
                            marginTop: "8px",
                          }}
                        >
                          Show explanation
                        </Button>
                      ) : (
                        <Typography
                          style={{ fontSize: "18px", marginTop: "8px" }}
                        >
                          <MixedTextRenderer
                            text={
                              currentQuestion.solution ||
                              "No explanation available."
                            }
                          />
                        </Typography>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className={styled.quizFooter}>
            <Button
              variant="contained"
              className={styled.btnNext}
              onClick={() => switchQuestion((current + 1) % total)}
              disabled={!selectedAnswers.hasOwnProperty(currentQuestion.id)}
            >
              <Typography variant="h6">Next</Typography>
            </Button>
          </div>

          {showSuccessPopup && (
            <div className={styled.popupOverlay}>
              <div className={styled.successPopup}>
                <TaskAltIcon
                  style={{
                    fontSize: 60,
                    color: "#4CAF50",
                    marginBottom: "20px",
                  }}
                />
                <Typography variant="h5" className={styled.successMessage}>
                  {successMessage}
                </Typography>
                <Typography variant="body1" style={{ marginBottom: "20px" }}>
                  You've demonstrated mastery of this topic!
                </Typography>
                <Button
                  variant="contained"
                  color="primary"
                  className={styled.successButton}
                  onClick={() => navigate(`/student/dashboard`)}
                >
                  Return to Dashboard
                </Button>
              </div>
            </div>
          )}

          {showExitConfirmation && (
            <div className={styled.popupOverlay}>
              <div className={styled.popup}>
                <Typography variant="h6" style={{ marginBottom: "16px" }}>
                  Are you sure you want to exit?
                </Typography>
                {exitError && (
                  <Typography color="error" style={{ marginBottom: "16px" }}>
                    {exitError}
                  </Typography>
                )}

                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: "16px",
                  }}
                >
                  <Button
                    variant="contained"
                    onClick={handleExit}
                    disabled={isExiting}
                  >
                    {isExiting ? "Saving..." : "Yes"}
                  </Button>

                  <Button
                    variant="contained"
                    color="error"
                    disabled={isExiting}
                    onClick={() => {
                      setExitError("");
                      setShowExitConfirmation(false);
                    }}
                  >
                    No
                  </Button>
                </div>
              </div>
            </div>
          )}

          {showRedirectPopup && (
            <div className={styled.popupOverlay}>
              <div className={styled.popup}>
                <Typography variant="h5" style={{ marginBottom: "16px" }}>
                  You need to learn this Topic{" "}
                </Typography>
                {/* <Typography variant="body1" style={{ marginBottom: "16px" }}>
                  {redirectData.message ||
                    "You've completed this practice session!"}
                </Typography>
                <Typography variant="body1" style={{ marginBottom: "24px" }}>
                  Bloom's Level: {redirectData.blooms_id}
                </Typography> */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: "16px",
                  }}
                >
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={() => {
                      localStorage.removeItem("redirectInfo");
                      // navigate("/SimulationViewer", {
                      //   state: {
                      //     selectedDeeperTopicName,
                      //     selectedSubTopicName,
                      //     selectedSubjectName,
                      //     selectedTopicName,
                      //     // Include any other data you need to pass
                      //   },
                      // });
                      navigate(`/student/radiusLearning?subTopicId=${subTopicId}&deepTopicId=${deepTopicId}`);
                    }}
                    style={{ minWidth: "120px" }}
                  >
                    Go to Learning page
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RadiusQuizPage;
