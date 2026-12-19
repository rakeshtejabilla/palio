import React, { useRef, useState } from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";

/** Asks before deleting several items. `what` is e.g. "5 users". */
const BulkDeleteDialog = ({ open, what, warning, onClose, onConfirm }) => {
  const [deleting, setDeleting] = useState(false);
  // Keep the text while the dialog fades out, when nothing is selected any more
  const shown = useRef({});
  if (open) shown.current = { what, warning };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onConfirm();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => !deleting && onClose()} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: "#b91c1c" }}>Delete {shown.current.what}?</DialogTitle>
      <DialogContent dividers>
        <DialogContentText sx={{ color: "#334155", fontSize: "14px" }}>{shown.current.warning}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={deleting} sx={{ textTransform: "none" }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={handleDelete}
          disabled={deleting}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          {deleting ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : `Delete ${shown.current.what}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BulkDeleteDialog;
