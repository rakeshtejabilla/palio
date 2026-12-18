import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from "@mui/material";
import {
  getSchoolSyncSummaryAPI,
  setSchoolCloudOnlyAPI,
} from "../../service/services/cloud/schoolService";

// The local server reports every two minutes while it is online
const RECENT_MS = 10 * 60 * 1000;

/** Confirms switching a school between Local mode and Cloud mode */
const SchoolTypeDialog = ({ school, onClose, onChanged }) => {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const toCloudOnly = !school?.cloud_only;
  const isUpToDate =
    !!summary?.last_push_at &&
    !summary.last_push_error &&
    Date.now() - new Date(summary.last_push_at).getTime() < RECENT_MS;

  useEffect(() => {
    if (!school) return undefined;
    let current = true;
    setSummary(null);
    setError("");
    getSchoolSyncSummaryAPI(school.id)
      .then((res) => {
        if (!current) return;
        if (res?.errors?.length) throw new Error(res.errors[0].message);
        setSummary(res.data.getSchoolSyncSummary);
      })
      .catch((err) => {
        if (current) setError(`Could not load the school's data: ${err.message}`);
      });
    return () => {
      current = false;
    };
  }, [school]);

  const handleConfirm = async () => {
    try {
      setSaving(true);
      setError("");
      const res = await setSchoolCloudOnlyAPI(school.id, toCloudOnly);
      if (res?.errors?.length) throw new Error(res.errors[0].message);
      onChanged(
        `${school.name} is now in ${toCloudOnly ? "Cloud" : "Local"} mode.`
      );
    } catch (err) {
      setError(`Could not change the school: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={!!school}
      onClose={() => !saving && onClose()}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        {toCloudOnly
          ? `Switch ${school?.name} to Cloud mode?`
          : `Switch ${school?.name} to Local mode?`}
      </DialogTitle>
      <DialogContent dividers>
        <DialogContentText sx={{ mb: 2 }}>
          {toCloudOnly
            ? "The school will work on the cloud website with all features. Its local server stops sending data until you switch back."
            : "The school will work on its local server again. The cloud website becomes view only for the school."}
        </DialogContentText>

        {summary ? (
          <>
            <Typography variant="subtitle2">On the cloud now</Typography>
            <Typography variant="body2">
              Students: {summary.students}, Teachers: {summary.teachers},
              Batches: {summary.batches}, Answers: {summary.answers}
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Last data from the local server:{" "}
              {summary.last_push_at
                ? new Date(summary.last_push_at).toLocaleString()
                : "not recorded"}
            </Typography>
            {summary.last_push_error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                The last push had errors: {summary.last_push_error}
              </Alert>
            )}
          </>
        ) : (
          !error && <CircularProgress size={22} />
        )}

        {summary && (
          <Alert severity={toCloudOnly && !isUpToDate ? "warning" : "info"}>
            {!toCloudOnly &&
              "The local server gets everything that was added on the cloud by itself, within a few minutes of being online. Ask the school to wait for that before they continue there."}
            {toCloudOnly &&
              (isUpToDate
                ? "The cloud has the latest data of the local server."
                : "The local server has not sent its data recently. Changes made there since then are missing on the cloud. They are sent after you switch back to Local mode.")}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} disabled={saving} sx={{ textTransform: "none" }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={saving || !summary}
          sx={{ textTransform: "none" }}
        >
          {toCloudOnly ? "Switch to Cloud" : "Switch to Local"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SchoolTypeDialog;
