import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { updateBatchApi } from "../../service/services/palioManagementApi";

/** Renames a batch */
const EditBatchDialog = ({ batch, onClose, onSaved }) => {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!batch) return;
    setName(batch.name);
    setError("");
  }, [batch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      const res = await updateBatchApi(batch.id, name.trim());
      if (res?.errors?.length) throw new Error(res.errors[0].message);
      onSaved("Batch updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const unchanged = !name.trim() || name.trim() === batch?.name;

  return (
    <Dialog open={!!batch} onClose={() => !saving && onClose()} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Edit Batch</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Batch Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            sx={{ mt: 1 }}
          />
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving || unchanged}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default EditBatchDialog;
