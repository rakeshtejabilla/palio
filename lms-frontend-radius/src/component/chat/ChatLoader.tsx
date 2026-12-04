import { CircularProgress } from '@mui/material'
import React from 'react'
import "./chat.css";

const ChatLoader = () => {
  return (
    <div className='streaming-chat-card'>
      <CircularProgress disableShrink size={25}/>
    </div>
  )
}

export default ChatLoader