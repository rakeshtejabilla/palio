import React from "react";
import EditIcon from "@mui/icons-material/Edit";
import styles from "./TrueOrFalse.module.css";
import { TextField } from "@mui/material";

const TrueOrFalseComponent = ({
  question,
  options,
  onQuestionChange,
  onSelectOption,
  solution,
  onSolutionChange,
  weightage,
  onWeightageChange,
}) => {

   const trueFalseOptions = options || [
    { answer: "True", is_correct: false, order: 1 },
    { answer: "False", is_correct: false, order: 2 }
  ];

  return (
    <div className={styles.questionContainer}>
      {/* Question Header */}
      <div className={styles.questionHeader}>
        {/* <div className={styles.questionNumber}>
          <span className={styles.questionIcon}>?</span>
          <span>Question</span>
          <span className={styles.required}>*</span>
        </div> */}
        {/* <EditIcon className={styles.editIcon} /> */}
      </div>

      {/* Question Input */}
      <TextField
        label="Question"
        multiline
        required
        rows={3}
        sx={{
          width: "100%",
          backgroundColor: "#f8f8f8",
          marginBottom: "15px",
        }}
        // className={styles.questionInput}
        placeholder="Enter your true/false question"
        value={question || ""}
        // onChange={(e) => onQuestionChange(e.target.value)}
        onChange={(event) => {
          const value = event.target.value.replace(/^\s+/, "");
          onQuestionChange(value);
        }}
      />

      {/* True/False Options */}
      <div className={styles.optionsContainer}>
        {trueFalseOptions.map((option, index) => (
          <div key={index} className={styles.optionRow}>
            <input
              type="radio"
              name="correctAnswer"
              checked={option.is_correct}
              onChange={() => onSelectOption(index)}
              className={styles.radioInput}
            />
            <div className={styles.optionLabel}>{option.answer}</div>
          </div>
        ))}
      </div>

      {/* Solution Section */}
      <div className={styles.solutionSection}>
        {/* <h4>Add Solutions/Hint:</h4> */}
        <TextField
          multiline
          rows={2}
          sx={{ width: "100%", backgroundColor: "#f8f8f8" }}
          label="Add hint"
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
  );
};

export default TrueOrFalseComponent;
