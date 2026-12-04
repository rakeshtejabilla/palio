import React from "react";
import EditIcon from "@mui/icons-material/Edit";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteIcon from "@mui/icons-material/Delete";
import styles from "./MultipleChoiceQuestion.module.css";
import {
  Box,
  FormGroup,
  FormControlLabel,
  Checkbox,
  TextField,
} from "@mui/material";
import { useState, useEffect } from "react";

const MultipleChoiceQuestionComponent = ({
  storedQuizInfo,
  question,
  options,
  onQuestionChange,
  onOptionChange,
  onDeleteOption,
  onAddOption,
  selectedOption,
  onSelectOption,
  solution,
  onSolutionChange,
  weightage,
  onWeightageChange,
}) => {
  // const [immediateResult, setImmediateResult] = useState(false);
  // const [backStep, setBackStep] = useState(false);

  // const handleImmediateResultChange = (event) => {
  //   setImmediateResult(event.target.checked);
  //   onImmediateResultChange(event.target.checked);
  // };

  // const handleBackStepChange = (event) => {
  //   setBackStep(event.target.checked);
  //   onBackStepChange(event.target.checked);
  // };
  // console.log(storedQuizInfo?.question, "multi");

  return (
    <div className={styles.questionContainer}>
      {/* Question Header */}
      {/* <div className={styles.questionHeader}>
        <div className={styles.questionNumber}>
          <span className={styles.questionIcon}>?</span>
          <span>Question </span>
          <span className={styles.required}>*</span>
        </div>
        <EditIcon className={styles.editIcon} />
      </div> */}

      {/* Question Input */}
      <TextField
        multiline
        label="Question"
        // title="Question"
        rows={3}
        required
        sx={{
          width: "100%",
          // minHeight:"80px",
          marginBottom: "15px",
          backgroundColor: "#f8f8f8",
        }}
        // className={styles.questionInput}
        placeholder="Type your question"
        value={question || ""}
        // onChange={(e) => onQuestionChange(e.target.value)}
        onChange={(event) => {
          const value = event.target.value.replace(/^\s+/, "");
          onQuestionChange(value);
        }}
      />

      {/* Options */}
      <div className={styles.optionsContainer}>
        {options.map((option, index) => (
          <div key={index} className={styles.optionRow}>
            <input
              type="radio"
              name="correctAnswer"
              checked={option.is_correct}
              onChange={() => onSelectOption(index)}
              className={styles.radioInput}
            />
            <input
              type="text"
              value={option.answer}
              // onChange={(e) => onOptionChange(index, e.target.value)}
              onChange={(event) => {
                const value = event.target.value.replace(/^\s+/, "");
                onOptionChange(index, value);
              }}
              className={styles.optionInput}
              placeholder={`Option ${index + 1}`}
            />
            <div className={styles.optionActions}>
              {/* <MoreVertIcon className={styles.moreIcon} /> */}
              <DeleteIcon
                className={styles.deleteIcon}
                onClick={() => onDeleteOption(index)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Add Option Button */}
      <button className={styles.addOptionButton} onClick={onAddOption}>
        + Add Options
      </button>

      {/* Solution Section */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignContent: "end",
        }}
      >
        <div
        // className={styles.solutionSection}
        >
          {/* <h4>Add Solutions/Hint:</h4> */}
          <TextField
            // title="Hint"
            label="Add hint"
            multiline
            rows={2}
            sx={{
              width: "100%",
              backgroundColor: "#f8f8f8",
            }}
            // className={styles.solutionInput}
            value={solution || ""}
            // onChange={(e) => onSolutionChange(e.target.value)}
            onChange={(event) => {
              const value = event.target.value.replace(/^\s+/, "");
              onSolutionChange(value);
            }}
            placeholder="Add solution or hint here..."
          />
        </div>

        {/* Question Settings */}
        {/* <div className={styles.questionSettings}>
          <div className={styles.settingRow}>
            <span>Randomized Order</span>
            <select className={styles.settingSelect}>
              <option>Keep Choices in Correct Order</option>
            </select>
          </div>
          <div className={styles.settingRow}>
            <span>Estimated Time</span>
            <div className={styles.timeInput}>
              <input type="number" defaultValue={2} min={1} />
              <span>Mins</span>
            </div>
          </div>
          <div className={styles.settingRow}>
            <span>Mark as Point</span>
            <div className={styles.pointInput}>
              <input
                type="number"
                value={weightage}
                onChange={(e) => onWeightageChange(e.target.value)}
                min={1}
              />
              <span>Point</span>
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default MultipleChoiceQuestionComponent;
