import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Chip,
  Divider,
} from "@mui/material";
import { deleteFileApi } from '../../../service/services/fileService';
import FilePreview from './FilePreview';
import PropTypes from 'prop-types';
import { uploadFileApi, getFilesApi } from '../../../service/services/fileService';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import Tooltip from '@mui/material/Tooltip';
import FolderIcon from '@mui/icons-material/Folder';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';

const FileUploadDialog = ({
  open,
  onClose,
  subTopicId,
  deepTopicId,
  actionType,
  pageType,
}) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [files, setFiles] = useState([]);
  const [filesLoading, setFilesLoading] = useState(false);
  // Preview dialog state
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);

  // Fetch files when dialog opens or params change
  useEffect(() => {
    if (!open || !subTopicId || !deepTopicId || !actionType) return;
    setFilesLoading(true);
    getFilesApi({ sub_topic_id: subTopicId, deep_topic_id: deepTopicId, action_type: actionType })
      .then((res) => {
        setFiles(res);
      })
      .catch(() => {
        setFiles([]);
      })
      .finally(() => {
        setFilesLoading(false);
      });
  }, [open, subTopicId, deepTopicId, actionType]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('sub_topic_id', subTopicId);
      formData.append('deep_topic_id', deepTopicId);
      formData.append('action_type', actionType);
      const response = await uploadFileApi(formData);
      setSnackbar({ open: true, message: response.message || 'File uploaded successfully', severity: 'success' });
      setTimeout(() => {
        handleCancel();
      }, 1500);
    } catch (err) {
      setError(err?.response?.data?.message || 'Upload failed');
      setSnackbar({ open: true, message: err?.response?.data?.message || 'Upload failed', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    onClose();
    setFile(null);
    setError(null);
    setLoading(false);
    setSnackbar({ open: false, message: '', severity: 'success' });
  }

  const handleConfirmDialogClose = () => {
    setDeleteDialogOpen(false);
    setFileToDelete(null);
  }

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setSnackbar((prev) => ({ ...prev, open: false }));
  };
  
  // Helper to format file size
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return 'N/A';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  // Helper to format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const previewFile = (f) => {
    try {
      // Use staticUrl directly (served by ServeStaticModule with compression & caching)
      if (!f.staticUrl) {
        setSnackbar({ open: true, message: 'File URL not available', severity: 'error' });
        return;
      }
      const baseUrl = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || 'http://localhost:3500';
      setPreviewUrl(`${baseUrl}${f.staticUrl}`);
      setPreviewOpen(true);
    } catch (err) {
      setSnackbar({ open: true, message: err?.message || 'Unable to preview file', severity: 'error' });
    }
  }

  // Handle delete icon click
  const handleDeleteClick = (f) => {
    setFileToDelete(f);
    setDeleteDialogOpen(true);
  };

  // Confirm delete
  const handleConfirmDelete = async () => {
    if (!fileToDelete) return;
    try {
      await deleteFileApi({
        sub_topic_id: JSON.stringify(subTopicId),
        deep_topic_id: deepTopicId,
        action_type: actionType,
        filename: fileToDelete.filename,
      });
      setSnackbar({ open: true, message: 'File deleted successfully', severity: 'success' });
      // Remove file from list
      setFiles((prev) => prev.filter((f) => f.filename !== fileToDelete.filename));
    } catch (err) {
      setSnackbar({ open: true, message: err?.message || 'Delete failed', severity: 'error' });
    } finally {
      setDeleteDialogOpen(false);
      setFileToDelete(null);
    }
  };
                  
  return (
    <>
      {!deleteDialogOpen && 
        <Dialog 
          open={open} 
          onClose={(_event, reason) => {
            if (reason === "backdropClick" || reason === "escapeKeyDown") {
              return;
            }
            handleCancel();
          }}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: '12px',
              padding: '8px',
            }
          }}>
          <DialogTitle>
            {files && files.length > 0
              ? (actionType === "simulation" ? "Uploaded Simulation Files" : "Uploaded Video Files")
              : pageType === 'teacher'
              ? (actionType === "simulation" ? "Simulation Files" : "Video Files")
              : (actionType === "simulation" ? "Upload Simulation File" : "Upload Video File")}
          </DialogTitle>
          <DialogContent>
            {filesLoading ? (
              <Box display="flex" justifyContent="center" alignItems="center" minHeight="120px">
                <CircularProgress color="primary" />
              </Box>
            ) : files && files.length > 0 ? (
              <Box display="flex" flexDirection="column" gap={2}>
                {files.map((f, index) => (
                  <Box key={f.filename}>
                    <Box display="flex" alignItems="center" gap={2} sx={{ p: 1.5, bgcolor: '#f9f9f9', borderRadius: 1 }}>
                      {f.isDirectory ? (
                        <FolderIcon color="primary" />
                      ) : (
                        <InsertDriveFileIcon color="action" />
                      )}
                      <Box flex={1} minWidth={0}>
                        <Tooltip title={f.filename}>
                          <Typography
                            variant="body1"
                            sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}
                          >
                            {f.filename}
                          </Typography>
                        </Tooltip>
                        <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                          {f.isDirectory && (
                            <Chip label="Simulation Build" size="small" color="primary" variant="outlined" />
                          )}
                          <Typography variant="caption" color="text.secondary">
                            {formatFileSize(f.size)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            • {formatDate(f.createdAt)}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => previewFile(f)}
                          sx={{ textTransform: "none" }}
                        >
                          {f.isDirectory ? 'Launch' : 'Preview'}
                        </Button>
                        {pageType === 'admin' && (
                          <IconButton size="small" onClick={() => handleDeleteClick(f)} color="error">
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Box>
                    </Box>
                    {index < files.length - 1 && <Divider sx={{ my: 1 }} />}
                  </Box>
                ))}
              </Box>
            ) : pageType === 'teacher' ? (
              <Box display="flex" justifyContent="center" alignItems="center" minHeight="120px">
                <Typography variant="body1" color="text.secondary">
                  No files available
                </Typography>
              </Box>
            ) : (
              <Box display="flex" flexDirection="column" gap={2}>
                <input
                  type="file"
                  accept={actionType === "simulation" ? [".html", ".zip"] : "video/*"}
                  onChange={handleFileChange}
                  disabled={loading}
                />
                {error && <Alert severity="error">{error}</Alert>}
                {loading && <CircularProgress size={24} />}
                {file && (
                  <Box sx={{ wordBreak: 'break-all', bgcolor: '#f5f5f5', px: 1, py: 0.5, borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Selected file: <b>{file.name}</b>
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCancel} disabled={loading} variant="outlined">
              {pageType === 'teacher' ? 'Close' : 'Cancel'}
            </Button>
            {pageType === 'admin' && (!files || files.length === 0) && (
              <Button
                onClick={handleUpload}
                disabled={!file || loading}
                variant="contained"
              >
                {loading ? <CircularProgress size={16} sx={{ mr: 1, color: 'inherit' }} /> : null}
                Upload
              </Button>
            )}
          </DialogActions>

          <Snackbar
            open={snackbar.open}
            autoHideDuration={4000}
            onClose={handleSnackbarClose}
          >
            <MuiAlert
              onClose={handleSnackbarClose}
              severity={snackbar.severity}
              sx={{ width: '100%' }}
              elevation={6}
              variant="filled"
            >
              {snackbar.message}
            </MuiAlert>
          </Snackbar>
        </Dialog>
      }
      <Dialog open={deleteDialogOpen} 
          onClose={(_event, reason) => {
            if (reason === "backdropClick" || reason === "escapeKeyDown") {
              return;
            }
            handleConfirmDialogClose();
          }} 
          maxWidth="xs"

        >
          <DialogTitle>Delete File</DialogTitle>
          <DialogContent>
            <Box sx={{ wordBreak: 'break-word' }}>
              <Typography component="span">
                Are you sure you want to delete{' '}
              </Typography>
              <Tooltip title={fileToDelete?.filename || ''} arrow>
                <Typography
                  component="span"
                  sx={{
                    fontWeight: 'bold',
                    display: 'inline-block',
                    maxWidth: '350px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    verticalAlign: 'bottom',
                    cursor: 'help'
                  }}
                >
                  {fileToDelete?.filename}
                </Typography>
              </Tooltip>
              <Typography component="span">?</Typography>
            </Box>
          </DialogContent>
          <DialogActions  sx={{p: 2}}>
            <Button onClick={handleConfirmDialogClose} variant="outlined">Cancel</Button>
            <Button onClick={handleConfirmDelete} color="error" variant="contained">Delete</Button>
          </DialogActions>
      </Dialog>

      <FilePreview
        open={previewOpen}
        onClose={() => { setPreviewOpen(false); setPreviewUrl(null); }}
        url={previewUrl}
        actionType={actionType}
      />
    </>
  );
};

FileUploadDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  subTopicId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  deepTopicId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  actionType: PropTypes.oneOf(['simulation', 'video']).isRequired,
  pageType: PropTypes.oneOf(['admin', 'teacher']).isRequired,
};

export default FileUploadDialog;
