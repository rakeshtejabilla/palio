import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Container,
  Snackbar,
  Alert,
  Typography,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Radio,
  RadioGroup,
  FormLabel,
  Modal,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
// import Quiz_MultipleChoice from "./Quiz_MultipleChoice";
// import Quiz_TrueOrFalse from "./Quiz_TrueOrFalse";
// import Quiz_Descriptive from "./Quiz_Descriptive";
// import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import ToolbarQuiz from "./ToolbarQuiz";
import styles from "./Quiz.module.css";
import HeaderInfo from "./HeaderInfo";
import MultipleChoiceQuestionComponent from "./MultipleChoiceQuestionComponent";
import TrueOrFalseComponent from "./TrueOrFalseComponent";
import DescriptiveTypeComponent from "./DescriptiveTypeComponent";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { createQuizApi, updateQuizApi } from "../../service/services/moduleApi";
// import { DatePicker } from "@mui/x-date-pickers/DatePicker";
// import { TimePicker } from "@mui/x-date-pickers/TimePicker";
// import PublishButton from "./PublishButton";
import { getQuizApi } from "../../service/services/moduleApi";

const QuizContainer = () => {
  const { topicId, subTopicData, subTopicTitle, quizTitle } =
    useLocation().state || {};
  const { courseId: courseId, quizId: quizId } = useParams();
  // const isMobile = useMediaQuery("(max-width:768px)");

  useEffect(() => {
    if (quizId) {
      getQuizData();
      // setEachQuestionWeightage(parseInt(subTopic.marks));
    }
  }, [quizId]);

  const [resultOption, setResultOption] = useState("immediate");

  const [quizType, setQuizType] = useState(10);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const navigate = useNavigate();
  const [storedQuizInfo, setStoredQuizInfo] = useState({});
  const [eachQuestionWeightage, setEachQuestionWeightage] = useState(
    parseInt(subTopicData?.marks) || 1
  );

  const [questions, setQuestions] = useState([
    {
      questionId: "Q1",
      question: "",
      // options: [{ answer: "", is_correct: false, order: 1 }],
      options: Array.from({ length: 4 }, (_, i) => ({
        answer: "",
        is_correct: false,
        order: i + 1,
      })),
      solution: "",
      questionType: 10,
      subTopic: "",
      isSaved: false,
      difficultyLevel: "",
      weightage: eachQuestionWeightage,
    },
  ]);

  const [savedQuestionData, setSavedQuestionData] = useState({});
  const [isPublishing, setIsPublishing] = useState(false);
  const [immediateResult, setImmediateResult] = useState(false);
  const [backStep, setBackStep] = useState(false);

  const [openModal, setOpenModal] = useState(false);
  const [openQuestionDelDialog, setOpenQuestionDelDialog] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "info", // 'error', 'warning', 'info', 'success'
  });

  // Add handler to close toast
  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  // Add helper function to show toast
  const showToast = (message, severity = "info") => {
    setToast({
      open: true,
      message,
      severity,
    });
  };

  const handleSaveAndNextQuestion = (questionData) => {
    setQuestions((prevQuestions) => {
      const updatedQuestions = [...prevQuestions];
      updatedQuestions[currentQuestionIndex] = {
        ...questionData,
        solution: prevQuestions[currentQuestionIndex]?.solution || "",
        isSaved: true,
        questionType: quizType,
      };

      return updatedQuestions;
    });

    setCurrentQuestionIndex((prevIndex) => {
      if (prevIndex < questions.length - 1) {
        return prevIndex + 1;
      } else {
        handleAddQuestion();
        return prevIndex + 1;
      }
    });
  };

  const handleQuizTypeChange = (event) => {
    if (questions[currentQuestionIndex].isSaved) {
      return;
    }

    const newType = event.target.value;
    setQuizType(newType);

    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex] = {
      ...updatedQuestions[currentQuestionIndex],
      questionId: `Q${currentQuestionIndex + 1}`,
      question: "",
      options:
        newType === 20
          ? [
              { answer: "True", is_correct: false, order: 1 },
              { answer: "False", is_correct: false, order: 2 },
            ]
          : newType === 30
            ? [{ answer: "", is_correct: true, order: 1 }]
            : // : [{ answer: "", is_correct: false, order: 1 }],
              Array.from({ length: 4 }, (_, i) => ({
                answer: "",
                is_correct: false,
                order: i + 1,
              })),
      solution: "",
      questionType: newType,
      subTopic: "",
      isSaved: false,
      difficultyLevel: "",
      weightage: eachQuestionWeightage,
    };
    setQuestions(updatedQuestions);
  };

  const handleSelectQuestion = (index) => {
    setCurrentQuestionIndex(index);
    const selectedQuestion = questions[index];
    setQuizType(selectedQuestion.questionType);
  };

  // const handleAddQuestion = () => {
  //   const newQuestion = {
  //     questionId: `Q${questions.length + 1}`,
  //     question: "",
  //     options:
  //       quizType === 20
  //         ? [
  //             { answer: "True", is_correct: false, order: 1 },
  //             { answer: "False", is_correct: false, order: 2 },
  //           ]
  //         : [
  //             { answer: "", is_correct: false, order: 1 },
  //             { answer: "", is_correct: false, order: 2 },
  //             { answer: "", is_correct: false, order: 3 },
  //             { answer: "", is_correct: false, order: 4 },
  //           ],
  //     solution: "",
  //     questionType: quizType,
  //     subTopic: "",
  //     isSaved: false,
  //     difficultyLevel: "",
  //     weightage: eachQuestionWeightage,
  //   };
  //   setQuestions([...questions, newQuestion]);
  //   setCurrentQuestionIndex(questions.length);
  // };

  const handleAddQuestion = () => {
    // Check if the current question is saved before adding a new one
    if (
      questions[currentQuestionIndex] &&
      !questions[currentQuestionIndex].isSaved
    ) {
      showToast(
        "Please save the current question before adding a new one",
        "warning"
      );
      return;
    }

    const newQuestion = {
      questionId: `Q${questions.length + 1}`,
      question: "",
      options:
        quizType === 20 // True/False
          ? [
              { answer: "True", is_correct: false, order: 1 },
              { answer: "False", is_correct: false, order: 2 },
            ]
          : quizType === 30 // Descriptive
            ? [{ answer: "", is_correct: true, order: 1 }]
            : // Multiple Choice (default)
              Array.from({ length: 4 }, (_, i) => ({
                answer: "",
                is_correct: false,
                order: i + 1,
              })),
      solution: "",
      questionType: quizType,
      subTopic: "",
      isSaved: false,
      difficultyLevel: "",
      weightage: eachQuestionWeightage,
    };

    setQuestions([...questions, newQuestion]);
    setCurrentQuestionIndex(questions.length); // This will point to the new question
  };

  const handleSaveQuestion = (questionData) => {
    const currentQuestion = questions[currentQuestionIndex];

    if (!currentQuestion.question.trim()) {
      showToast("Please enter the question", "error");
      return;
    }

    if (currentQuestion.questionType === 10) {
      // Multiple Choice
      if (currentQuestion.options.some((opt) => opt.answer.startsWith(" "))) {
        showToast("Options cannot start with spaces", "error");
        return;
      }
    }

    switch (currentQuestion.questionType) {
      case 10: // Multiple Choice
        if (!currentQuestion.options.some((opt) => opt.is_correct)) {
          showToast(
            "Please select the correct answer for multiple choice question",
            "error"
          );
          return;
        }
        if (currentQuestion.options.some((opt) => !opt.answer.trim())) {
          showToast("Please fill in all options", "error");
          return;
        }
        break;

      case 20: // True/False
        if (!currentQuestion.options.some((opt) => opt.is_correct)) {
          showToast(
            "Please select either True or False as the correct answer",
            "error"
          );
          return;
        }
        break;

      case 30: // Descriptive
        if (!currentQuestion.options[0]?.answer.trim()) {
          showToast(
            "Please provide the correct answer for descriptive question",
            "error"
          );
          return;
        }
        break;
    }

    // if (!currentQuestion.difficultyLevel) {
    //   showToast("Please select a difficulty level", "error");
    //   return;
    // }

    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex] = {
      ...questionData,
      solution: currentQuestion.solution,
      isSaved: true,
      questionType: quizType,
      wasReset: false,
    };
    setQuestions(updatedQuestions);
    showToast("Question saved successfully", "success");
  };

  // Add this function to handle storing original data
  const handleStoreOriginalData = (index, data) => {
    setSavedQuestionData((prev) => ({
      ...prev,
      [index]: data,
    }));
  };

  const handleCancelQuestion = () => {
    if (questions.length > 1) {
      setOpenQuestionDelDialog(true);
      // const updatedQuestions = questions
      //   .filter((_, index) => index !== currentQuestionIndex)
      //   .map((q, i) => ({
      //     ...q,
      //     questionId: `Q${i + 1}`,
      //   }));
      // setQuestions(updatedQuestions);
      // setCurrentQuestionIndex((prevIndex) =>
      //   prevIndex === 0 ? 0 : prevIndex - 1
      // );
      // showToast("The question has been deleted", "success");
    } else {
      showToast("Cannot delete the last question", "error");
    }
  };

  const handleQuestionChange = (value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].question = value;
    setQuestions(updatedQuestions);
  };

  const handleOptionChange = (index, value) => {
    const updatedQuestions = [...questions];
    const currentOptions = [...updatedQuestions[currentQuestionIndex].options];
    currentOptions[index] = {
      ...currentOptions[index],
      answer: value,
    };
    updatedQuestions[currentQuestionIndex] = {
      ...updatedQuestions[currentQuestionIndex],
      options: currentOptions,
    };
    setQuestions(updatedQuestions);
  };

  const handleDeleteOption = (index) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].options = updatedQuestions[
      currentQuestionIndex
    ].options
      .filter((_, i) => i !== index)
      .map((opt, i) => ({
        ...opt,
        order: i + 1,
      }));
    setQuestions(updatedQuestions);
  };

  const handleAddOption = () => {
    const updatedQuestions = [...questions];
    const currentOptions = updatedQuestions[currentQuestionIndex].options;
    if (currentOptions.length < 6) {
      currentOptions.push({
        answer: "",
        is_correct: false,
        order: currentOptions.length + 1,
      });
      setQuestions(updatedQuestions);
    } else {
      showToast("Maximum 6 options allowed", "warning");
    }
  };

  const handleCheckboxChange = (index) => {
    const updatedQuestions = [...questions];
    const currentOptions = updatedQuestions[currentQuestionIndex].options.map(
      (opt, i) => ({
        ...opt,
        is_correct: i === index,
      })
    );
    updatedQuestions[currentQuestionIndex] = {
      ...updatedQuestions[currentQuestionIndex],
      options: currentOptions,
    };
    setQuestions(updatedQuestions);
  };

  const handleSolutionChange = (value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].solution = value;
    setQuestions(updatedQuestions);
  };

  // const handleImmediateResultChange = (event) => {
  //   setImmediateResult(event.target.checked);
  // }

  // const handleBackStepChange = (event) => {
  //   setBackStep(event.target.checked);
  // };

  const handlePublish = async () => {
    // Validate all questions before publishing
    const allQuestionsValid = questions.every((q) => {
      // Basic validation
      // if (!q.question.trim() || !q.difficultyLevel) return false;
      if (!q.question.trim()) return false;

      // Type-specific validation
      switch (q.questionType) {
        case 10: // Multiple Choice
          return (
            q.options.every((opt) => opt.answer.trim()) &&
            q.options.some((opt) => opt.is_correct)
          );
        case 20: // True/False
          return q.options.some((opt) => opt.is_correct);
        default:
          return true;
      }
    });

    if (!allQuestionsValid) {
      showToast(
        "Please complete all questions (question text, answers, correct selection) before publishing",
        // "Please complete all questions (question text, answers, correct selection, and difficulty level) before publishing",
        "error"
      );
      return;
    }

    // Calculate total weightage
    const totalWeightage = questions.reduce(
      (sum, q) => sum + (q.weightage || 0),
      0
    );

    const formattedQuestions = {
      topic_id: topicId || "",
      quiz_title: subTopicTitle || "",
      quiz_weightage: totalWeightage,
      time: parseInt(subTopicData?.time),
      quiz_description: subTopicData?.description || "",
      question: questions.map((q) => ({
        question: q.question,
        question_type:
          q.questionType === 10
            ? "MULTIPLE_CHOICE"
            : q.questionType === 20
              ? "BOOLEAN"
              : "SINGLE_CHOICE",
        question_weightage: q.weightage || 0,
        hint: q.solution,
        answer: q.options.map((opt) => ({
          answer: opt.answer,
          is_correct: opt.is_correct,
          order: opt.order,
        })),
        randomized_order: true,
      })),
      immediate_result: resultOption === "immediate",
      back_step: resultOption === "back",
    };

    try {
      const response = await createQuizApi(formattedQuestions);
      if (response?.data?.createQuiz) {
        navigate(`/dashboard/edit/course/${courseId}`, {
          state: {
            showTopics: true,
            activeTab: 1,
            selectedComponent: "topics",
          },
        });
      }
      showToast("Quiz published successfully", "success");
    } catch (error) {
      showToast("Error publishing the quiz", "error");
    }
  };

  const handleUpdate = async () => {
    // Validate all questions before updating
    const allQuestionsValid = questions.every((q) => {
      if (!q.question.trim()) return false;

      switch (q.questionType) {
        case 10: // Multiple Choice
          return (
            q.options.every((opt) => opt.answer.trim()) &&
            q.options.some((opt) => opt.is_correct)
          );
        case 20: // True/False
          return q.options.some((opt) => opt.is_correct);
        case 30: // Descriptive
          return q.options[0]?.answer.trim();
        default:
          return true;
      }
    });

    if (!allQuestionsValid) {
      showToast(
        "Please complete all questions (question text, answers, and correct selection) before updating",
        "error"
      );
      return;
    }

    // Calculate total weightage
    const totalWeightage = questions.reduce(
      (sum, q) => sum + (q.weightage || 0),
      0
    );

    const formattedQuestions = {
      quiz_id: quizId, // Include quizId for update
      topic_id: topicId || "",
      quiz_title: subTopicTitle || "",
      quiz_weightage: totalWeightage,
      time: parseInt(subTopicData?.time),
      quiz_description: subTopicData?.description || "",
      question: questions.map((q) => ({
        question_id: q.questionId, // Include questionId for update
        question: q.question,
        question_type:
          q.questionType === 10
            ? "MULTIPLE_CHOICE"
            : q.questionType === 20
              ? "BOOLEAN"
              : "SINGLE_CHOICE",
        question_weightage: q.weightage || 0,
        hint: q.solution,
        answer: q.options.map((opt) => ({
          answer: opt.answer,
          is_correct: opt.is_correct,
          order: opt.order,
        })),
        randomized_order: true,
      })),
      immediate_result: resultOption === "immediate",
      back_step: resultOption === "back",
    };

    // const updatePayload = {
    //   quiz_id: quizId,
    //   topic_id: topicId || "",
    //   quiz_title: subTopicTitle || "",
    //   quiz_weightage: totalWeightage,
    //   time: parseInt(subTopicData?.time),
    //   quiz_description: subTopicData?.description || "",
    //   questions: questions.map((q) => ({
    //     // Changed from 'question' to 'questions'
    //     question_id: q.questionId,
    //     question: q.question,
    //     question_type:
    //       q.questionType === 10
    //         ? "MULTIPLE_CHOICE"
    //         : q.questionType === 20
    //           ? "BOOLEAN"
    //           : "SINGLE_CHOICE",
    //     question_weightage: q.weightage || 0,
    //     hint: q.solution,
    //     answers: q.options.map((opt) => ({
    //       // Changed from 'answer' to 'answers'
    //       answer: opt.answer,
    //       is_correct: opt.is_correct,
    //       order: opt.order,
    //     })),
    //     randomized_order: true,
    //   })),
    //   immediate_result: resultOption === "immediate",
    //   back_step: resultOption === "back",
    // };

    // try {
    //   const response = await updateQuizApi(quizId, formattedQuestions);
    //   if (response?.errors[0]?.code === "INTERNAL_SERVER_ERROR") {
    //     showToast("Error updating the quiz", "error");
    //   } else if (response?.data?.updateQuiz) {
    //     navigate(`/dashboard/edit/course/${courseId}`, {
    //       state: {
    //         showTopics: true,
    //         activeTab: 1,
    //         selectedComponent: "topics",
    //       },
    //     });
    //     showToast("Quiz updated successfully", "success");
    //   }
    // } catch (error) {
    //   showToast("Error updating the quiz", "error");
    // }

    try {
      const response = await updateQuizApi(quizId, formattedQuestions);

      // Check for errors in response
      if (response?.errors) {
        showToast(
          "Error updating the quiz: " + response.errors[0].message,
          "error"
        );
        return;
      }

      if (response?.data?.updateQuiz) {
        navigate(`/dashboard/edit/course/${courseId}`, {
          state: {
            showTopics: true,
            activeTab: 1,
            selectedComponent: "topics",
          },
        });
        showToast("Quiz updated successfully", "success");
      } else {
        showToast("Error updating the quiz", "error");
      }
    } catch (error) {
      console.error("Update quiz error:", error);
      showToast(
        error.response?.data?.errors?.[0]?.message || "Error updating the quiz",
        "error"
      );
    }
  };

  // const handlePublish = async () => {
  //   const updatedQuestions = questions.map((q) => ({ ...q, isSaved: true }));
  //   setQuestions(updatedQuestions);

  //   const allQuestionsSaved = questions.every((q) => q.isSaved);

  //   if (!allQuestionsSaved) {
  //     showToast(
  //       "save all the questions, To publish the quiz press the Publish again ",
  //       "error"
  //     );
  //     return;
  //   }

  //   // Format questions for logging
  //   const totalWeightage = questions.reduce(
  //     (sum, q) => sum + (q.weightage || 0),
  //     0
  //   );

  //   const formattedQuestions = {
  //     // sub_topic_id: subTopicData?.subTopic[0]?.sub_topic_id || "",
  //     // sub_topic_id: subTopicData?.sub_topic_id || "",
  //     topic_id: topicId || "",
  //     quiz_title: subTopicTitle || "",
  //     quiz_weightage: totalWeightage,
  //     time: parseInt(subTopicData?.time),
  //     quiz_description: subTopicData.description,
  //     question: questions.map((q) => ({
  //       question: q.question,
  //       question_type:
  //         q.questionType === 10
  //           ? "MULTIPLE_CHOICE"
  //           : q.questionType === 20
  //             ? "BOOLEAN"
  //             : "SINGLE_CHOICE",
  //       question_weightage: q.weightage || 0,
  //       hint: q.solution,
  //       answer: q.options.map((opt) => ({
  //         answer: opt.answer,
  //         is_correct: opt.is_correct,
  //         order: opt.order,
  //       })),
  //       randomized_order: true,
  //     })),
  //     immediate_result: resultOption === "immediate",
  //     back_step: resultOption === "back",
  //     // immediate_result: immediateResult,
  //     // back_step: backStep,
  //   };

  //   // if (immediateResult || backStep) {
  //   //   formattedQuestions.scheduling = {
  //   //     instructions,
  //   //     selected_date: selectedDate,
  //   //     start_time: startTime,
  //   //     end_time: endTime,
  //   //   };
  //   //   setOpenModal(true);
  //   // } else {

  //   try {
  //     const response = await createQuizApi(formattedQuestions);
  //     if (response?.data?.createQuiz) {
  //       navigate(`/dashboard/edit/course/${courseId}`, {
  //         state: {
  //           showTopics: true,
  //           activeTab: 1,
  //           selectedComponent: "topics",
  //         },
  //       });
  //     }
  //     // console.log("Published Questions:", response);
  //     // console.table(formattedQuestions);

  //     showToast("Questions published successfully", "success");
  //   } catch (error) {
  //     showToast("Error publishing the quiz", "error");
  //   }
  //   // }
  //   // else {
  //   //   showToast(
  //   //     "Both 'Immediate Result' and 'Back Step' must be selected to schedule the quiz.",
  //   //     "error"
  //   //   );
  //   // }
  // };

  const handleDifficultyChange = (level) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex] = {
      ...updatedQuestions[currentQuestionIndex],
      difficultyLevel: level,
    };
    setQuestions(updatedQuestions);
  };

  const handleCorrectAnswerChange = (value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].correctAnswer = value;
    setQuestions(updatedQuestions);
  };

  const handleWeightageChange = (value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex] = {
      ...updatedQuestions[currentQuestionIndex],
      weightage: parseInt(value) || 1,
    };
    setQuestions(updatedQuestions);
  };

  const renderQuiz = () => {
    if (!questions[currentQuestionIndex]) {
      return <p>Loading question...</p>; // Prevents the error when question is undefined
    }

    const currentQuestionType = questions[currentQuestionIndex]?.questionType;
    const currentQuestion = questions[currentQuestionIndex];

    const commonProps = {
      question: currentQuestion.question,
      options: currentQuestion.options,
      solution: currentQuestion.solution,
      weightage: currentQuestion.weightage,
      onQuestionChange: handleQuestionChange,
      onWeightageChange: handleWeightageChange,
      onSolutionChange: handleSolutionChange,
      storedQuizInfo: storedQuizInfo,
    };

    switch (currentQuestionType) {
      case 10:
        return (
          <MultipleChoiceQuestionComponent
            {...commonProps}
            storedQuizInfo={storedQuizInfo}
            onOptionChange={handleOptionChange}
            onDeleteOption={handleDeleteOption}
            onAddOption={handleAddOption}
            onSelectOption={handleCheckboxChange}
          />
        );
      case 20:
        return (
          <TrueOrFalseComponent
            {...commonProps}
            onSelectOption={handleCheckboxChange}
          />
        );
      case 30:
        return (
          <DescriptiveTypeComponent
            {...commonProps}
            onOptionChange={handleOptionChange}
          />
        );
      default:
        return null;
    }
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };

  // const getQuizData = async () => {
  //   try {
  //     const { data } = await getQuizApi(quizId);
  //     if (data?.getQuiz?.quiz_id) {
  //       // console.log(data.getQuiz.question[0]?.question, "data");
  //       setStoredQuizInfo(data.getQuiz);
  //     }
  //   } catch (error) {
  //     throw error;
  //   }
  // };

  const getQuizData = async () => {
    try {
      const { data } = await getQuizApi(quizId);
      if (data?.getQuiz?.quiz_id) {
        setStoredQuizInfo(data.getQuiz);

        // Map the API response to your questions state
        const mappedQuestions = data.getQuiz.question.map((q, index) => ({
          questionId: q.question_id || `Q${index + 1}`,
          question: q.question,
          options: q.answer.map((a) => ({
            answer: a.answer,
            is_correct: a.is_correct,
            order: a.order,
          })),
          solution: q.answer.find((a) => a.hint)?.hint || "", // Assuming hint is at answer level
          questionType:
            q.question_type === "MULTIPLE_CHOICE"
              ? 10
              : q.question_type === "BOOLEAN"
                ? 20
                : 30,
          subTopic: "",
          isSaved: true,
          difficultyLevel: "", // You might want to add this to your API
          weightage: q.question_weightage || eachQuestionWeightage,
        }));

        setQuestions(mappedQuestions);
        setResultOption(
          data.getQuiz.immediate_result
            ? "immediate"
            : data.getQuiz.back_step
              ? "back"
              : "immediate"
        );
      }
    } catch (error) {
      throw error;
    }
  };

  const handleDeleteQuestion = () => {
    const updatedQuestions = questions
      .filter((_, index) => index !== currentQuestionIndex)
      .map((q, i) => ({
        ...q,
        questionId: `Q${i + 1}`,
      }));
    setQuestions(updatedQuestions);
    setCurrentQuestionIndex((prevIndex) =>
      prevIndex === 0 ? 0 : prevIndex - 1
    );
    showToast("The question has been deleted", "success");
    setOpenQuestionDelDialog(false);
    // return;
  };

  const handleScheduleQuiz = async () => {
    const selectedDateObj = new Date(selectedDate);
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    if (selectedDateObj < currentDate) {
      showToast("The selected date cannot be in the past.", "error");
      return;
    }

    if (startTime >= endTime) {
      showToast("Start time should be earlier than end time.", "error");
      return;
    }

    // Proceed with scheduling logic (API call or other actions)
    // You can format the data and make an API call to schedule the quiz here

    // console.log("Scheduled Quiz with the following data:");
    // console.table({
    //   instructions,
    //   selectedDate,
    //   startTime,
    //   endTime,
    // });

    setOpenModal(false);
    showToast("Quiz scheduled successfully.", "success");

    const updatedQuestions = questions.map((q) => ({ ...q, isSaved: true }));
    setQuestions(updatedQuestions);

    const allQuestionsSaved = questions.every((q) => q.isSaved);

    if (!allQuestionsSaved) {
      showToast(
        "save all the questions, To publish the quiz press the Publish again ",
        "error"
      );
      return;
    }

    // Format questions for logging
    const totalWeightage = questions.reduce(
      (sum, q) => sum + (q.weightage || 0),
      0
    );
    const formattedQuestions = {
      // sub_topic_id: subTopicData?.subTopic[0]?.sub_topic_id || "",
      // sub_topic_id: subTopicData?.sub_topic_id || "",
      topic_id: topicId || "",
      quiz_title: subTopicTitle || "",
      quiz_weightage: totalWeightage,
      time: subTopicData?.time || 0,
      question: questions.map((q) => ({
        question: q.question,
        question_type:
          q.questionType === 10
            ? "MULTIPLE_CHOICE"
            : q.questionType === 20
              ? "BOOLEAN"
              : "SINGLE_CHOICE",
        question_weightage: q.weightage || 0,
        hint: q.solution,
        answer: q.options.map((opt) => ({
          answer: opt.answer,
          is_correct: opt.is_correct,
          order: opt.order,
        })),
        randomized_order: true,
      })),
      // immediate_result: immediateResult,
      // back_step: backStep,
      immediate_result: resultOption === "immediate",
      back_step: resultOption === "back",
    };

    try {
      const response = await createQuizApi(formattedQuestions);
      if (response?.data?.createQuiz) {
        navigate(`/dashboard/edit/course/${courseId}`, {
          state: {
            showTopics: true,
            activeTab: 1,
            selectedComponent: "topics",
          },
        });
      }
      // console.log("Published Questions:", response);
      console.table(formattedQuestions);

      showToast("Questions published successfully", "success");
    } catch (error) {
      showToast("Error publishing the quiz", "error");
    }
  };

  const handleCancelSchedule = () => {
    setOpenModal(false);
  };

  const handleQuestionDelCloseDialog = () => {
    setOpenQuestionDelDialog(false);
  };

  return (
    <Box sx={{ backgroundColor: "#fff" }} height="100vh">
      <HeaderInfo onPublish={handlePublish} quizTitle={quizTitle} />
      <Box className={styles.maincontainer} style={{ maxWidth: "100vw" }}>
        <div className={styles.contentContainer}>
          <Box
            display="flex"
            flexDirection="column"
            // justifyContent="space-around"
            style={{ width: "70%" }}
          >
            <Box>{renderQuiz()}</Box>
            <Box
              display="flex"
              flexDirection="row"
              marginTop="20px"
              justifyContent="space-between"
              // sx={{ backgroundColor: "lightgray" }}
            >
              <Box display="flex" alignItems="center" gap={1}>
                <Box>
                  {/* <h4>Difficulty Level</h4> */}
                  <Typography fontSize="18px" fontWeight="600">
                    Difficulty Level:
                  </Typography>
                </Box>
                <Box
                  display="flex"
                  gap="10px"
                  // className={styles.difficultyLabels}
                >
                  {/* <Button
                  variant="outlined"
                  className={`${styles.levelLabel} ${
                    questions[currentQuestionIndex].difficultyLevel === "easy"
                      ? styles.active
                      : ""
                  }`}
                  onClick={() => handleDifficultyChange("easy")}
                >
                  Easy

                </Button> */}

                  <Button
                    variant="outlined"
                    className={`${styles.levelLabel} ${
                      questions[currentQuestionIndex]?.difficultyLevel ===
                      "easy"
                        ? styles.active
                        : ""
                    }`}
                    onClick={() => handleDifficultyChange("easy")}
                  >
                    Easy
                  </Button>
                  <Button
                    variant="outlined"
                    className={`${styles.levelLabel} ${
                      questions[currentQuestionIndex]?.difficultyLevel ===
                      "medium"
                        ? styles.active
                        : ""
                    }`}
                    onClick={() => handleDifficultyChange("medium")}
                  >
                    Medium
                  </Button>
                  <Button
                    variant="outlined"
                    className={`${styles.levelLabel} ${
                      questions[currentQuestionIndex]?.difficultyLevel ===
                      "hard"
                        ? styles.active
                        : ""
                    }`}
                    onClick={() => handleDifficultyChange("hard")}
                  >
                    Difficult
                  </Button>
                  {/* <Button
                  variant="outlined"
                  className={`${styles.levelLabel} ${
                    questions[currentQuestionIndex]?.difficultyLevel === "easy"
                      ? styles.active
                      : ""
                  }`}
                  onClick={() => handleDifficultyChange("easy")}
                  disabled={!questions[currentQuestionIndex]} // Disable if undefined
                >
                  Easy
                </Button>

                <Button
                  variant="outlined"
                  className={`${styles.levelLabel} ${
                    questions[currentQuestionIndex].difficultyLevel === "medium"
                      ? styles.active
                      : ""
                  }`}
                  onClick={() => handleDifficultyChange("medium")}
                >
                  Medium
                </Button>
                <Button
                  variant="outlined"
                  className={`${styles.levelLabel} ${
                    questions[currentQuestionIndex].difficultyLevel === "hard"
                      ? styles.active
                      : ""
                  }`}
                  onClick={() => handleDifficultyChange("hard")}
                >
                  Difficult
                </Button> */}
                </Box>
              </Box>
              {/* <br /> */}
              <Box
                display="flex"
                gap="10px"
                marginRight="10px"
                justifyContent="flex-end"
                // className={styles.bottomButtons}
              >
                <Button
                  className={styles.saveButton}
                  variant="contained"
                  color="primary"
                  // onClick={() => {
                  //   handleSaveAndNextQuestion(questions[currentQuestionIndex]);
                  //   handleSaveQuestion;
                  // }}
                  onClick={() => {
                    handleSaveQuestion(questions[currentQuestionIndex]);
                    // handleSaveAndNextQuestion(questions[currentQuestionIndex]);
                  }}
                >
                  <Typography textTransform="none">Save</Typography>
                </Button>
                <Button
                  className={styles.cancelButton}
                  variant="contained"
                  color="error"
                  onClick={handleCancelQuestion}
                >
                  <Typography textTransform="none">Delete</Typography>
                </Button>
              </Box>
            </Box>
          </Box>
          <Box
            className={styles.second}
            display={"flex"}
            flexDirection={"column"}
            justifyContent={"space-between"}
          >
            <Box>
              {/* <div className={styles.difficultyButtons}>
                {storedQuizInfo?.question
                  ? storedQuizInfo?.question?.map((_, index) => (
                      <button
                        key={index}
                        className={`${styles.difficultyBtn} ${currentQuestionIndex === index ? styles.active : ""}`}
                        onClick={() => handleSelectQuestion(index)}
                      >
                        {index + 1}
                      </button>
                    ))
                  : questions.map((_, index) => (
                      <button
                        key={index}
                        className={`${styles.difficultyBtn} ${currentQuestionIndex === index ? styles.active : ""}`}
                        onClick={() => handleSelectQuestion(index)}
                      >
                        {index + 1}
                      </button>
                    ))}
              </div> */}
              <div className={styles.difficultyButtons}>
                {questions.map((_, index) => (
                  <button
                    key={index}
                    className={`${styles.difficultyBtn} ${
                      currentQuestionIndex === index ? styles.active : ""
                    }`}
                    onClick={() => handleSelectQuestion(index)}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              <Box>
                {/* <Button
                  variant="contained"
                  className={styles.actionButton}
                  disabled={
                    !questions[currentQuestionIndex]?.isSaved
                    // ||!questions[currentQuestionIndex]?.difficultyLevel
                  }
                  onClick={handleAddQuestion}
                >
                  <span>+</span> New Question
                </Button> */}
                <Button
                  variant="contained"
                  className={styles.actionButton}
                  onClick={handleAddQuestion}
                  disabled={
                    questions.length > 0 &&
                    !questions[currentQuestionIndex]?.isSaved
                  }
                >
                  <span>+</span> New Question
                </Button>
                {/* <Button
                  variant="contained"
                  className={styles.actionButton}
                  disabled={!questions[currentQuestionIndex].isSaved}
                  onClick={handleAddQuestion}
                >
                  <span>+</span> New Question
                </Button> */}
              </Box>

              <div className={styles.selectContainer}>
                <h4>Question Type</h4>
                <FormControl fullWidth size="small">
                  <Select
                    value={quizType}
                    onChange={handleQuizTypeChange}
                    className={styles.selectField}
                    displayEmpty
                    size="small"
                    disabled={questions[currentQuestionIndex]?.isSaved}
                  >
                    <MenuItem value="" disabled>
                      Choose one
                    </MenuItem>
                    <MenuItem value={10}>Multiple Choice</MenuItem>
                    <MenuItem value={20}>True or False</MenuItem>
                    <MenuItem value={30}>Descriptive</MenuItem>
                  </Select>
                </FormControl>
              </div>
              {/* <Box>
                <FormGroup>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-evenly" }}
                    gap={2}
                  >
                    <Box>
                      <FormControlLabel
                        control={
                          <Checkbox
                            size="small"
                            checked={
                              storedQuizInfo?.immediate_result ||
                              immediateResult
                            }
                            onChange={(e) =>
                              setImmediateResult(e.target.checked)
                            }
                          />
                        }
                        label="Immediate Result"
                      />
                    </Box>
                    <Box>
                      <FormControlLabel
                        control={
                          <Checkbox
                            size="small"
                            checked={storedQuizInfo?.back_step || backStep}
                            onChange={(e) => setBackStep(e.target.checked)}
                          />
                        }
                        label="Back Step"
                      />
                    </Box>
                  </Box>
                </FormGroup>
              </Box> */}
              <Box>
                <FormGroup>
                  <FormControl component="fieldset">
                    <RadioGroup
                      row
                      aria-label="result-options"
                      name="result-options"
                      value={resultOption}
                      onChange={(e) => setResultOption(e.target.value)}
                    >
                      <FormControlLabel
                        value="immediate"
                        control={<Radio size="small" />}
                        label="Immediate Result"
                      />
                      <FormControlLabel
                        value="back"
                        control={<Radio size="small" />}
                        label="Back Step"
                      />
                    </RadioGroup>
                  </FormControl>
                </FormGroup>
              </Box>
              {/* <div className={styles.selectContainer}>
              <h4>Sub-Topic</h4>
              <Typography variant="body1">{subTopicTitle || ""}</Typography>
            </div> */}

              {/* <div className={styles.buttonGroup}>
              <Button variant="contained" className={styles.actionButton}>
                                <span>+</span> New Question
                            </Button>
              <button className={styles.actionButton}>Change the Order</button>
            </div> */}
            </Box>
            {/* <PublishButton onPublish={handlePublish} /> */}
            <Box>
              {quizId ? (
                <Button
                  variant="contained"
                  sx={{ width: "100%", borderRadius: "5px" }}
                  onClick={handleUpdate}
                >
                  <Typography
                    fontSize="20px"
                    fontWeight="500"
                    textTransform="none"
                  >
                    Update
                  </Typography>
                </Button>
              ) : (
                <Button
                  variant="contained"
                  sx={{ width: "100%", borderRadius: "5px" }}
                  onClick={handlePublish}
                >
                  <Typography
                    fontSize="20px"
                    fontWeight="500"
                    textTransform="none"
                  >
                    Publish
                  </Typography>
                </Button>
              )}
            </Box>
            {/* <Box>
              <Button
                variant="contained"
                sx={{ width: "100%", borderRadius: "5px" }}
                onClick={handlePublish}
              >
                <Typography
                  fontSize="20px"
                  fontWeight="500"
                  textTransform="none"
                >
                  Publish
                </Typography>
              </Button>
            </Box> */}
          </Box>
        </div>
      </Box>
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{
          width: "100%",
          "& .MuiSnackbar-root": {
            left: "50%",
            transform: "translateX(-50%)",
          },
        }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          autohideduration={6000}
          variant="filled"
          sx={{
            width: "100%",
            minWidth: "300px",
            display: "flex",
            alignItems: "center",
            "& .MuiAlert-message": {
              flex: 1,
              textAlign: "center",
            },
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
      <Dialog
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="schedule-quiz-title"
        aria-describedby="schedule-quiz-description"
        maxWidth="sm"
        fullWidth
      >
        <Box paddingX="10px" paddingY="15px">
          <DialogTitle id="schedule-quiz-title" fontWeight="600">
            Schedule Quiz
          </DialogTitle>
          <DialogContent>
            <div>
              <Typography variant="body1">Instructions:</Typography>
              <TextField
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                multiline
                rows={4}
                fullWidth
                variant="outlined"
                placeholder="Enter instructions for the quiz"
              />
            </div>
            <div style={{ marginTop: "20px" }}>
              <Typography variant="body1">Date:</Typography>
              <TextField
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  input: {
                    min: new Date().toISOString().split("T")[0],
                  },
                  inputLabel: {
                    shrink: true,
                  },
                }}
              />
            </div>
            <div
              style={{
                marginTop: "20px",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <div style={{ width: "48%" }}>
                <Typography variant="body1">Starting Time:</Typography>
                <TextField
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  fullWidth
                  variant="outlined"
                />
              </div>
              <div style={{ width: "48%" }}>
                <Typography variant="body1">Ending Time:</Typography>
                <TextField
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  fullWidth
                  variant="outlined"
                />
              </div>
            </div>
          </DialogContent>
          <DialogActions>
            <Box width="100%" gap={5} display="flex" justifyContent="center">
              <Box>
                <Button
                  variant="contained"
                  color="warning"
                  onClick={handleScheduleQuiz}
                  sx={{ borderRadius: "6px" }}
                >
                  <Typography fontSize="19px" textTransform="none">
                    Schedule
                  </Typography>
                </Button>
              </Box>
              <Box>
                <Button
                  variant="contained"
                  color="error"
                  onClick={handleCancelSchedule}
                  sx={{ borderRadius: "6px" }}
                >
                  <Typography fontSize="19px" textTransform="none">
                    Cancel
                  </Typography>
                </Button>
              </Box>
            </Box>
          </DialogActions>
        </Box>
      </Dialog>
      <Dialog
        open={openQuestionDelDialog}
        onClose={handleQuestionDelCloseDialog}
        aria-labelledby="schedule-quiz-title"
        aria-describedby="schedule-quiz-description"
        maxWidth="xs"
        fullWidth
      >
        <Box paddingX="10px" paddingY="15px">
          <DialogTitle id="schedule-quiz-title" fontWeight="600">
            Delete question
          </DialogTitle>
          <DialogContent>
            <Typography>Click yes to delete the question</Typography>
          </DialogContent>
          {/* <DialogContent>
            <div>
              <Typography variant="body1">Instructions:</Typography>
              <TextField
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                multiline
                rows={4}
                fullWidth
                variant="outlined"
                placeholder="Enter instructions for the quiz"
              />
            </div>
            <div style={{ marginTop: "20px" }}>
              <Typography variant="body1">Date:</Typography>
              <TextField
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                fullWidth
                variant="outlined"
                slotProps={{
                  input: {
                    min: new Date().toISOString().split("T")[0],
                  },
                  inputLabel: {
                    shrink: true,
                  },
                }}
              />
            </div>
            <div
              style={{
                marginTop: "20px",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <div style={{ width: "48%" }}>
                <Typography variant="body1">Starting Time:</Typography>
                <TextField
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  fullWidth
                  variant="outlined"
                />
              </div>
              <div style={{ width: "48%" }}>
                <Typography variant="body1">Ending Time:</Typography>
                <TextField
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  fullWidth
                  variant="outlined"
                />
              </div>
            </div>
          </DialogContent> */}
          <DialogActions>
            <Box width="100%" gap={2} display="flex" justifyContent="flex-end">
              <Box>
                <Button
                  variant="contained"
                  color="warning"
                  onClick={handleDeleteQuestion}
                  sx={{ borderRadius: "6px" }}
                >
                  <Typography fontSize="19px" textTransform="none">
                    Yes
                  </Typography>
                </Button>
              </Box>
              <Box>
                <Button
                  variant="contained"
                  color="error"
                  onClick={handleQuestionDelCloseDialog}
                  sx={{ borderRadius: "6px" }}
                >
                  <Typography fontSize="19px" textTransform="none">
                    Cancel
                  </Typography>
                </Button>
              </Box>
            </Box>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default QuizContainer;
