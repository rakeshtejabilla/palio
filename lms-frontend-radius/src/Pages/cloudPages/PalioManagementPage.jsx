import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  IconButton,
  Grid,
  Menu,
  MenuItem,
  CircularProgress,
  Breadcrumbs,
  Chip,
  Paper,
  Divider,
  Snackbar,
  Alert,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";

import mathsImg from "../../assets/palio/maths-subject.png";
import scienceImg from "../../assets/palio/science-subject.png";
import englishImg from "../../assets/palio/english-subject.png";
import chemistryImg from "../../assets/palio/chemistry.png";
import socialImg from "../../assets/palio/social-subject.png";
import hindiImg from "../../assets/palio/hindi-subject.png";
import teluguImg from "../../assets/palio/telugu-subject.png";

import {
  getCloudClassesAPI,
  getCloudSubjectsAPI,
  getCloudTopicsAPI,
  getCloudSubTopicsAPI,
  getCloudDeepTopicsAPI,
  getCloudPracticeQuestionsAPI,
  exportCloudSubjectAPI,
  recordBulkOperationAPI,
} from "../../service/services/cloud/curriculumService";
import SubjectDetailsDialog from "./SubjectDetailsDialog";

const PalioManagementPage = () => {
  const [classes, setClasses] = useState([]);
  const [allSubjectCards, setAllSubjectCards] = useState([]);
  const [loading, setLoading] = useState(true);

  // Drilldown state
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [drillTopics, setDrillTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [drillSubtopics, setDrillSubtopics] = useState([]);
  const [selectedSubtopic, setSelectedSubtopic] = useState(null);
  const [drillDeepTopics, setDrillDeepTopics] = useState([]);
  const [selectedDeepTopic, setSelectedDeepTopic] = useState(null);
  const [drillQuestions, setDrillQuestions] = useState([]);
  const [drillLoading, setDrillLoading] = useState(false);

  // Menu anchor
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuCard, setMenuCard] = useState(null);
  const [detailsCard, setDetailsCard] = useState(null);
  const [exporting, setExporting] = useState(null); // { name, loaded }
  const [toast, setToast] = useState(null);

  const closeMenu = () => setMenuAnchor(null);

  const handleViewDetails = () => {
    setDetailsCard(menuCard);
    closeMenu();
  };

  const handleExport = async () => {
    const card = menuCard;
    closeMenu();
    if (!card || exporting) return;
    const name = `${card.className} - ${card.name}`;
    setExporting({ name, loaded: 0 });
    try {
      const fileName = await exportCloudSubjectAPI(card.id, (loaded) =>
        setExporting({ name, loaded }),
      );
      setToast({ severity: "success", message: `Downloaded ${fileName}` });
      recordBulkOperationAPI({
        operation: "export",
        data_type: "Subject Curriculum",
        status: "completed",
        record_count: 1,
        file_name: fileName.slice(0, 255),
        file_format: "zip",
        target: name.slice(0, 500),
      });
    } catch (err) {
      console.error("Export failed:", err);
      recordBulkOperationAPI({
        operation: "export",
        data_type: "Subject Curriculum",
        status: "failed",
        record_count: 0,
        file_format: "zip",
        target: name.slice(0, 500),
        error_message: String(err?.message || err).slice(0, 2000),
      });
      setToast({ severity: "error", message: `Could not export ${name}. Please try again.` });
    } finally {
      setExporting(null);
    }
  };

  useEffect(() => {
    loadAllSubjects();
  }, []);

  const getSubjectImage = (name) => {
    const n = (name || "").toLowerCase();
    if (n.includes("math")) return mathsImg;
    if (n.includes("chem")) return chemistryImg;
    if (n.includes("sci") || n.includes("bio") || n.includes("phys")) return scienceImg;
    if (n.includes("eng")) return englishImg;
    if (n.includes("soc") || n.includes("hist")) return socialImg;
    if (n.includes("hindi")) return hindiImg;
    if (n.includes("telugu")) return teluguImg;
    return null;
  };

  const loadAllSubjects = async () => {
    try {
      setLoading(true);
      const classesRes = await getCloudClassesAPI();
      const classList = classesRes?.data?.cloudClasses || [];
      setClasses(classList);

      const subjectsRes = await getCloudSubjectsAPI();
      const subjectList = subjectsRes?.data?.cloudSubjects || [];

      // Build cards: each subject with its class
      const cards = subjectList.map((sub) => {
        const cls = classList.find((c) => c.id === sub.class_id) || sub.class;
        return {
          id: sub.id,
          name: sub.name,
          classId: sub.class_id,
          className: cls?.name || "Class",
          image: getSubjectImage(sub.name),
        };
      });

      setAllSubjectCards(cards);
    } catch (err) {
      console.error("Error loading Palio Management subjects:", err);
    } finally {
      setLoading(false);
    }
  };

  // Open drill-down for a subject
  const handleOpenSubject = async (subCard) => {
    setSelectedSubject(subCard);
    setSelectedTopic(null);
    setSelectedSubtopic(null);
    setSelectedDeepTopic(null);
    setDrillQuestions([]);

    try {
      setDrillLoading(true);
      const res = await getCloudTopicsAPI(subCard.id);
      setDrillTopics(res?.data?.cloudTopics || []);
    } catch (err) {
      console.error("Error opening subject:", err);
    } finally {
      setDrillLoading(false);
    }
  };

  const handleSelectTopic = async (top) => {
    setSelectedTopic(top);
    setSelectedSubtopic(null);
    setSelectedDeepTopic(null);
    setDrillQuestions([]);

    try {
      const res = await getCloudSubTopicsAPI(top.id);
      setDrillSubtopics(res?.data?.cloudSubTopics || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectSubtopic = async (st) => {
    setSelectedSubtopic(st);
    setSelectedDeepTopic(null);
    setDrillQuestions([]);

    try {
      const res = await getCloudDeepTopicsAPI(st.id);
      setDrillDeepTopics(res?.data?.cloudDeepTopics || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectDeepTopic = async (dt) => {
    setSelectedDeepTopic(dt);

    try {
      const res = await getCloudPracticeQuestionsAPI(dt.id);
      setDrillQuestions(res?.data?.cloudPracticeQuestions || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBackToGrid = () => {
    setSelectedSubject(null);
    setSelectedTopic(null);
    setSelectedSubtopic(null);
    setSelectedDeepTopic(null);
    setDrillQuestions([]);
  };

  return (
    <Box sx={{ p: 3, backgroundColor: "#f8fafc", minHeight: "100vh" }}>
      {/* If NOT drilling down: Show "All Classes & Subjects" Grid matching Image 6 */}
      {!selectedSubject ? (
        <Box>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
              All Classes &amp; Subjects
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
              Browse all academic content across all classes and subjects
            </Typography>
          </Box>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <CircularProgress />
            </Box>
          ) : allSubjectCards.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 8, color: "#94a3b8" }}>
              <AutoStoriesIcon sx={{ fontSize: 48, color: "#cbd5e1", mb: 1 }} />
              <Typography variant="body1">No classes or subjects found</Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {allSubjectCards.map((card) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={card.id}>
                  <Card
                    sx={{
                      borderRadius: "14px",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                      border: "1px solid #e2e8f0",
                      backgroundColor: "#ffffff",
                      display: "flex",
                      flexDirection: "column",
                      height: "100%",
                      transition: "transform 0.15s, box-shadow 0.15s",
                      "&:hover": {
                        transform: "translateY(-3px)",
                        boxShadow: "0 8px 16px rgba(0,0,0,0.08)",
                      },
                    }}
                  >
                    {/* Thumbnail matching Image 6 */}
                    <Box
                      sx={{
                        height: 180,
                        backgroundColor: "#f8fafc",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        p: 2,
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      {card.image ? (
                        <CardMedia
                          component="img"
                          image={card.image}
                          alt={card.name}
                          sx={{
                            maxHeight: 150,
                            maxWidth: 150,
                            objectFit: "contain",
                          }}
                        />
                      ) : (
                        <Box
                          sx={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: "#f1f5f9",
                            borderRadius: "8px",
                            color: "#94a3b8",
                            fontSize: "14px",
                            fontWeight: 500,
                          }}
                        >
                          No Image
                        </Box>
                      )}
                    </Box>

                    {/* Card Content */}
                    <CardContent sx={{ flexGrow: 1, p: 2 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 700,
                          color: "#1e293b",
                          fontSize: "15px",
                        }}
                      >
                        {card.className} - {card.name}
                      </Typography>
                    </CardContent>

                    <Divider sx={{ borderColor: "#f1f5f9" }} />

                    {/* Footer Actions: "Open" & 3-dots */}
                    <CardActions
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        px: 2,
                        py: 1,
                      }}
                    >
                      <Button
                        size="small"
                        onClick={() => handleOpenSubject(card)}
                        sx={{
                          textTransform: "none",
                          color: "#2563eb",
                          fontWeight: 600,
                          fontSize: "14px",
                        }}
                      >
                        Open
                      </Button>
                      <IconButton
                        size="small"
                        aria-label={`More actions for ${card.className} - ${card.name}`}
                        onClick={(e) => {
                          setMenuCard(card);
                          setMenuAnchor(e.currentTarget);
                        }}
                        sx={{ color: "#94a3b8" }}
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={closeMenu}
          >
            <MenuItem onClick={handleViewDetails}>View Details</MenuItem>
            <MenuItem onClick={handleExport} disabled={Boolean(exporting)}>
              Export Curriculum
            </MenuItem>
          </Menu>

          <SubjectDetailsDialog subject={detailsCard} onClose={() => setDetailsCard(null)} />

          <Snackbar open={Boolean(exporting)} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
            <Alert severity="info" icon={<CircularProgress size={18} />}>
              Exporting {exporting?.name}
              {exporting?.loaded ? ` (${(exporting.loaded / 1048576).toFixed(1)} MB)` : ""}…
            </Alert>
          </Snackbar>

          <Snackbar
            open={Boolean(toast) && !exporting}
            autoHideDuration={toast?.severity === "error" ? null : 5000}
            onClose={() => setToast(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          >
            {toast ? (
              <Alert severity={toast.severity} onClose={() => setToast(null)}>
                {toast.message}
              </Alert>
            ) : (
              <span />
            )}
          </Snackbar>
        </Box>
      ) : (
        /* Drill-down View: Topics, Subtopics, Deep Topics, Simulation, Practice Questions */
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={handleBackToGrid}
              sx={{
                textTransform: "none",
                borderRadius: "8px",
                borderColor: "#cbd5e1",
                color: "#475569",
              }}
            >
              Back to All Classes &amp; Subjects
            </Button>
            <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
              {selectedSubject.className} &mdash; {selectedSubject.name}
            </Typography>
          </Box>

          {/* Drilldown Columns */}
          <Box sx={{ display: "flex", gap: 2, overflowX: "auto", pb: 2 }}>
            {/* Topics Column */}
            <Card sx={{ minWidth: 260, flex: 1, borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <Box sx={{ p: 2, borderBottom: "1px solid #f1f5f9" }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
                  Topics ({drillTopics.length})
                </Typography>
              </Box>
              <Box sx={{ p: 1, maxHeight: 350, overflowY: "auto" }}>
                {drillTopics.map((top) => {
                  const isSel = selectedTopic?.id === top.id;
                  return (
                    <Box
                      key={top.id}
                      onClick={() => handleSelectTopic(top)}
                      sx={{
                        p: 1.5,
                        borderRadius: "8px",
                        cursor: "pointer",
                        mb: 1,
                        backgroundColor: isSel ? "#e0f2fe" : "#f8fafc",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        "&:hover": { backgroundColor: isSel ? "#bae6fd" : "#f1f5f9" },
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: isSel ? 600 : 400,
                          color: isSel ? "#0369a1" : "#1e293b",
                        }}
                      >
                        {top.name}
                      </Typography>
                      {isSel && <ArrowForwardIosIcon sx={{ fontSize: 12, color: "#0284c7" }} />}
                    </Box>
                  );
                })}
              </Box>
            </Card>

            {/* Subtopics Column */}
            {selectedTopic && (
              <Card sx={{ minWidth: 260, flex: 1, borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <Box sx={{ p: 2, borderBottom: "1px solid #f1f5f9" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
                    Subtopics ({drillSubtopics.length})
                  </Typography>
                </Box>
                <Box sx={{ p: 1, maxHeight: 350, overflowY: "auto" }}>
                  {drillSubtopics.map((st) => {
                    const isSel = selectedSubtopic?.id === st.id;
                    return (
                      <Box
                        key={st.id}
                        onClick={() => handleSelectSubtopic(st)}
                        sx={{
                          p: 1.5,
                          borderRadius: "8px",
                          cursor: "pointer",
                          mb: 1,
                          backgroundColor: isSel ? "#e0f2fe" : "#f8fafc",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          "&:hover": { backgroundColor: isSel ? "#bae6fd" : "#f1f5f9" },
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: isSel ? 600 : 400,
                            color: isSel ? "#0369a1" : "#1e293b",
                          }}
                        >
                          {st.name}
                        </Typography>
                        {isSel && <ArrowForwardIosIcon sx={{ fontSize: 12, color: "#0284c7" }} />}
                      </Box>
                    );
                  })}
                </Box>
              </Card>
            )}

            {/* Deep Topics Column */}
            {selectedSubtopic && (
              <Card sx={{ minWidth: 280, flex: 1, borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <Box sx={{ p: 2, borderBottom: "1px solid #f1f5f9" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
                    Deep Topics ({drillDeepTopics.length})
                  </Typography>
                </Box>
                <Box sx={{ p: 1, maxHeight: 350, overflowY: "auto" }}>
                  {drillDeepTopics.map((dt) => {
                    const isSel = selectedDeepTopic?.id === dt.id;
                    return (
                      <Box
                        key={dt.id}
                        onClick={() => handleSelectDeepTopic(dt)}
                        sx={{
                          p: 1.5,
                          borderRadius: "8px",
                          cursor: "pointer",
                          mb: 1,
                          backgroundColor: isSel ? "#e0f2fe" : "#f8fafc",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          "&:hover": { backgroundColor: isSel ? "#bae6fd" : "#f1f5f9" },
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          {dt.simulation_url && (
                            <PlayCircleOutlineIcon sx={{ fontSize: 16, color: "#10b981" }} />
                          )}
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: isSel ? 600 : 400,
                              color: isSel ? "#0369a1" : "#1e293b",
                            }}
                          >
                            {dt.name}
                          </Typography>
                        </Box>
                        {isSel && <ArrowForwardIosIcon sx={{ fontSize: 12, color: "#0284c7" }} />}
                      </Box>
                    );
                  })}
                </Box>
              </Card>
            )}
          </Box>

          {/* Deep Topic details & Questions */}
          {selectedDeepTopic && (
            <Paper sx={{ mt: 3, p: 3, borderRadius: "14px", border: "1px solid #e2e8f0" }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e1b4b", mb: 1 }}>
                {selectedDeepTopic.name}
              </Typography>
              {selectedDeepTopic.simulation_url && (
                <Box sx={{ mb: 2, p: 1.5, backgroundColor: "#f0fdf4", borderRadius: "8px", display: "inline-flex", alignItems: "center", gap: 1 }}>
                  <PlayCircleOutlineIcon sx={{ color: "#16a34a" }} />
                  <Typography variant="body2" sx={{ color: "#15803d", fontWeight: 600 }}>
                    Simulation Available: {selectedDeepTopic.simulation_url}
                  </Typography>
                </Box>
              )}

              <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1.5 }}>
                Practice Questions ({drillQuestions.length})
              </Typography>
              <Grid container spacing={2}>
                {drillQuestions.map((q, idx) => (
                  <Grid item xs={12} md={6} key={q.id || idx}>
                    <Card sx={{ p: 2, borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                      <Chip
                        label={q.difficulty_level || "medium"}
                        size="small"
                        sx={{
                          mb: 1,
                          backgroundColor: q.difficulty_level === "easy" ? "#dcfce7" : "#ffedd5",
                          color: q.difficulty_level === "easy" ? "#15803d" : "#c2410c",
                          fontWeight: 600,
                        }}
                      />
                      <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
                        {q.question}
                      </Typography>
                      {Array.isArray(q.options) &&
                        q.options.map((opt, oIdx) => (
                          <Typography key={oIdx} variant="body2" sx={{ color: "#475569", pl: 1, mb: 0.5 }}>
                            &bull; {opt}
                          </Typography>
                        ))}
                      <Typography variant="body2" sx={{ mt: 1, color: "#059669", fontWeight: 700 }}>
                        Answer: {q.answer}
                      </Typography>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          )}
        </Box>
      )}
    </Box>
  );
};

export default PalioManagementPage;
