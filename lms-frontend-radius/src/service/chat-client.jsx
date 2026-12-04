import React from "react";
import io from "socket.io-client";
import { useState, useEffect } from "react";

const socket = io("http://localhost:3000/graphql"); // Assuming the NestJS server runs on localhost:3000

function ChatRoom({ roomId, user }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    // Join the chat room
    socket.emit("joinRoom", roomId);

    // Confirm connection
    socket.on("connect", () => {
    });

    // Handle chat history event
    socket.on("chatHistory", (history) => {
      setMessages(history);
    });

    // Handle new messages
    socket.on("message", (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    // Clean up on component unmount
    return () => {
      socket.off("connect");
      socket.off("chatHistory");
      socket.off("message");
    };
  }, [roomId]);

  const sendMessage = () => {
    socket.emit("sendMessage", {
      roomId,
      sender: user,
      receiver: "otherUser", // Placeholder for testing
      text: newMessage,
    });
    setNewMessage("");
  };

  return (
    <div>
      <div>
        {messages.map((msg, idx) => (
          <div key={idx}>
            <strong>{msg.sender}: </strong> {msg.text}
          </div>
        ))}
      </div>
      <input
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        placeholder="Type a message..."
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default ChatRoom;
