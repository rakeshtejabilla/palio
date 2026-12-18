import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import {
  deleteCloudSubjectPdfAPI,
  uploadCloudSubjectPdfAPI,
} from "../../service/services/cloud/curriculumService";

/** Full address of an /uploads/... file on this server */
const fullUploadUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//.test(url)) return url;
  const base = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || "http://localhost:3502";
  return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
};

/**
 * Upload, view, replace or remove a subject's study PDF (super admin).
 * Students open it with "Learn"; schools get it with Pull, like simulations.
 */
const SubjectPdfDialog = ({ subject, onClose, onChanged }) => {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    setError("");
    setConfirmRemove(false);
  }, [subject]);

  const upload = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file.");
      return;
    }
    try {
      setBusy(true);
      setError("");
      const res = await uploadCloudSubjectPdfAPI(subject.id, file);
      onChanged(subject.id, res.pdf_url, "PDF uploaded. Schools get it with their next Pull.");
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  const remove = async () => {
    try {
      setBusy(true);
      setError("");
      await deleteCloudSubjectPdfAPI(subject.id);
      onChanged(subject.id, null, "PDF removed.");
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Could not remove the PDF.");
    } finally {
      setBusy(false);
    }
  };

  const has = Boolean(subject?.pdf_url);
  return (
    <Dialog open={Boolean(subject)} onClose={() => !busy && onClose()} maxWidth="xs" fullWidth>
      <DialogTitle>Subject PDF — {subject?.name}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            {has
              ? "Students see this PDF when they press Learn on any deep topic of this subject."
              : "No PDF yet. Upload one so students can press Learn to read it."}
          </Typography>
          {has && (
            <Button
              variant="outlined"
              href={fullUploadUrl(subject.pdf_url)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open PDF
            </Button>
          )}
          {confirmRemove && (
            <Alert
              severity="warning"
              action={
                <Button color="error" size="small" onClick={remove} disabled={busy}>
                  Remove
                </Button>
              }
            >
              Remove this PDF? Students will no longer be able to open it.
            </Alert>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {busy && (
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <CircularProgress size={24} />
            </Box>
          )}
        </Stack>
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          hidden
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        {has && (
          <Button color="error" onClick={() => setConfirmRemove(true)} disabled={busy}>
            Remove
          </Button>
        )}
        <Box sx={{ flex: 1 }} />
        <Button onClick={onClose} disabled={busy}>
          Close
        </Button>
        <Button variant="contained" onClick={() => input.current?.click()} disabled={busy}>
          {has ? "Replace PDF" : "Upload PDF"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SubjectPdfDialog;
