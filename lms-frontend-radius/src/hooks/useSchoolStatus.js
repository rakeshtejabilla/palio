import { useCallback, useEffect, useState } from "react";
import {
  getAnalysisStatusApi,
  isSchoolInCloudModeApi,
} from "../service/services/localSyncJobsApi";
import { getCurrentUser } from "../utils/getCurrentUser";

/**
 * On the cloud site: the mode of the school and how many answers wait for
 * analysis. In Local mode the cloud site is view only. On a local server
 * nothing is requested and nothing is view only.
 */
export const useSchoolStatus = (refreshSeconds = 0) => {
  const { origin, role } = getCurrentUser();
  const isSchoolUser = ["admin", "teacher", "student"].includes(role);
  const isCloudSession = origin === "cloud" && isSchoolUser;
  const [status, setStatus] = useState(null);

  const refresh = useCallback(async () => {
    if (!isCloudSession) return;
    try {
      if (role === "student") {
        const res = await isSchoolInCloudModeApi();
        const cloudMode = res?.data?.isSchoolInCloudMode;
        if (typeof cloudMode === "boolean") setStatus({ cloud_only: cloudMode });
        return;
      }
      const res = await getAnalysisStatusApi();
      if (res?.data?.getAnalysisStatus) setStatus(res.data.getAnalysisStatus);
    } catch (error) {
      console.error("Error loading school status:", error);
    }
  }, [isCloudSession, role]);

  useEffect(() => {
    refresh();
    if (!refreshSeconds || !isCloudSession) return undefined;
    const timer = setInterval(refresh, refreshSeconds * 1000);
    return () => clearInterval(timer);
  }, [refresh, refreshSeconds, isCloudSession]);

  return {
    waiting: status?.waiting ?? 0,
    running: !!status?.running,
    cloudOnly: !!status?.cloud_only,
    // Until the status is known, editing stays off without the explanation
    viewOnly: isCloudSession && !status?.cloud_only,
    showViewOnlyInfo: !!status && !status.cloud_only,
    refresh,
  };
};
