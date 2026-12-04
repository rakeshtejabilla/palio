import React from "react";
import EditIcon from "@mui/icons-material/Edit";
import styles from "./DescriptiveType.module.css";

const DescriptiveTypeComponent = ({
  question,
  options,
  onQuestionChange,
  onOptionChange,
  solution,
  onSolutionChange,
  weightage,
  onWeightageChange,
}) => {
  return (
    <div className={styles.questionContainer}>
      {/* Question Header */}
      <div className={styles.questionHeader}>
        <div className={styles.questionNumber}>
          <span className={styles.questionIcon}>?</span>
          <span>Question</span>
          <span className={styles.required}>*</span>
        </div>
        {/* <EditIcon className={styles.editIcon} /> */}
      </div>

      {/* Question Input */}
      <textarea
        className={styles.questionInput}
        placeholder="Enter your descriptive question"
        value={question || ""}
        // onChange={(e) => onQuestionChange(e.target.value)}
        onChange={(event) => {
          const value = event.target.value.replace(/^\s+/, "");
          onQuestionChange(value);
        }}
      />

      {/* Correct Answer Section */}
      <div className={styles.correctAnswerSection}>
        <h4>Correct Answer:</h4>
        <textarea
          className={styles.correctAnswerInput}
          value={options[0]?.answer || ""}
          // onChange={(e) => onOptionChange(0, e.target.value)}
          onChange={(event) => {
            const value = event.target.value.replace(/^\s+/, "");
            onOptionChange(0, value);
          }}
          placeholder="Enter the correct answer here..."
        />
      </div>

      {/* Solution Section */}
      <div className={styles.solutionSection}>
        <h4>Add Solutions/Hint:</h4>
        <textarea
          className={styles.solutionInput}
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

export default DescriptiveTypeComponent;
