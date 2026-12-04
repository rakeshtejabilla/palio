import { Box, Container, Typography } from "@mui/material";
import React, { useState } from "react";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import styles from "./Quiz.module.css";

const Quiz_TrueOrFalse = ({ questions, setQuestions, currentQuestionIndex, setCurrentQuestionIndex, onSave, storeOriginalData }) => {
  const [topic, setTopic] = useState("");
  const [subTopic, setSubTopic] = useState("");

  const handleTopic = (event) => {
    setTopic(event.target.value);
  };

  const handleSubTopic = (event) => {
    setSubTopic(event.target.value);
  };

  const handleQuestionChange = (value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].question = value;
    setQuestions(updatedQuestions);
  };

  const handleCheckboxChange = (index) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].selectedOption = index;
    setQuestions(updatedQuestions);
  };

  const handleSolutionChange = (value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].solution = value;
    setQuestions(updatedQuestions);
  };

  const handleReset = () => {
    const currentQuestion = questions[currentQuestionIndex];
    
    // If this is a saved question, store its original data before resetting
    if (currentQuestion.isSaved) {
      storeOriginalData(currentQuestionIndex, { ...currentQuestion });
    }

    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex] = {
      ...currentQuestion,
      question: "",
      options: ["True", "False"],
      solution: "",
      selectedOption: null,
      topic: "",
      subTopic: "",
      wasReset: true
    };
    setQuestions(updatedQuestions);
  };

  const handleCancel = () => {
    if (questions.length > 1) {
      // Remove the current question
      const updatedQuestions = questions.filter(
        (_, index) => index !== currentQuestionIndex
      );
      setQuestions(updatedQuestions);

      // Move to the previous question
      setCurrentQuestionIndex((prevIndex) =>
        prevIndex === 0 ? 0 : prevIndex - 1
      );
      
      alert("The question has been deleted.");
    } else {
      alert("Cannot delete the last question.");
    }
  };

  const handleSave = () => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion.question.trim()) {
      alert("Please enter a question");
      return;
    }
    if (currentQuestion.selectedOption === null) {
      alert("Please select True or False");
      return;
    }

    const questionData = {
      ...currentQuestion,
      options: ["True", "False"],
      topic,
      subTopic,
      questionType: 20,
    };

    onSave(questionData);
    alert("Question saved successfully");
  };

  return (
    <div>
      <Box className={styles.first}>
        <Typography
          fontFamily="poppins"
          fontWeight="500"
          fontSize="16px"
          style={{ textAlign: "left" }}
        >
          Question {currentQuestionIndex + 1}
        </Typography>
        <br />
        <textarea
          className={styles.question}
          placeholder="Start typing here..."
          value={questions[currentQuestionIndex].question}
          onChange={(e) => handleQuestionChange(e.target.value)}
        />
        <br />
        <div className={styles.optionscontainer}>
          <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
            <input
              type="radio"
              name="correctAnswer"
              style={{
                width: "25px",
                height: "25px",
              }}
              checked={questions[currentQuestionIndex].selectedOption === 0}
              onChange={() => handleCheckboxChange(0)}
            />
            <label style={{ fontSize: "18px" }}>True</label>
          </div>
          <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
            <input
              type="radio"
              name="correctAnswer"
              style={{
                width: "25px",
                height: "25px",
              }}
              checked={questions[currentQuestionIndex].selectedOption === 1}
              onChange={() => handleCheckboxChange(1)}
            />
            <label style={{ fontSize: "18px" }}>False</label>
          </div>
        </div>
        <br />
        <Typography
          style={{
            display: "flex",
            fontSize: "20px",
            fontFamily: "poppins",
            fontWeight: "bold",
          }}
        >
          Solution/Hint
        </Typography>
        <textarea
          className={styles.question}
          value={questions[currentQuestionIndex].solution}
          onChange={(e) => handleSolutionChange(e.target.value)}
        />
        <br />
        <div className={styles.Topic}>
          <Box style={{ width: "200px" }}>
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Topic</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={topic}
                label="Topic"
                onChange={handleTopic}
              >
                <MenuItem value={10}>Ten</MenuItem>
                <MenuItem value={20}>Twenty</MenuItem>
                <MenuItem value={30}>Thirty</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box style={{ width: "200px" }}>
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">SubTopic</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={subTopic}
                label="SubTopic"
                onChange={handleSubTopic}
              >
                <MenuItem value={10}>Ten</MenuItem>
                <MenuItem value={20}>Twenty</MenuItem>
                <MenuItem value={30}>Thirty</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </div>
        <div className={styles.Difficulty}>
          <input
            className={styles.Buttons}
            style={{ backgroundColor: "green" }}
            type="button"
            id="save"
            name="save"
            value="Save"
            onClick={handleSave}
          />
          <input
            className={styles.Buttons}
            style={{ backgroundColor: "#4a90e2" }}
            type="button"
            id="Reset"
            name="Reset"
            value="Reset"
            onClick={handleReset}
          />
          <input
            className={styles.Buttons}
            style={{ backgroundColor: "red" }}
            type="button"
            id="cancel"
            name="cancel"
            value="cancel"
            onClick={handleCancel}
          />
        </div>
      </Box>
    </div>
  );
};

export default Quiz_TrueOrFalse;
