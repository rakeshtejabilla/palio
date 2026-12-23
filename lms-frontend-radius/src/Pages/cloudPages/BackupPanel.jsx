import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import BackupIcon from "@mui/icons-material/Backup";
import RefreshIcon from "@mui/icons-material/Refresh";
import {
  backupTime,
  getBackupStatusAPI,
  runBackupNowAPI,
} from "../../service/services/cloud/backupService";

/** Super admin dashboard: "Back up now" and the backups kept in Google Drive */
const BackupPanel = () => {
  const [status, setStatus] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null); // { severity, message }

  const load = async () => {
    setLoadError("");
    try {
      setStatus(await getBackupStatusAPI());
    } catch (e) {
      setLoadError(e.message || "Could not load the backups.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const runNow = async () => {
    setConfirmOpen(false);
    setRunning(true);
    setResult(null);
    try {
      const r = await runBackupNowAPI();
      if (r.success) {
        const removed = r.deletedOldBackups?.length
          ? ` The oldest backup was removed to keep ${status?.keep ?? 7}.`
          : "";
        setResult({ severity: "success", message: `Backup saved to Google Drive.${removed}` });
      } else {
        setResult({ severity: "error", message: r.message });
      }
    } catch (e) {
      setResult({ severity: "error", message: e.message || "The backup could not be started." });
    } finally {
      setRunning(false);
      load();
    }
  };

  const busy = running || status?.running;
  const keep = status?.keep ?? 7;
  const full = (status?.backups?.length ?? 0) >= keep;

  return (
    <Paper
      elevation={0}
      sx={{ mt: 3, p: 3, borderRadius: "14px", border: "1px solid #e2e8f0", backgroundColor: "#fff" }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, flexWrap: "wrap" }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
            Backups
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b" }}>
            Database and uploaded files, saved to Google Drive. Runs every day at 2:00 AM UTC
            (7:30 AM India time); the newest {keep} backups are kept.
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Tooltip title="Refresh">
            <IconButton aria-label="Refresh backups" onClick={load} disabled={busy}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={busy ? <CircularProgress size={18} color="inherit" /> : <BackupIcon />}
            disabled={busy || !status?.enabled}
            onClick={() => setConfirmOpen(true)}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: "8px" }}
          >
            {busy ? "Backing up…" : "Back up now"}
          </Button>
        </Box>
      </Box>

      {busy && (
        <Alert severity="info" sx={{ mt: 2 }}>
          A backup is running. This usually takes about a minute; you can keep using the site.
        </Alert>
      )}
      {result && (
        <Alert severity={result.severity} sx={{ mt: 2 }} onClose={() => setResult(null)}>
          {result.message}
        </Alert>
      )}
      {loadError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {loadError}
        </Alert>
      )}
      {status && !status.enabled && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          Backups are turned off on this server. Set BACKUP_ENABLED=true in lms-backend/.env to turn them on.
        </Alert>
      )}

      {status?.enabled && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: "#1e293b", mb: 1 }}>
            In Google Drive ({status.backups.length} of {keep})
          </Typography>
          {status.backups.length === 0 ? (
            <Typography variant="body2" sx={{ color: "#94a3b8" }}>
              No backups yet
            </Typography>
          ) : (
            status.backups.map((name, i) => (
              <Box
                key={name}
                sx={{ display: "flex", justifyContent: "space-between", py: 0.75, borderTop: i ? "1px solid #f1f5f9" : "none" }}
              >
                <Typography variant="body2" sx={{ color: "#1e293b" }}>
                  {backupTime(name)}
                  {i === 0 && (
                    <Typography component="span" variant="caption" sx={{ ml: 1, color: "#16a34a", fontWeight: 600 }}>
                      latest
                    </Typography>
                  )}
                </Typography>
                <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                  {name}
                </Typography>
              </Box>
            ))
          )}
        </Box>
      )}

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Back up now?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This saves the database and all uploaded files to Google Drive. It usually takes about a minute.
            {full &&
              ` Drive already has ${keep} backups, so the oldest one (${backupTime(
                status.backups[status.backups.length - 1],
              )}) will be removed.`}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} sx={{ textTransform: "none" }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={runNow} sx={{ textTransform: "none" }}>
            Back up now
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default BackupPanel;
