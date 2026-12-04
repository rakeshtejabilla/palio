import React, { useState, useEffect, useRef } from "react";
import styled from "../coursesPage/CourseVideoPage.module.css";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { Box, IconButton } from "@mui/material";
import Forward10Icon from "@mui/icons-material/Forward10";
import Replay10Icon from "@mui/icons-material/Replay10";

const CourseVideoPage = ({ data, onVideoEnd }) => {
  const [video, setVideo] = useState(null);
  const [isVideoComplete, setIsVideoComplete] = useState(false);
  const [videoType, setVideoType] = useState(null);
  const [playerReady, setPlayerReady] = useState(false);
  const videoRef = useRef(null);
  const youtubePlayerRef = useRef(null);
  const [lastTapTime, setLastTapTime] = useState(0);
  const tapThreshold = 300;
  const videoContainerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const { sub_topic_file, sub_topic_url, sub_topic_file_type } = data;

  useEffect(() => {
    if (sub_topic_file) {
      const encodedUrl = encodeURI(sub_topic_file.replace(/ /g, "+"));
      setVideo(encodedUrl);
      setVideoType("file");
    } else if (sub_topic_url) {
      if (
        sub_topic_url.includes("youtube.com") ||
        sub_topic_url.includes("youtu.be")
      ) {
        const videoId = extractYouTubeVideoId(sub_topic_url);
        setVideo(videoId);
        setVideoType("youtube");
        loadYouTubeAPI(videoId);
      } else if (sub_topic_file_type?.includes("video")) {
        setVideo(sub_topic_url);
        setVideoType("url");
      } else {
        setVideo(null);
      }
    }
  }, [sub_topic_file, sub_topic_url, sub_topic_file_type]);



  const extractYouTubeVideoId = (url) => {
    const regex =
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/ ]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const loadYouTubeAPI = () => {
    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

      window.onYouTubeIframeAPIReady = () => {
        setPlayerReady(true);
      };
    } else {
      setPlayerReady(true);
    }
  };

  useEffect(() => {
    if (playerReady && videoType === "youtube") {
      createYouTubePlayer();
    }
  }, [playerReady, videoType]);

 
  const handleForward = () => {
    if (videoType === "file" || videoType === "url") {
      if (videoRef.current) {
        videoRef.current.currentTime += 10;
      }
    } else if (videoType === "youtube" && youtubePlayerRef.current) {
      const currentTime = youtubePlayerRef.current.getCurrentTime();
      youtubePlayerRef.current.seekTo(currentTime + 10, true);
    }
  };

  const handleBackward = () => {
    if (videoType === "file" || videoType === "url") {
      if (videoRef.current) {
        videoRef.current.currentTime = Math.max(
          0,
          videoRef.current.currentTime - 10
        );
      }
    } else if (videoType === "youtube" && youtubePlayerRef.current) {
      const currentTime = youtubePlayerRef.current.getCurrentTime();
      youtubePlayerRef.current.seekTo(Math.max(0, currentTime - 10), true);
    }
  };
  // useEffect(() => {
  //   const handleFullscreenChange = () => {
  //     setIsFullscreen(!!document.fullscreenElement);
  //   };

  //   document.addEventListener("fullscreenchange", handleFullscreenChange);
  //   return () => {
  //     document.removeEventListener("fullscreenchange", handleFullscreenChange);
  //   };
  // }, []);
  useEffect(() => {
    const handleFullscreenChange = () => {
      const fullscreenElement = document.fullscreenElement;
      setIsFullscreen(fullscreenElement === videoContainerRef.current);
    };
  
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);
  

  const createYouTubePlayer = () => {
    if (!window.YT || !video) return;
    youtubePlayerRef.current = new window.YT.Player("youtube-player", {
      videoId: video,
      playerVars: {
        modestbranding: 1,
        rel: 0,
        showinfo: 0,
        controls: 1,
        disablekb: 1,
        iv_load_policy: 3,
        fs: 1,
        playsinline: 1,
      },
      events: {
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.ENDED) {
            onVideoEnd(data.sub_topic_id);
          }
        },
      },
    });
  };

  const handleDoubleTap = (side) => {
    const now = Date.now();
    if (now - lastTapTime < tapThreshold) {
      // Double tap detected
      if (side === "left") {
        handleBackward();
      } else {
        handleForward();
      }
    }
    setLastTapTime(now);
  };

  // const handleTimeUpdate = (event) => {
  //   const currentTime = event.target.currentTime;
  //   const duration = event.target.duration;

  //   if (duration > 0 && currentTime / duration >= 1.0 && !isVideoComplete) {
  //     setIsVideoComplete(true);
  //     onVideoEnd(data.sub_topic_id); // Notify parent about completion
  //   }
  // };

  return (
    <>
      <div
        className={styled.dashboard_student_report_mgmnt_conatiner}
        style={
          {
            // backgroundColor: "white",
            // minHeight: "60vh",
            // padding: "5px 5px",
          }
        }
      >
        {sub_topic_file && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              // marginBottom: "20px",
            }}
          >
            {" "}
          </div>
        )}
        {videoType === "file" && (
          <div style={{ width: "100%", margin: "0 auto" }}>
            <video
              controls
              controlsList="nodownload"
              playsInline
              preload="metadata"
              style={{ width: "100%", height: "auto" }}
              // onContextMenu={handleRightClick}
              onContextMenu={(event) => event.preventDefault()}
              // onTimeUpdate={handleTimeUpdate}
              onTimeUpdate={(event) => {
                if (event.target.currentTime / event.target.duration >= 1.0) {
                  onVideoEnd(data.sub_topic_id);
                }
              }}
              // onEnded={onVideoEnd}
              // onEnded={() => onVideoEnd(data.sub_topic_id)}
            >
              <source src={video} type="video/mp4" />
              Your browser does not support video playback.
            </video>
          </div>
        )}

        {/* {(videoType === "file" || videoType === "url") && (
          <div
            style={{
              position: "relative",
              width: "100%",
              margin: "0 auto",
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => !isFullscreen && setIsHovered(false)}
          >
            <video
              ref={videoRef}
              controls
              controlsList="nodownload"
              playsInline
              preload="metadata"
              style={{ width: "100%", height: "auto" }}
              onContextMenu={(event) => event.preventDefault()}
              onTimeUpdate={(event) => {
                if (event.target.currentTime / event.target.duration >= 1.0) {
                  onVideoEnd(data.sub_topic_id);
                }
              }}
            >
              <source src={video} type="video/mp4" />
              Your browser does not support video playback.
            </video>

            <div
              style={{
                position: isFullscreen ? "fixed" : "absolute",
                bottom: isFullscreen ? "100px" : "28px",
                // left: '50%',
                transform: "translateX(-50%)",
                display: "flex",
                gap: "10px",
                opacity: isHovered || isFullscreen ? 1 : 0,
                right: isFullscreen ? "50px" : "8%",
                padding: "8px 16px",
                borderRadius: "4px",
                "&:hover": {
                  backgroundColor: "rgba(0,0,0,0.7)",
                  transform: "scale(1.1)",
                },
                transition: "all 0.2s ease-in-out",
              }}
             
            >
              <IconButton onClick={handleBackward} style={{ color: "white" }}>
                <Replay10Icon fontSize="large" />
              </IconButton>
              <IconButton onClick={handleForward} style={{ color: "white" }}>
                <Forward10Icon fontSize="large" />
              </IconButton>
            </div>
          </div>
        )} */}

       
        {videoType === "youtube" && playerReady && (
          <div
            id="youtube-player"
            style={{ width: "100%", height: "80vh" }}
          ></div>
        )}
        {videoType === "url" &&
          (video?.includes("vimeo") ? (
            <Box>
              <div style={{ padding: "56.25% 0 0 0", position: "relative" }}>
                <iframe
                  src={video}
                  frameborder="0"
                  allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                  style={{
                    position: "absolute",
                    top: "0",
                    left: "0",
                    width: "100%",
                    height: "100%",
                  }}
                  title="DAY 1"
                ></iframe>
              </div>
              <script src="https://player.vimeo.com/api/player.js"></script>
            </Box>
          ) : (
            <video
              controls
              controlsList="nodownload"
              playsInline
              preload="metadata"
              style={{ width: "100%", height: "auto" }}
              // onContextMenu={handleRightClick}
              onContextMenu={(event) => event.preventDefault()}
              // onTimeUpdate={handleTimeUpdate}
              onTimeUpdate={(event) => {
                if (event.target.currentTime / event.target.duration >= 1.0) {
                  onVideoEnd(data.sub_topic_id);
                }
              }}
              // onEnded={() => console.log(data.sub_topic_id)}
              // onEnded={() => onVideoEnd(data.sub_topic_id)}
            >
              <source src={video} type="video/mp4" />
              Your browser does not support video playback.
            </video>
          ))}
      </div>
    </>
  );
};

export default CourseVideoPage;
