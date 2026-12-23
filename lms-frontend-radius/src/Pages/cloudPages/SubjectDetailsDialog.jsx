import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Typography,
} from "@mui/material";
import { getCloudSubjectDetailsAPI } from "../../service/services/cloud/curriculumService";
import { uploadUrl } from "../../utils/uploadUrl";

/** "View Details" of a subject card: counts, PDF and allocated schools */
const SubjectDetailsDialog = ({ subject, onClose }) => {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!subject) return;
    let active = true;
    setDetails(null);
    setError("");
    getCloudSubjectDetailsAPI(subject.id)
      .then((d) => active && setDetails(d))
      .catch((e) =>
        active && setError(e?.response?.data?.message || "Could not load the details. Please try again."),
      );
    return () => {
      active = false;
    };
  }, [subject]);

  const counts = details
    ? [
        ["Topics", details.topics],
        ["Sub-topics", details.sub_topics],
        ["Deep topics", details.deep_topics],
        ["Questions", details.questions],
        ["Simulations", details.simulations],
        ["Videos", details.videos],
      ]
    : [];

  return (
    <Dialog open={Boolean(subject)} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700 }}>
        {subject ? `${subject.className} - ${subject.name}` : ""}
      </DialogTitle>
      <DialogContent dividers>
        {error ? (
          <Typography color="error">{error}</Typography>
        ) : !details ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : (
          <>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 1.5,
              }}
            >
              {counts.map(([label, value]) => (
                <Box
                  key={label}
                  sx={{ p: 1.5, borderRadius: 2, backgroundColor: "#f1f5f9", textAlign: "center" }}
                >
                  <Typography sx={{ fontSize: 22, fontWeight: 700, color: "#1e293b" }}>
                    {value}
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: "#64748b" }}>{label}</Typography>
                </Box>
              ))}
            </Box>

            {details.missing_files > 0 && (
              <Typography sx={{ mt: 1.5, fontSize: 13, color: "#b45309" }}>
                {details.missing_files} deep topic file(s) are linked but missing on the server.
              </Typography>
            )}

            <Divider sx={{ my: 2 }} />

            <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Subject PDF</Typography>
            {!details.pdf ? (
              <Typography sx={{ color: "#64748b" }}>No PDF uploaded</Typography>
            ) : details.pdf.available ? (
              <Button
                size="small"
                href={uploadUrl(details.pdf.url)}
                target="_blank"
                rel="noopener"
                sx={{ textTransform: "none", px: 0 }}
              >
                Open PDF
              </Button>
            ) : (
              <Typography sx={{ color: "#b45309" }}>Linked, but the file is missing on the server</Typography>
            )}

            <Divider sx={{ my: 2 }} />

            <Typography sx={{ fontWeight: 600, mb: 1 }}>
              Allocated to {details.schools.length} school{details.schools.length === 1 ? "" : "s"}
            </Typography>
            {details.schools.length === 0 ? (
              <Typography sx={{ color: "#64748b" }}>Not allocated to any school yet</Typography>
            ) : (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {details.schools.map((s) => (
                  <Chip
                    key={s.id}
                    label={s.school_code ? `${s.name} (${s.school_code})` : s.name}
                  />
                ))}
              </Box>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ textTransform: "none" }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SubjectDetailsDialog;
