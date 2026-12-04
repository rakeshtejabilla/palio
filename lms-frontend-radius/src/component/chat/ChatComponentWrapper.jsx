import React, { useState } from "react";
import Menu from "@mui/material/Menu";
import ChatDataContainer from "./ChatDataContainer";
import { chatService } from "../../service/services/chatService";
import "./chat.css";

const ChatComponentWrapper = () => {
  const [anchorEl, setAnchorEl] = useState("");
  const [conversationHistory, setConversationHistory] = useState([]);
  const open = Boolean(anchorEl);
  const handleClick = async (event) => {
    setAnchorEl(event.currentTarget);
    try {
      const { data } = await chatService.chatHistoryAPI();
      if (data.conversation) {
        setConversationHistory(data.conversation);
      }
    } catch (e) {
      throw (e)
      .log(e);
    }
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const updateConversation = (conversationObject) => {
    setConversationHistory(prevArray => [...prevArray, conversationObject]);
  }

  return (
    <>
      <button
        id="basic-button"
        className="floating-button"
        onClick={handleClick}
      >
        {open ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 15 15"
          >
            <path
              fill="currentColor"
              fillRule="evenodd"
              d="M11.782 4.032a.575.575 0 1 0-.813-.814L7.5 6.687L4.032 3.218a.575.575 0 0 0-.814.814L6.687 7.5l-3.469 3.468a.575.575 0 0 0 .814.814L7.5 8.313l3.469 3.469a.575.575 0 0 0 .813-.814L8.313 7.5z"
              clipRule="evenodd"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
          >
            <path
              fill="currentColor"
              d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2M6 9h12v2H6m8 3H6v-2h8m4-4H6V6h12"
            />
          </svg>
        )}
      </button>
      <Menu
        id="basic-menu"
        anchorEl={anchorEl}
        transformOrigin={{ horizontal: "right", vertical: "bottom" }}
        anchorOrigin={{ horizontal: "left", vertical: "bottom" }}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          "aria-labelledby": "basic-button",
        }}
        sx={{
          "& .MuiPaper-root": {
            minWidth:"550px",
            maxWidth: "550px",
            borderRadius: "15px",
            border: "1px solid #4a90e2"
          },
        }}
        disableScrollLock={true}
      >
        <ChatDataContainer conversationHistory={conversationHistory} updateConversation={updateConversation} />
      </Menu>
    </>
  );
};

export default ChatComponentWrapper;
