import { Box, Container, Typography } from "@mui/material";
import React, { useState } from "react";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import styles from "./Quiz.module.css";
import ToolbarQuiz from "./ToolbarQuiz";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import Quiz_TrueOrFalse from "./Quiz_TrueOrFalse";
import Quiz_Descriptive from "./Quiz_Descriptive";

const Quiz_MultipleChoice = ({ questions, setQuestions, currentQuestionIndex, setCurrentQuestionIndex, onSave, storeOriginalData, ...props }) => {
  const [topic, setTopic] = React.useState("");
  const [subTopic, setSubTopic] = React.useState("");

  const handleSubTopic = (e) => {
    setSubTopic(e.target.value);
      
  };

  const handleTopic = (event) => {
    setTopic(event.target.value);
  };

  const handleAddOption = () => {
    const updatedQuestions = [...questions];
    const currentOptions = updatedQuestions[currentQuestionIndex].options;
    if (currentOptions.length < 6) {
      updatedQuestions[currentQuestionIndex].options = [...currentOptions, ""];
      setQuestions(updatedQuestions);
    } else {
      alert("You cannot add more than 6 options.");
    }
  };

  const handleQuestionChange = (value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].question = value;
    setQuestions(updatedQuestions);
  };

  const handleOptionChange = (index, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].options[index] = value;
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

  const handleDeleteOption = (index) => {
    const updatedQuestions = [...questions];
    updatedQuestions[currentQuestionIndex].options = updatedQuestions[
      currentQuestionIndex
    ].options.filter((_, i) => i !== index);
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
      options: ["", "", "", ""],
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

    // If it's a reset question, pass it directly to onSave
    if (currentQuestion.wasReset) {
      onSave(currentQuestion);
      return;
    }

    // Normal validation for new/unsaved questions
    if (!currentQuestion.question.trim()) {
      alert("Please enter a question");
      return;
    }
    if (currentQuestion.selectedOption === null) {
      alert("Please select a correct answer");
      return;
    }

    const questionData = {
      ...currentQuestion,
      topic,
      subTopic,
    };

    onSave(questionData);
  };

  return (
    <div>
      <Container className={styles.maincontainer} style={{maxWidth:"100vw"}}>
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
            {questions[currentQuestionIndex].options.map((option, index) => (
              <div
                style={{ display: "flex", gap: "15px", alignItems: "center" }}
                key={`option${index}`}
              >
                <textarea
                  className={styles.options}
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                />
                <input
                  type="radio"
                  name="correctAnswer"
                  style={{
                    width: "25px",
                    height: "25px",
                  }}
                  checked={
                    questions[currentQuestionIndex].selectedOption === index
                  }
                  onChange={() => handleCheckboxChange(index)}
                />
                <label
                  style={{
                    fontSize: "18px",
                  }}
                >
                  Correct Answer
                </label>
                <DeleteIcon
                  style={{
                    width: "32px",
                    height: "32px",
                    color: "#FF1515",
                    cursor: "pointer",
                  }}
                  onClick={() => handleDeleteOption(index)}
                />
              </div>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              height: "32px",
            }}
          >
            <input
              type="button"
              id="AddOption"
              name="AddOption"
              value="+ Add Option"
              onClick={handleAddOption}
              style={{
                cursor: "pointer",
                padding: "5px 10px",
                fontSize: "16px",
              }}
            />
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
            </Box>{" "}
            <Box style={{ width: "200px" }}>
              <FormControl fullWidth>
                <InputLabel id="demo-simple-select-label">
                  SubTopic
                </InputLabel>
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
            <div>
              <input
                className={styles.Buttons}
                style={{ backgroundColor: "green" }}
                type="button"
                id="save"
                name="save"
                value="Save"
                onClick={handleSave}
              />
            </div>

            <div>
              <input
                className={styles.Buttons}
                style={{ backgroundColor: "#4a90e2" }}
                type="button"
                id="Reset"
                name="Reset"
                value="Reset"
                onClick={handleReset}
              />
            </div>

            <div>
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
          </div>
        </Box>
        {/* <Box className={styles.second}>
          <AddCircleOutlineIcon
            style={{
              fontSize: "42px",
              cursor: "pointer",
              color: "#4CAF50",
            }}
            onClick={() => setCurrentQuestionIndex(questions.length)}
          />
          <br />
          <br />

          <Box sx={{ width: "400px" }}>
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">
                {" "}
                + New Question
              </InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={newQuestion}
                label="+ New Question"
                onChange={handleNewQuestion}
              >
                <MenuItem value={10}>Multiple Choice</MenuItem>
                <MenuItem value={20}>True / False</MenuItem>
                <MenuItem value={30}>Descriptive</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <br />
          <div>
            <input
              className={styles.SeduleButton}
              type="button"
              id="Schedule"
              name="Schedule"
              value="Schedule"
            />
          </div>
        </Box> */}
      </Container>
    </div>
  );
};

export default Quiz_MultipleChoice;
