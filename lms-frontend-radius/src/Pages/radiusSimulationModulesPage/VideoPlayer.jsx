




import React, { useState, useRef } from 'react';

const VideoPlayer = () => {
  const [videoSrc, setVideoSrc] = useState(null);
  const [videoName, setVideoName] = useState('');
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const videoURL = URL.createObjectURL(file);
      setVideoSrc(videoURL);
      setVideoName(file.name);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('video/')) {
      const videoURL = URL.createObjectURL(file);
      setVideoSrc(videoURL);
      setVideoName(file.name);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div style={{
      maxWidth: '800px',
      margin: '0 auto',
      padding: '20px',
      backgroundColor: '#f5f5f5',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{
        textAlign: 'center',
        color: '#333'
      }}>Video Upload & Player</h1>
      
      <div 
        style={{
          marginBottom: '20px',
          padding: '40px',
          border: '2px dashed #ccc',
          borderRadius: '5px',
          textAlign: 'center',
          backgroundColor: '#f9f9f9',
          cursor: 'pointer',
          transition: 'border-color 0.3s'
        }}
        onClick={triggerFileInput}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="video/*"
          style={{ display: 'none' }}
        />
        {videoSrc ? (
          <p>Video loaded: {videoName}</p>
        ) : (
          <>
            <p>Click to upload or drag & drop a video file</p>
            <p style={{
              fontSize: '0.8em',
              color: '#666'
            }}>(Supported formats: MP4, WebM, Ogg, etc.)</p>
          </>
        )}
      </div>

      {videoSrc && (
        <div style={{
          marginTop: '20px'
        }}>
          <video
            ref={videoRef}
            controls
            src={videoSrc}
            style={{
              width: '100%',
              maxHeight: '500px',
              backgroundColor: '#000'
            }}
          />
       
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;