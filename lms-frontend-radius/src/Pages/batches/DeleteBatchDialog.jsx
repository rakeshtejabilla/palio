import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from "@mui/material";
import {
  deleteBatchApi,
  getBatchUsersApi,
} from "../../service/services/palioManagementApi";

/** Deletes a batch after its name was typed as confirmation */
const DeleteBatchDialog = ({ batch, onClose, onDeleted }) => {
  const [typedName, setTypedName] = useState("");
  const [studentCount, setStudentCount] = useState(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!batch) return undefined;
    let current = true;
    setTypedName("");
    setStudentCount(null);
    setError("");
    getBatchUsersApi(batch.id)
      .then((res) => {
        const users = res?.data?.getBatchUsers;
        if (current && users) {
          setStudentCount(new Set(users.map((u) => u.userId)).size);
        }
      })
      .catch(() => {}); // only the number is missing then
    return () => {
      current = false;
    };
  }, [batch]);

  const confirmed = !!batch && typedName.trim() === batch.name.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!confirmed) return;
    try {
      setDeleting(true);
      setError("");
      const res = await deleteBatchApi(batch.id);
      if (res?.errors?.length) throw new Error(res.errors[0].message);
      onDeleted(`Batch "${batch.name}" deleted.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={!!batch} onClose={() => !deleting && onClose()} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Are you sure you want to delete &quot;{batch?.name}&quot;?</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            {studentCount === null
              ? "All students are removed from this batch."
              : studentCount === 0
                ? "This batch has no students."
                : `${studentCount} student${studentCount === 1 ? " is" : "s are"} removed from this batch.`}
            {studentCount !== 0 &&
              " Their accounts, subjects and results are kept."}
          </Alert>
          <DialogContentText sx={{ mb: 1 }}>
            To confirm, type the batch name: <strong>{batch?.name}</strong>
          </DialogContentText>
          <TextField
            autoFocus
            fullWidth
            label="Batch Name"
            autoComplete="off"
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            sx={{ mt: 1 }}
          />
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <Button
            type="submit"
            color="error"
            variant="contained"
            disabled={!confirmed || deleting}
          >
            {deleting ? "Deleting..." : "Delete Batch"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default DeleteBatchDialog;
