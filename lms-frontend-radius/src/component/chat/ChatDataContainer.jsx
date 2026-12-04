import React, { useEffect, useState } from "react";
import SenderComponent from "./SenderComponent";
import ReceiverComponent from "./ReceiverComponent";
import ChatInputContainer from "./ChatInputContainer";
import ChatLoader from "./ChatLoader";
import { Box } from "@mui/material";
import { chatService } from "../../service/services/chatService";

const ChatDataContainer = ({ conversationHistory, updateConversation }) => {
  const [loader, setLoader] = useState(false);
  const scrollToBottom = () => {
    const chatContainer = document.getElementById("chat-container");
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  };

  const submitSearch = async (searchText) => {
    try {
      updateConversation({ content: searchText, role: "user" });
      setLoader(true);
      const { data } = await chatService.chatServiceAPI({ input: searchText });
      if (data.conversation) {
        updateConversation(data.conversation[data.conversation.length - 1]);
      }
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversationHistory]);

  return (
    <div className="chat-input-wrapper">
      <div className="chat-data-container" id="chat-container">
        {conversationHistory?.length ? (
          conversationHistory.map((item, index) => {
            return (
              <React.Fragment key={item.content}>
                {item.role === "user" && (
                  <SenderComponent key={`${index}-q`} question={item.content} />
                )}
                {item.role === "assistant" && (
                  <ReceiverComponent key={`${index}-a`} answer={item.content} />
                )}
              </React.Fragment>
            );
          })
        ) : (
          <Box sx={{ height: "350px", placeSelf: "center" }}>
            How may i assist you today ?
          </Box>
        )}
        {loader ? <ChatLoader /> : ""}
      </div>
      <ChatInputContainer submitSearch={submitSearch} />
    </div>
  );
};

export default ChatDataContainer;
