import { useState, useRef, useEffect } from "react";
import { Trash2, Upload } from "lucide-react";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import { useNavigate, useParams } from "react-router-dom";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  Button,
  Box,
  Typography,
} from "@mui/material";

export default function SimulationDashboard() {
  const { subjectId, topicId, subjectName } = useParams();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [contents, setContents] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [selectedContent, setSelectedContent] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [contentName, setContentName] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const baseUrl = import.meta.env;

  const navigate = useNavigate();

  useEffect(() => {
    fetchContents();
  }, []);

  const fetchContents = async () => {
    try {
      const res = await fetch(
        `${baseUrl.VITE_LLM_BACKEND_BASE_URL_NODE}/content/by-topic/${topicId}`
      );
      const data = await res.json();
      const filtered = data.filter((v) => v.topicId === topicId);
      setContents(filtered);
    } catch (error) {
      console.error("Error fetching videos:", err);
    }
  };

  //   const handleDelete = async (id) => {
  //     if (!window.confirm("Are you sure you want to delete this content?"))
  //       return;

  //     try {
  //       const res = await fetch(`http://localhost:3001/content/${id}`, {
  //         method: "DELETE",
  //       });
  //       if (!res.ok) throw new Error("Failed to delete");
  //       await fetchContents(); // refresh list
  //     } catch (err) {
  //       console.error(err);
  //       alert("Failed to delete content. Please try again.");
  //     }
  //   };

  const confirmDelete = (content) => {
    setDeleteTarget(content);
  };

  const performDelete = async () => {
    if (!deleteTarget) return;

    try {
      const res = await fetch(
        `${baseUrl.VITE_LLM_BACKEND_BASE_URL_NODE}/content/${deleteTarget.id}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) throw new Error("Failed to delete");

      if (selectedContent && selectedContent.id === deleteTarget.id) {
        setSelectedContent(null);
      }

      await fetchContents();

      setSnackbar({
        open: true,
        message: "Content deleted successfully!",
        severity: "success",
      });
    } catch (err) {
      console.error(err);
      setSnackbar({
        open: true,
        message: "Failed to delete content.",
        severity: "error",
      });
    } finally {
      setDeleteTarget(null); // close dialog
    }
  };

  //   const handleFileUpload = async (file, name) => {
  //     if (!file) {
  //       alert("select a ZIP file.");
  //       return;
  //     }

  //     setUploading(true);
  //     setError(null);

  //     try {
  //       const formData = new FormData();
  //       formData.append("file", file);
  //       formData.append("topicId", topicId);
  //       formData.append("name", name || file.name);

  //       const response = await fetch("http://localhost:3001/upload", {
  //         method: "POST",
  //         body: formData,
  //       });

  //       if (!response.ok) throw new Error("Upload failed");

  //       await fetchContents();
  //       alert("Upload successful!");
  //     } catch (err) {
  //       console.error(err);
  //       setError("Upload failed. Please try again.");
  //     } finally {
  //       setUploading(false);
  //     }
  //   };

  const handleFileUpload = async (file, name) => {
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("topicId", topicId);
      formData.append("name", name || file.name);

      const response = await fetch(
        // "http://localhost:3001/upload",
        `${baseUrl.VITE_LLM_BACKEND_BASE_URL_NODE}/upload`,
        // `${baseUrl.VITE_LLM_BACKEND_BASE_URL_NODE}/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) throw new Error("Upload failed");

      await fetchContents();
      setSnackbar({
        open: true,
        message: "Upload successful!",
        severity: "success",
      });
    } catch (err) {
      console.error(err);
      setSnackbar({
        open: true,
        message: "Upload failed. Please try again.",
        severity: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDialogConfirm = async () => {
    setShowDialog(false);
    if (!selectedFile) return;

    await handleFileUpload(selectedFile, contentName);
    setSelectedFile(null);
    setContentName("");
  };

  const triggerUpload = () => fileInputRef.current.click();

  //   const onFileChange = async (e) => {
  //     const file = e.target.files?.[0];
  //     if (!file) return;

  //     // const topicId = prompt("Enter topic ID:");
  //     // if (!topicId) return;

  //     const name = prompt("Enter content name (optional):");

  //     await handleFileUpload(file, name);
  //     e.target.value = ""; // reset input
  //   };

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setShowDialog(true);
  };

  return (
    <div
      style={{
        // maxWidth: "700px",
        margin: "0 auto",
        padding: "1rem 2rem",
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        fontFamily: "sans-serif",
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex">
          <Button
            style={{
              display: "flex",
              justifyContent: "flex-start",
              paddingRight: "0px",
              minWidth: "unset",
              width: "40px",
            }}
            onClick={() =>
              navigate("/dashboard", { state: { subjectId, subjectName } })
            }
            // onClick={() => navigate("/dashboard")}
            // variant="contained"
            sx={{ borderRadius: "5px", paddingLeft: "0px" }}
          >
            <ArrowCircleLeftIcon
              fontSize="large"
              sx={{ padding: "0px" }}
              // sx={{ marginRight: "5px" }}
            />
          </Button>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
            Simulation Dashboard
          </h1>
        </Box>
        <Box>
          {/* Upload button */}
          <button
            onClick={triggerUpload}
            disabled={uploading}
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#4a90e2",
              color: "#fff",
              padding: "10px 16px",
              borderRadius: "5px",
              border: "none",
              cursor: uploading ? "not-allowed" : "pointer",
              opacity: uploading ? 0.7 : 1,
            }}
          >
            <Upload style={{ width: "20px", height: "25px" }} />
            <span style={{ fontWeight: "500", fontSize: "18px" }}>
              {uploading ? "Uploading..." : "Upload ZIP"}
            </span>
          </button>
        </Box>
      </Box>

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept=".zip"
        onChange={onFileChange}
      />

      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Content List */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        {contents.map((content) => (
          <Box>
            <div
              key={content.id}
              style={{
                border: "1px solid #ccc",
                borderRadius: "8px",
                width: "260px",
                height: "130px",
                padding: "1rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              {/* Left info */}
              <div>
                <p style={{ fontWeight: 600 }}>{content.name}</p>
                <p style={{ fontSize: "14px", color: "#555" }}>
                  Topic ID: {content.topicId}
                </p>
                <p style={{ fontSize: "13px", color: "#777" }}>
                  {new Date(content.uploadDate).toLocaleString()}
                </p>
              </div>

              {/* Right side buttons */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                {/* Show iframe only for selected topic */}
                {/* {selectedTopicId === content.topicId && (
                <div style={{ width: "100%", marginBottom: "1rem" }}>
                  <button
                    onClick={() => setSelectedTopicId(null)}
                    style={{
                      backgroundColor: "red",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      padding: "6px 10px",
                      cursor: "pointer",
                      marginBottom: "8px",
                    }}
                  >
                    Close Preview
                  </button>
                  <iframe
                    src={`/content/${content.topicId}/build/index.html`}
                    title={`Content ${content.topicId}`}
                    style={{
                      width: "100%",
                      height: "80vh",
                      border: "1px solid #ccc",
                      borderRadius: "8px",
                    }}
                  />
                </div>
              )} */}

                {/* View Button */}
                <button
                  onClick={() => setSelectedContent(content)}
                  //   onClick={() =>
                  //     setSelectedTopicId(
                  //       selectedTopicId === content.topicId
                  //         ? null
                  //         : content.topicId
                  //     )
                  //   }
                  style={{
                    color: "#4f46e5",
                    textDecoration: "underline",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                >
                  Open
                  {/* <ExternalLink /> */}
                </button>

                {/* Delete Button */}
                <button
                  //   onClick={() => handleDelete(content.id)}
                  onClick={() => confirmDelete(content)}
                  title="Delete"
                  style={{
                    background: "none",
                    border: "none",
                    color: "red",
                    cursor: "pointer",
                  }}
                >
                  <Trash2 style={{ width: "20px", height: "20px" }} />
                </button>
              </div>
            </div>
          </Box>
        ))}
      </div>
      <Box>
        {
          // selectedTopicId
          selectedContent && (
            <Box
              display="flex"
              flexDirection="column"
              sx={{ width: "100%", marginBottom: "1rem" }}
            >
              <Box display="flex" justifyContent="end">
                <button
                  //   onClick={() => setSelectedTopicId(null)}
                  onClick={() => setSelectedContent(null)}
                  style={{
                    backgroundColor: "red",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "6px 10px",
                    cursor: "pointer",
                    marginBottom: "8px",
                  }}
                >
                  Close Preview
                </button>
              </Box>
              <Box>
                <iframe
                  //   src={`/content/${selectedTopicId}/build/index.html`}
                  //   title={`Content ${selectedTopicId}`}
                  src={`${selectedContent.contentPath}/build/index.html`}
                  title={`Content ${selectedContent.name}`}
                  style={{
                    width: "100%",
                    height: "90vh",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                  }}
                />
              </Box>
            </Box>
          )
        }
      </Box>
      {/* Upload Name Input Dialog */}
      <Dialog open={showDialog} onClose={() => setShowDialog(false)} fullWidth>
        <DialogTitle>
          <Typography fontSize="24px" fontWeight="500">
            Content Name
          </Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            placeholder="Enter the content name"
            // label="Content Name"
            fullWidth
            variant="outlined"
            value={contentName}
            onChange={(e) => setContentName(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ gap: "10px", padding: "15px" }}>
          <Button
            onClick={() => setShowDialog(false)}
            variant="outlined"
            sx={{ borderRadius: "4px" }}
          >
            <Typography fontSize="20px" fontWeight="400" textTransform="none">
              Cancel
            </Typography>
          </Button>
          <Button
            onClick={handleDialogConfirm}
            disabled={!selectedFile || uploading}
            variant="contained"
            sx={{ borderRadius: "4px" }}
          >
            <Typography fontSize="20px" fontWeight="400" textTransform="none">
              Upload
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <Box>
          <DialogTitle>
            <Typography fontSize="21px" fontWeight="500">
              Confirm Delete
            </Typography>
          </DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete <bold>{deleteTarget?.name}</bold>?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteTarget(null)} color="primary">
              Cancel
            </Button>
            <Button onClick={performDelete} color="error">
              Delete
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Snackbar for success/error */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
