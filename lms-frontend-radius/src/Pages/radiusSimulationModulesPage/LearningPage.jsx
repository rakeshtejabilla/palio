import React, { useState, useEffect } from 'react';
import {
  Box,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Button,
  CircularProgress,
  Typography,
  Paper,
  Chip,
  Divider,
  Tooltip,
} from '@mui/material';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getFilesApi } from '../../service/services/fileService';
import FolderIcon from '@mui/icons-material/Folder';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SimulationViewerPage from './SimulationViewerPage';
import VideoPage from './VideoPage';

const LearningPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0); // 0 = Simulations, 1 = Videos
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  
  const subTopicId = searchParams.get('subTopicId');
  const deepTopicId = searchParams.get('deepTopicId');

  // Fetch files based on active tab
  useEffect(() => {
    if (!subTopicId || !deepTopicId) return;

    const actionType = activeTab === 0 ? 'simulation' : 'video';
    setLoading(true);
    setSelectedFile(null); // Reset selected file when tab changes

    getFilesApi({ 
      sub_topic_id: subTopicId, 
      deep_topic_id: deepTopicId, 
      action_type: actionType 
    })
      .then((res) => {
        setFiles(res || []);
      })
      .catch(() => {
        setFiles([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [activeTab, subTopicId, deepTopicId]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleFileSelect = (file) => {
    const baseUrl = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || 'http://localhost:3502';
    setSelectedFile({
      ...file,
      fullUrl: `${baseUrl}${file.staticUrl}`,
    });
  };

  const handleBackToList = () => {
    setSelectedFile(null);
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return 'N/A';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: '#f5f5f5', p: 3 }}>
      {!selectedFile && (
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/student/dashboard')}
          sx={{ mb: 2, textTransform: 'none' }}
        >
          Back to Dashboard
        </Button>
      )}

      {!selectedFile ? (
        <Paper elevation={2} sx={{ margin: '0 auto', p: 3 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
            Learning Resources
          </Typography>

          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
          >
            <Tab label="Simulations" />
            <Tab label="Videos" />
          </Tabs>

          {loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
              <CircularProgress />
            </Box>
          ) : files.length === 0 ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
              <Typography variant="body1" color="text.secondary">
                No {activeTab === 0 ? 'simulations' : 'videos'} available
              </Typography>
            </Box>
          ) : (
           <List sx={{ width: "100%" }}>
            {files.map((file, index) => (
              <React.Fragment key={file.filename}>
                <ListItem
                  sx={{
                    bgcolor: "#fafafa",
                    borderRadius: 1,
                    mb: 1,
                    "&:hover": { bgcolor: "#f0f0f0" },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      flex: 1,
                      minWidth: 0, // IMPORTANT
                    }}
                  >
                    {file.isDirectory ? (
                      <FolderIcon color="primary" fontSize="large" />
                    ) : (
                      <InsertDriveFileIcon color="action" fontSize="large" />
                    )}

                    {/* Text wrapper - must have minWidth: 0 */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <ListItemText
                        primary={
                          <Tooltip title={file.display_name || file.filename} arrow placement="top">
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 500,
                                fontSize: "1rem",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                display: "block", // IMPORTANT
                              }}
                            >
                              {file.display_name || file.filename}
                            </Typography>
                          </Tooltip>
                        }
                        secondary={
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              mt: 0.5,
                              flexWrap: "wrap",
                            }}
                          >
                            {file.isDirectory && (
                              <Chip
                                label="Build Folder"
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            )}

                            <Typography variant="caption" color="text.secondary">
                              {formatFileSize(file.size)}
                            </Typography>

                            <Typography variant="caption" color="text.secondary">
                              • {formatDate(file.createdAt)}
                            </Typography>
                          </Box>
                        }
                      />
                    </Box>

                    {/* Button */}
                    <Button
                      variant="contained"
                      startIcon={<PlayArrowIcon />}
                      onClick={() => handleFileSelect(file)}
                      sx={{ textTransform: "none", flexShrink: 0 }}
                    >
                      {activeTab === 0 ? "Launch" : "View"}
                    </Button>
                  </Box>
                </ListItem>

                {index < files.length - 1 && <Divider sx={{ my: 1 }} />}
              </React.Fragment>
            ))}
          </List>

          )}
        </Paper>
      ) : (
        <Box>
          <Button
            variant="outlined"
            onClick={handleBackToList}
            sx={{ mb: 2, textTransform: 'none' }}
          >
            ← Back to List
          </Button>
          
          {activeTab === 0 ? (
            <SimulationViewerPage url={selectedFile.fullUrl} filename={selectedFile.display_name || selectedFile.filename} />
          ) : (
            <VideoPage url={selectedFile.fullUrl} filename={selectedFile.display_name || selectedFile.filename} />
          )}
        </Box>
      )}
    </Box>
  );
};

export default LearningPage;