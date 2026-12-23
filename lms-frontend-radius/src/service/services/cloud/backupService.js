import axios from "axios";
import { cloudAxiosInstance } from "../cloudMiddleware";

const run = async (query) => {
  const { data } = await cloudAxiosInstance.post("/", { query });
  if (data?.errors?.length) {
    throw new Error(data.errors.map((e) => e.message).join("; "));
  }
  return data.data;
};

/** Is backup on, is one running, and the backups in Google Drive (newest first) */
export const getBackupStatusAPI = async () =>
  (await run(`query { cloudBackupStatus { enabled running schedule keep backups } }`)).cloudBackupStatus;

/** Runs one backup now; resolves when it has finished (about a minute) */
export const runBackupNowAPI = async () =>
  (await run(`mutation { triggerCloudBackup { success message fileName deletedOldBackups } }`)).triggerCloudBackup;

/** "palio_cloud_2026-12-22T11-58-09.zip" -> local date and time */
export const backupTime = (fileName) => {
  const m = /palio_cloud_(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})/.exec(fileName || "");
  if (!m) return fileName;
  return new Date(`${m[1]}T${m[2]}:${m[3]}:${m[4]}Z`).toLocaleString();
};

const restBase = () => import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || "http://localhost:3500";

/** Uploads a backup zip and replaces everything with it */
export const restoreBackupAPI = async (file, onUploadProgress) => {
  const form = new FormData();
  form.append("file", file);
  form.append("confirm", "RESTORE");
  const { data } = await axios.post(`${restBase()}/cloud/backup/restore`, form, {
    headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` },
    onUploadProgress: (e) => onUploadProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : null),
  });
  return data;
};

/** Waits until the backend answers again after its restart (max ~2 minutes) */
export const waitForServer = async () => {
  await new Promise((r) => setTimeout(r, 4000));
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`${restBase()}/`, { cache: "no-store" });
      if (res.status < 500) return true;
    } catch {
      /* still restarting */
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  return false;
};

/** Restores a backup chosen from the Google Drive folder */
export const restoreFromDriveAPI = async (fileName) => {
  const { data } = await axios.post(
    `${restBase()}/cloud/backup/restore-from-drive`,
    { file_name: fileName, confirm: "RESTORE" },
    { headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` } },
  );
  return data;
};

/** Downloads a backup from Google Drive to this computer */
export const downloadBackupAPI = async (fileName, onProgress) => {
  const res = await axios.get(`${restBase()}/cloud/backup/download`, {
    params: { file_name: fileName },
    headers: { Authorization: `Bearer ${window.localStorage.getItem("token")}` },
    responseType: "blob",
    onDownloadProgress: (e) => onProgress?.(e.loaded),
  });
  const url = URL.createObjectURL(res.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
