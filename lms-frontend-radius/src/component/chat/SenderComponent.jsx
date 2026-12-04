import { IconButton, SvgIcon } from "@mui/material";
import React from "react";

const SenderComponent = ({ question }) => {
  return (
    <div className="sender-message-container">
      <div className="chat-card">
        <div className="chat-tag-question">Question</div>
        <p>{question}</p>
      </div>
    </div>
  );
};

export default SenderComponent;
