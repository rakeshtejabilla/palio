import { useState } from "react";
import { Alert, Box } from "@mui/material";
import PropTypes from "prop-types";

const SEEN_KEY = "seenSyncNotices";

const readSeen = () => {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY)) || [];
  } catch {
    return [];
  }
};

/** Local server: what the admin must know about the automatic sync */
const AutoSyncInfo = ({ status }) => {
  const [seen, setSeen] = useState(readSeen);
  if (!status) return null;
  const notices = status.notices.filter((notice) => !seen.includes(notice));

  const dismiss = (notice) => {
    const next = [...seen, notice].slice(-50);
    localStorage.setItem(SEEN_KEY, JSON.stringify(next));
    setSeen(next);
  };

  return (
    <Box sx={{ width: "100%" }}>
      {status.cloud_mode && (
        <Alert severity="warning">
          Your school is in Cloud mode. Please use the cloud website. Changes
          made here are not sent until the super admin switches the school back
          to Local mode.
        </Alert>
      )}
      {notices.map((notice) => (
        <Alert key={notice} severity="warning" onClose={() => dismiss(notice)}>
          {notice}. Please tell them the new login ID.
        </Alert>
      ))}
    </Box>
  );
};

AutoSyncInfo.propTypes = { status: PropTypes.object };

export default AutoSyncInfo;
