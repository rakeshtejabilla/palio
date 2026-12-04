import React from "react";
// import CloudUploadIcon from "@mui/icons-material/CloudUpload";
// import styles from "./PublishButton.module.css";

const PublishButton = ({ onPublish }) => {
  return (
    <div style={{ display: "flex" }}>
      <button
        onClick={onPublish}
        style={{
          padding: "8px 24px",
          border: "none",
          borderRadius: "30px",
          backgroundColor: "#4a90e2",
          color: "#ffffff",
          cursor: "pointer",
          fontSize: "20px",
          fontWeight: "500",
          fontFamily: "poppins",
          width: "100%",
          height: "50px",
        }}
      >
        Publish
      </button>
    </div>
  );
};

export default PublishButton;
