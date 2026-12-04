import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Slider,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  VolumeUp,
  VolumeOff,
  Fullscreen,
  Settings as SettingsIcon,
  MenuBook,
  Edit,
  Close
} from '@mui/icons-material';
import styled from './VideoPlayer.module.css';

const VideoPlayer = ({ videoData, onProgress, onComplete }) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [newNote, setNewNote] = useState('');
  
  const [settings, setSettings] = useState({
    playbackRate: 1,
    quality: 'auto',
    autoPlay: false,
    subtitlesEnabled: false
  });
  
  const [notes, setNotes] = useState([]);
  const [controlsTimeout, setControlsTimeout] = useState(null);

  // ... (keep all the same handler functions as before)

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  return (
    <Box className={styled.videoContainer}>
      {/* Header */}
      <Box className={styled.videoHeader}>
        <Box>
          <Typography className={styled.videoTitle}>{videoData.title}</Typography>
          <Typography className={styled.videoDescription}>{videoData.description}</Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <Tooltip title="Chapters">
            <IconButton
              onClick={() => setShowChapters(!showChapters)}
              color={showChapters ? 'primary' : 'default'}
              className={styled.controlsButton}
            >
              <MenuBook />
            </IconButton>
          </Tooltip>
          <Tooltip title="Notes">
            <IconButton
              onClick={() => setShowNotes(!showNotes)}
              color={showNotes ? 'primary' : 'default'}
              className={styled.controlsButton}
            >
              <Edit />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box display="flex">
        {/* Main Video Area */}
        <Box flex={1}>
          <Box
            ref={containerRef}
            className={styled.videoWrapper}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => isPlaying && setShowControls(false)}
          >
            <video
              ref={videoRef}
              src={videoData.url}
              poster={videoData.thumbnail}
              className={styled.videoElement}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  setDuration(videoRef.current.duration);
                }
              }}
              onWaiting={() => setIsBuffering(true)}
              onCanPlay={() => setIsBuffering(false)}
            />

            {/* Loading spinner */}
            {isBuffering && (
              <Box className={styled.loadingSpinner}>
                <Box className={styled.spinner}></Box>
              </Box>
            )}

            {/* Play/Pause overlay */}
            {!isPlaying && !isBuffering && (
              <Box className={styled.playOverlay} onClick={handlePlayPause}>
                <Box className={styled.playButton}>
                  <PlayArrow style={{ fontSize: 48, color: 'white' }} />
                </Box>
              </Box>
            )}

            {/* Video Controls */}
            <Box className={styled.controlsOverlay} style={{ opacity: showControls ? 1 : 0 }}>
              <Box className={styled.controlsRow}>
                <IconButton onClick={handlePlayPause} className={styled.controlsButton}>
                  {isPlaying ? <Pause /> : <PlayArrow />}
                </IconButton>
                <Typography variant="body2" color="white">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </Typography>
                <Slider
                  className={styled.timeSlider}
                  value={currentTime}
                  max={duration}
                  onChange={handleSeek}
                  color="primary"
                />
                <IconButton onClick={toggleMute} className={styled.controlsButton}>
                  {isMuted ? <VolumeOff /> : <VolumeUp />}
                </IconButton>
                <Slider
                  value={isMuted ? 0 : volume}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={handleVolumeChange}
                  sx={{ width: 100, color: 'white' }}
                />
                <IconButton onClick={() => setShowSettings(true)} className={styled.controlsButton}>
                  <SettingsIcon />
                </IconButton>
                <IconButton onClick={toggleFullscreen} className={styled.controlsButton}>
                  <Fullscreen />
                </IconButton>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Chapters Sidebar */}
        {showChapters && (
          <Paper className={styled.sidebar}>
            <Box className={styled.sidebarHeader}>
              <Typography variant="h6">Chapters</Typography>
              <IconButton onClick={() => setShowChapters(false)} className={styled.controlsButton}>
                <Close />
              </IconButton>
            </Box>
            <List>
              {videoData.chapters.map((chapter) => (
                <ListItem 
                  button 
                  key={chapter.startTime} 
                  onClick={() => jumpToChapter(chapter.startTime)}
                  selected={currentTime >= chapter.startTime && currentTime < chapter.endTime}
                  className={styled.noteItem}
                >
                  <ListItemText
                    primary={chapter.title}
                    secondary={`${formatTime(chapter.startTime)} - ${formatTime(chapter.endTime)}`}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        )}

        {/* Notes Sidebar */}
        {showNotes && (
          <Paper className={styled.sidebar}>
            <Box className={styled.sidebarHeader}>
              <Typography variant="h6">Notes</Typography>
              <IconButton onClick={() => setShowNotes(false)} className={styled.controlsButton}>
                <Close />
              </IconButton>
            </Box>
            <List>
              {notes.map((note) => (
                <ListItem 
                  button 
                  key={note.id} 
                  onClick={() => jumpToNote(note.timestamp)}
                  className={styled.noteItem}
                >
                  <ListItemText
                    primary={note.content}
                    secondary={
                      <>
                        <span className={styled.noteTimestamp}>
                          {formatTime(note.timestamp)}
                        </span>
                        <span> • {new Date(note.createdAt).toLocaleString()}</span>
                      </>
                    }
                  />
                </ListItem>
              ))}
            </List>
            <Box className={styled.addNoteForm}>
              <TextField
                fullWidth
                multiline
                rows={3}
                variant="outlined"
                placeholder="Add a note at current time"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                sx={{ backgroundColor: '#3d3d3d', borderRadius: '4px' }}
                InputProps={{
                  style: { color: 'white' }
                }}
              />
              <Box mt={1} display="flex" justifyContent="flex-end">
                <Button 
                  variant="contained" 
                  color="primary" 
                  onClick={addNote}
                  disabled={!newNote.trim()}
                >
                  Add Note
                </Button>
              </Box>
            </Box>
          </Paper>
        )}
      </Box>

      {/* Settings Dialog */}
      <Dialog 
        open={showSettings} 
        onClose={() => setShowSettings(false)}
        PaperProps={{ className: styled.settingsDialog }}
      >
        <DialogTitle className={styled.settingsTitle}>Playback Settings</DialogTitle>
        <DialogContent>
          <Box mb={2}>
            <Typography gutterBottom>Playback Speed</Typography>
            <Slider
              value={settings.playbackRate}
              min={0.5}
              max={2}
              step={0.25}
              onChange={(e, value) => handlePlaybackRateChange(value)}
              marks={[
                { value: 0.5, label: '0.5x' },
                { value: 1, label: '1x' },
                { value: 1.5, label: '1.5x' },
                { value: 2, label: '2x' }
              ]}
              className={styled.speedSlider}
            />
          </Box>
          <Divider />
          <Box mt={2}>
            <Typography gutterBottom>Quality</Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {['auto', '1080p', '720p', '480p'].map((quality) => (
                <Button
                  key={quality}
                  variant={settings.quality === quality ? 'contained' : 'outlined'}
                  onClick={() => setSettings({ ...settings, quality })}
                  className={styled.qualityButton}
                >
                  {quality}
                </Button>
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowSettings(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VideoPlayer;