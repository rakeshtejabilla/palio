import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Tooltip,
  Typography,
} from "@mui/material";
import FolderIcon from "@mui/icons-material/Folder";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import FilePreview from "./FilePreview";
import { getFilesApi } from "../../../service/services/fileService";
import { uploadUrl } from "../../../utils/uploadUrl";

const formatFileSize = (bytes) => {
  if (!bytes) return "N/A";
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${Math.round((bytes / 1024 ** i) * 100) / 100} ${sizes[i]}`;
};

/**
 * Simulations or videos of a deeper topic, for school admins and teachers.
 * View only: the super admin uploads them.
 */
const FileViewDialog = ({ open, onClose, subTopicId, deepTopicId, actionType }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const isSimulation = actionType === "simulation";

  useEffect(() => {
    if (!open || !subTopicId || !deepTopicId) return undefined;
    let closed = false;
    setFiles([]);
    setFailed(false);
    setLoading(true);
    getFilesApi({ sub_topic_id: subTopicId, deep_topic_id: deepTopicId, action_type: actionType })
      .then((res) => !closed && setFiles(res || []))
      .catch(() => !closed && setFailed(true))
      .finally(() => !closed && setLoading(false));
    return () => {
      closed = true;
    };
  }, [open, subTopicId, deepTopicId, actionType]);

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: "12px", padding: "8px" } }}
      >
        <DialogTitle>{isSimulation ? "Simulations" : "Videos"}</DialogTitle>
        <DialogContent>
          {loading || failed || files.length === 0 ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="120px">
              {loading ? (
                <CircularProgress color="primary" />
              ) : failed ? (
                <Typography color="error">Could not load the files. Please try again.</Typography>
              ) : (
                <Typography color="text.secondary">
                  No {isSimulation ? "simulation" : "video"} has been added for this deeper topic yet
                </Typography>
              )}
            </Box>
          ) : (
            files.map((f, index) => (
              <Box key={f.filename}>
                {index > 0 && <Divider sx={{ my: 1.5 }} />}
                <Box display="flex" alignItems="center" gap={2} sx={{ p: 1.5, bgcolor: "#f9f9f9", borderRadius: 1 }}>
                  {f.isDirectory ? <FolderIcon color="primary" /> : <InsertDriveFileIcon color="action" />}
                  <Box flex={1} minWidth={0}>
                    <Tooltip title={f.display_name || f.filename}>
                      <Typography noWrap sx={{ fontWeight: 500 }}>
                        {f.display_name || f.filename}
                      </Typography>
                    </Tooltip>
                    <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                      {f.isDirectory && (
                        <Chip label="Simulation Build" size="small" color="primary" variant="outlined" />
                      )}
                      <Typography variant="caption" color="text.secondary">
                        {formatFileSize(f.size)}
                      </Typography>
                    </Box>
                  </Box>
                  <Button
                    size="small"
                    variant="contained"
                    disabled={!f.staticUrl}
                    onClick={() => setPreviewUrl(uploadUrl(f.staticUrl))}
                    sx={{ textTransform: "none" }}
                  >
                    {isSimulation ? "Launch" : "View"}
                  </Button>
                </Box>
              </Box>
            ))
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} variant="outlined">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <FilePreview
        open={!!previewUrl}
        onClose={() => setPreviewUrl(null)}
        url={previewUrl}
        actionType={actionType}
      />
    </>
  );
};

FileViewDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  subTopicId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  deepTopicId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  actionType: PropTypes.oneOf(["simulation", "video"]).isRequired,
};

export default FileViewDialog;
