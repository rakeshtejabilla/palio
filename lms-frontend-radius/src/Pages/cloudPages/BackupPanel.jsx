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
  FormControlLabel,
  IconButton,
  LinearProgress,
  MenuItem,
  Radio,
  RadioGroup,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import BackupIcon from "@mui/icons-material/Backup";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestoreIcon from "@mui/icons-material/SettingsBackupRestore";
import {
  backupTime,
  getBackupStatusAPI,
  runBackupNowAPI,
  restoreBackupAPI,
  restoreFromDriveAPI,
  downloadBackupAPI,
  waitForServer,
} from "../../service/services/cloud/backupService";

/** Super admin dashboard: "Back up now" and the backups kept in Google Drive */
const BackupPanel = () => {
  const [status, setStatus] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null); // { severity, message }
  const [downloading, setDownloading] = useState(null); // { name, loaded }

  const download = async (name) => {
    setDownloading({ name, loaded: 0 });
    try {
      await downloadBackupAPI(name, (loaded) => setDownloading({ name, loaded }));
    } catch (e) {
      setResult({ severity: "error", message: `Could not download ${name}. Please try again.` });
    } finally {
      setDownloading(null);
    }
  };

  // Restore
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreSource, setRestoreSource] = useState("drive"); // drive | file
  const [driveChoice, setDriveChoice] = useState("");
  const [restoreFile, setRestoreFile] = useState(null);
  const [confirmText, setConfirmText] = useState("");
  const [restoreStage, setRestoreStage] = useState(null); // uploading | restoring | restarting | done
  const [uploadPct, setUploadPct] = useState(null);
  const [restoreError, setRestoreError] = useState("");

  const openRestore = (driveName) => {
    const hasDrive = (status?.backups?.length ?? 0) > 0;
    setRestoreSource(driveName || hasDrive ? "drive" : "file");
    setDriveChoice(typeof driveName === "string" ? driveName : status?.backups?.[0] || "");
    setRestoreFile(null);
    setConfirmText("");
    setRestoreError("");
    setRestoreStage(null);
    setRestoreOpen(true);
  };

  const runRestore = async () => {
    setRestoreError("");
    setRestoreStage("uploading");
    setUploadPct(0);
    try {
      let r;
      if (restoreSource === "drive") {
        setRestoreStage("restoring");
        r = await restoreFromDriveAPI(driveChoice);
      } else {
        r = await restoreBackupAPI(restoreFile, (pct) => {
          setUploadPct(pct);
          if (pct === 100) setRestoreStage("restoring");
        });
      }
      if (!r.success) {
        setRestoreStage(null);
        setRestoreError(r.message);
        return;
      }
      setRestoreStage("restarting");
      await waitForServer();
      setRestoreStage("done");
      // Old logins no longer work: start again at the login page
      setTimeout(() => {
        window.localStorage.clear();
        window.location.href = "/cloud/login";
      }, 3000);
    } catch (e) {
      setRestoreStage(null);
      setRestoreError(e?.response?.data?.message || e.message || "The restore could not be started.");
    }
  };

  const restoring = Boolean(restoreStage);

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
            variant="outlined"
            color="warning"
            startIcon={<RestoreIcon />}
            disabled={busy}
            onClick={() => openRestore()}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: "8px" }}
          >
            Restore
          </Button>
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
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Typography variant="caption" sx={{ color: "#94a3b8" }}>
                    {name}
                  </Typography>
                  <Button
                    size="small"
                    disabled={Boolean(downloading)}
                    onClick={() => download(name)}
                    sx={{ textTransform: "none", minWidth: 0, p: 0 }}
                    aria-label={`Download backup of ${backupTime(name)}`}
                  >
                    {downloading?.name === name
                      ? `Downloading… ${(downloading.loaded / 1048576).toFixed(1)} MB`
                      : "Download"}
                  </Button>
                  <Button
                    size="small"
                    color="warning"
                    disabled={busy}
                    onClick={() => openRestore(name)}
                    sx={{ textTransform: "none", minWidth: 0, p: 0 }}
                    aria-label={`Restore backup of ${backupTime(name)}`}
                  >
                    Restore
                  </Button>
                </Box>
              </Box>
            ))
          )}
        </Box>
      )}

      <Dialog open={restoreOpen} onClose={() => !restoring && setRestoreOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Restore from a backup file</DialogTitle>
        <DialogContent>
          {!restoring ? (
            <>
              <Alert severity="error" sx={{ mb: 2 }}>
                Everything now on this server is <b>replaced</b> by the backup: schools, users (including your
                own account), curriculum, questions, answers, history and uploaded files. Anything added after
                the backup was made is lost. You will be logged out and must log in with an account that is in
                the backup.
              </Alert>
              <RadioGroup
                row
                value={restoreSource}
                onChange={(e) => setRestoreSource(e.target.value)}
                sx={{ mb: 1 }}
              >
                <FormControlLabel
                  value="drive"
                  control={<Radio />}
                  label="From Google Drive"
                  disabled={!status?.backups?.length}
                />
                <FormControlLabel value="file" control={<Radio />} label="From my computer" />
              </RadioGroup>

              {restoreSource === "drive" ? (
                status?.backups?.length ? (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Backup in Google Drive"
                    value={driveChoice}
                    onChange={(e) => setDriveChoice(e.target.value)}
                  >
                    {status.backups.map((name, i) => (
                      <MenuItem key={name} value={name}>
                        {backupTime(name)}
                        {i === 0 ? " (latest)" : ""}
                      </MenuItem>
                    ))}
                  </TextField>
                ) : (
                  <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                    No backups found in Google Drive.
                  </Typography>
                )
              ) : (
                <>
                  <Typography variant="body2" sx={{ color: "#475569", mb: 1.5 }}>
                    Choose a Palio backup zip, for example palio_cloud_2026-12-22T11-58-09.zip.
                  </Typography>
                  <Button variant="outlined" component="label" sx={{ textTransform: "none" }}>
                    Choose backup file
                    <input
                      hidden
                      type="file"
                      accept=".zip"
                      onChange={(e) => setRestoreFile(e.target.files?.[0] || null)}
                    />
                  </Button>
                  {restoreFile && (
                    <Typography variant="body2" sx={{ mt: 1, color: "#1e293b" }}>
                      {restoreFile.name} ({(restoreFile.size / 1048576).toFixed(1)} MB)
                      {/palio_cloud_/.test(restoreFile.name) ? ` · made ${backupTime(restoreFile.name)}` : ""}
                    </Typography>
                  )}
                </>
              )}
              <Typography variant="caption" sx={{ color: "#64748b", display: "block", mt: 1.5 }}>
                A safety copy of the current data is saved on the server first, and put back automatically if
                the restore fails.
              </Typography>
              <TextField
                fullWidth
                size="small"
                sx={{ mt: 2 }}
                label="Type RESTORE to confirm"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
              />
              {restoreError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {restoreError}
                </Alert>
              )}
            </>
          ) : (
            <Box sx={{ py: 1 }}>
              <Typography sx={{ mb: 1.5 }}>
                {restoreStage === "uploading" && `Uploading the backup… ${uploadPct ?? ""}${uploadPct != null ? "%" : ""}`}
                {restoreStage === "restoring" &&
                  (restoreSource === "drive"
                    ? "Downloading from Google Drive and restoring… Do not close this page."
                    : "Restoring the database and files… Do not close this page.")}
                {restoreStage === "restarting" && "Restore complete. The server is restarting…"}
                {restoreStage === "done" && "Done. Taking you to the login page; log in with an account from the backup."}
              </Typography>
              <LinearProgress
                variant={restoreStage === "uploading" && uploadPct != null ? "determinate" : "indeterminate"}
                value={uploadPct ?? 0}
              />
            </Box>
          )}
        </DialogContent>
        {!restoring && (
          <DialogActions>
            <Button onClick={() => setRestoreOpen(false)} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              disabled={
                confirmText !== "RESTORE" || (restoreSource === "drive" ? !driveChoice : !restoreFile)
              }
              onClick={runRestore}
              sx={{ textTransform: "none" }}
            >
              Replace everything with this backup
            </Button>
          </DialogActions>
        )}
      </Dialog>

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
