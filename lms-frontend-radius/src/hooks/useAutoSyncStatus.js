import { useEffect, useState } from "react";
import { getAutoSyncStatusApi } from "../service/services/localSyncJobsApi";
import { getCurrentUser } from "../utils/getCurrentUser";

/** On a local server: state of the automatic push, else null */
export const useAutoSyncStatus = () => {
  const { origin, role } = getCurrentUser();
  const active = origin === "local" && (role === "admin" || role === "teacher");
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!active) return undefined;
    const load = async () => {
      try {
        const res = await getAutoSyncStatusApi();
        if (res?.data?.getAutoSyncStatus) setStatus(res.data.getAutoSyncStatus);
      } catch (error) {
        console.error("Error loading automatic push status:", error);
      }
    };
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, [active]);

  return status;
};
