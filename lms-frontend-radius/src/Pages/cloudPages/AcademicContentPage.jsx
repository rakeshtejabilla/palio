import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  Card,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Breadcrumbs,
  Snackbar,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CloseIcon from "@mui/icons-material/Close";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import CodeIcon from "@mui/icons-material/Code";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import SubjectPdfDialog from "./SubjectPdfDialog";
import BulkDeleteDialog from "./BulkDeleteDialog";

import {
  getCloudClassesAPI,
  getCloudSubjectsAPI,
  getCloudTopicsAPI,
  getCloudSubTopicsAPI,
  getCloudDeepTopicsAPI,
  getCloudPracticeQuestionsAPI,
  createCloudClassAPI,
  createCloudSubjectAPI,
  createCloudTopicAPI,
  createCloudSubTopicAPI,
  createCloudDeepTopicAPI,
  createCloudPracticeQuestionAPI,
  updateCloudClassAPI,
  updateCloudSubjectAPI,
  updateCloudTopicAPI,
  updateCloudSubTopicAPI,
  updateCloudDeepTopicAPI,
  deleteCloudClassAPI,
  deleteCloudSubjectAPI,
  deleteCloudTopicAPI,
  deleteCloudSubTopicAPI,
  deleteCloudDeepTopicAPI,
  deleteCloudPracticeQuestionAPI,
  deleteCloudPracticeQuestionsAPI,
  uploadCloudSimulationAPI,
  deleteCloudSimulationAPI,
} from "../../service/services/cloud/curriculumService";

const AcademicContentPage = () => {
  // Master Hierarchy Selections (Classes -> Subjects -> Topics -> Subtopics -> Deep Topics)
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedSubtopic, setSelectedSubtopic] = useState(null);
  const [selectedDeepTopic, setSelectedDeepTopic] = useState(null);

  // Data lists
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [subtopics, setSubtopics] = useState([]);
  const [deepTopics, setDeepTopics] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [selectingQuestions, setSelectingQuestions] = useState(false); // shows the checkboxes
  const [checkedQuestionIds, setCheckedQuestionIds] = useState([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const shownDeepTopicIdRef = useRef(null);

  // Loaders & feedback
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });

  // Dialogs
  const [addDialog, setAddDialog] = useState({ open: false, type: "", title: "", parentId: null });
  const [addInput, setAddInput] = useState({ name: "", simulationUrl: "" });
  const [editDialog, setEditDialog] = useState({ open: false, type: "", id: null, name: "" });
  const [questionDialog, setQuestionDialog] = useState(false);
  const [questionInput, setQuestionInput] = useState({
    question: "",
    options: ["", "", "", ""],
    answer: "",
    difficulty_level: "medium",
  });

  // Simulation / Video Upload & Preview
  const [uploadSimTarget, setUploadSimTarget] = useState(null); // Deep topic to upload simulation/video for
  const [simFile, setSimFile] = useState(null);
  const [simUploading, setSimUploading] = useState(false);
  const [pdfSubject, setPdfSubject] = useState(null); // Subject whose PDF dialog is open
  const [previewSim, setPreviewSim] = useState(null); // Deep topic whose simulation/video to preview

  useEffect(() => {
    initData();
  }, []);

  const initData = async () => {
    try {
      setLoading(true);
      const classesRes = await getCloudClassesAPI();
      const classList = classesRes?.data?.cloudClasses || [];
      setClasses(classList);

      if (classList.length > 0) {
        handleSelectClass(classList[0]);
      }
    } catch (err) {
      console.error("Error initializing academic data:", err);
      setToast({ open: true, message: "Failed to load classes: " + err.message, severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectClass = async (cls) => {
    setSelectedClass(cls);
    setSelectedSubject(null);
    setSelectedTopic(null);
    setSelectedSubtopic(null);
    setSelectedDeepTopic(null);
    setTopics([]);
    setSubtopics([]);
    setDeepTopics([]);
    setQuestions([]);

    try {
      const res = await getCloudSubjectsAPI(cls.id);
      const subList = res?.data?.cloudSubjects || [];
      setSubjects(subList);
      if (subList.length > 0) {
        handleSelectSubject(subList[0]);
      }
    } catch (err) {
      console.error("Error loading subjects:", err);
    }
  };

  const handleSelectSubject = async (sub) => {
    setSelectedSubject(sub);
    setSelectedTopic(null);
    setSelectedSubtopic(null);
    setSelectedDeepTopic(null);
    setSubtopics([]);
    setDeepTopics([]);
    setQuestions([]);

    try {
      const res = await getCloudTopicsAPI(sub.id);
      const topList = res?.data?.cloudTopics || [];
      setTopics(topList);
      if (topList.length > 0) {
        handleSelectTopic(topList[0]);
      }
    } catch (err) {
      console.error("Error loading topics:", err);
    }
  };

  const handleSelectTopic = async (top) => {
    setSelectedTopic(top);
    setSelectedSubtopic(null);
    setSelectedDeepTopic(null);
    setDeepTopics([]);
    setQuestions([]);

    try {
      const res = await getCloudSubTopicsAPI(top.id);
      const subtopList = res?.data?.cloudSubTopics || [];
      setSubtopics(subtopList);
      if (subtopList.length > 0) {
        handleSelectSubtopic(subtopList[0]);
      }
    } catch (err) {
      console.error("Error loading subtopics:", err);
    }
  };

  const handleSelectSubtopic = async (subtop) => {
    setSelectedSubtopic(subtop);
    setSelectedDeepTopic(null);
    setQuestions([]);

    try {
      const res = await getCloudDeepTopicsAPI(subtop.id);
      const dtList = res?.data?.cloudDeepTopics || [];
      setDeepTopics(dtList);
      if (dtList.length > 0) {
        handleSelectDeepTopic(dtList[0]);
      }
    } catch (err) {
      console.error("Error loading deep topics:", err);
    }
  };

  const handleSelectDeepTopic = async (dt) => {
    setSelectedDeepTopic(dt);
    // Never show (or select) the questions of the previous deeper topic here
    if (shownDeepTopicIdRef.current !== dt.id) setQuestions([]);
    shownDeepTopicIdRef.current = dt.id;
    stopSelectingQuestions();

    try {
      const res = await getCloudPracticeQuestionsAPI(dt.id);
      if (shownDeepTopicIdRef.current !== dt.id) return;
      setQuestions(res?.data?.cloudPracticeQuestions || []);
    } catch (err) {
      console.error("Error loading questions:", err);
    }
  };

  // Helper: Format simulation / video URL
  const getFullSimulationUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    const baseUrl = import.meta.env.VITE_LLM_BACKEND_FETCH_BASE_URL || "http://localhost:3502";
    return `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  // Helper: Check if URL represents a video file
  const isVideoUrl = (url) => {
    if (!url) return false;
    const lower = url.toLowerCase();
    return (
      lower.includes("/uploads/videos/") ||
      lower.endsWith(".mp4") ||
      lower.endsWith(".webm") ||
      lower.endsWith(".ogg") ||
      lower.endsWith(".mov") ||
      lower.endsWith(".mkv")
    );
  };

  // Simulation / Video Upload Submission (Single HTML or Video file)
  const handleUploadSimulation = async () => {
    if (!uploadSimTarget || !simFile) {
      setToast({ open: true, message: "Please select an HTML or video file to upload.", severity: "warning" });
      return;
    }
    try {
      setSimUploading(true);
      const res = await uploadCloudSimulationAPI(uploadSimTarget.id, simFile);
      const updatedUrl = res.simulation_url;

      // Update deepTopics list immediately
      setDeepTopics((prev) =>
        prev.map((dt) =>
          Number(dt.id) === Number(uploadSimTarget.id)
            ? { ...dt, simulation_url: updatedUrl }
            : dt
        )
      );

      // If selected deep topic is this one, update it as well
      if (selectedDeepTopic && Number(selectedDeepTopic.id) === Number(uploadSimTarget.id)) {
        setSelectedDeepTopic((prev) => ({ ...prev, simulation_url: updatedUrl }));
      }

      const fileTypeLabel = res.file_type === "video" ? "Video" : "Simulation (HTML)";
      setToast({
        open: true,
        message: `${fileTypeLabel} successfully uploaded and attached to ${uploadSimTarget.name}!`,
        severity: "success",
      });
      setUploadSimTarget(null);
      setSimFile(null);
    } catch (err) {
      console.error("Upload error:", err);
      setToast({
        open: true,
        message: `Failed to upload file: ${err.message || err}`,
        severity: "error",
      });
    } finally {
      setSimUploading(false);
    }
  };

  // Delete Simulation / Video
  const handleDeleteSimulation = async (dt) => {
    if (!dt) return;
    const isVideo = isVideoUrl(dt.simulation_url);
    const itemLabel = isVideo ? "video" : "simulation";

    if (!window.confirm(`Are you sure you want to remove the ${itemLabel} from "${dt.name}"?`)) {
      return;
    }

    try {
      // 1. Call delete API — pass simulation_url so backend can delete the actual file
      await deleteCloudSimulationAPI(dt.id, dt.simulation_url);

      // 2. Update state in deepTopics
      setDeepTopics((prev) =>
        prev.map((item) =>
          Number(item.id) === Number(dt.id)
            ? { ...item, simulation_url: null }
            : item
        )
      );

      if (selectedDeepTopic && Number(selectedDeepTopic.id) === Number(dt.id)) {
        setSelectedDeepTopic((prev) => ({ ...prev, simulation_url: null }));
      }

      if (previewSim && Number(previewSim.id) === Number(dt.id)) {
        setPreviewSim(null);
      }

      setToast({
        open: true,
        message: `${itemLabel.charAt(0).toUpperCase() + itemLabel.slice(1)} removed successfully!`,
        severity: "success",
      });
    } catch (err) {
      console.warn("Delete API failed, trying direct update fallback:", err);
      // Fallback: update simulation_url to null via GraphQL update
      try {
        await updateCloudDeepTopicAPI(dt.id, dt.name, "");
        setDeepTopics((prev) =>
          prev.map((item) =>
            Number(item.id) === Number(dt.id)
              ? { ...item, simulation_url: null }
              : item
          )
        );
        if (selectedDeepTopic && Number(selectedDeepTopic.id) === Number(dt.id)) {
          setSelectedDeepTopic((prev) => ({ ...prev, simulation_url: null }));
        }
        if (previewSim && Number(previewSim.id) === Number(dt.id)) {
          setPreviewSim(null);
        }
        setToast({
          open: true,
          message: `${itemLabel.charAt(0).toUpperCase() + itemLabel.slice(1)} removed successfully!`,
          severity: "success",
        });
      } catch (fallbackErr) {
        setToast({
          open: true,
          message: `Failed to remove ${itemLabel}: ${fallbackErr.message || fallbackErr}`,
          severity: "error",
        });
      }
    }
  };

  // Generic Add Handler
  const handleOpenAdd = (type, parentId, title) => {
    setAddDialog({ open: true, type, parentId, title });
    setAddInput({ name: "", simulationUrl: "" });
  };

  const handleSaveAdd = async () => {
    try {
      const { type, parentId } = addDialog;
      const { name, simulationUrl } = addInput;
      if (!name.trim()) return;

      if (type === "class") {
        await createCloudClassAPI(name);
        const res = await getCloudClassesAPI();
        const updatedClasses = res?.data?.cloudClasses || [];
        setClasses(updatedClasses);
        const newlyCreated = updatedClasses.find((c) => c.name.toLowerCase() === name.trim().toLowerCase());
        if (newlyCreated) handleSelectClass(newlyCreated);
      } else if (type === "subject") {
        await createCloudSubjectAPI(parentId, name);
        const res = await getCloudSubjectsAPI(parentId);
        const updatedSubs = res?.data?.cloudSubjects || [];
        setSubjects(updatedSubs);
        const newlyCreated = updatedSubs.find((s) => s.name.toLowerCase() === name.trim().toLowerCase());
        if (newlyCreated) handleSelectSubject(newlyCreated);
      } else if (type === "topic") {
        await createCloudTopicAPI(parentId, name);
        const res = await getCloudTopicsAPI(parentId);
        const updatedTops = res?.data?.cloudTopics || [];
        setTopics(updatedTops);
        const newlyCreated = updatedTops.find((t) => t.name.toLowerCase() === name.trim().toLowerCase());
        if (newlyCreated) handleSelectTopic(newlyCreated);
      } else if (type === "subtopic") {
        await createCloudSubTopicAPI(parentId, name);
        const res = await getCloudSubTopicsAPI(parentId);
        const updatedSubtops = res?.data?.cloudSubTopics || [];
        setSubtopics(updatedSubtops);
        const newlyCreated = updatedSubtops.find((st) => st.name.toLowerCase() === name.trim().toLowerCase());
        if (newlyCreated) handleSelectSubtopic(newlyCreated);
      } else if (type === "deepTopic") {
        await createCloudDeepTopicAPI(parentId, name, simulationUrl);
        const res = await getCloudDeepTopicsAPI(parentId);
        const updatedDts = res?.data?.cloudDeepTopics || [];
        setDeepTopics(updatedDts);
        const newlyCreated = updatedDts.find((dt) => dt.name.toLowerCase() === name.trim().toLowerCase());
        if (newlyCreated) handleSelectDeepTopic(newlyCreated);
      }

      setAddDialog({ open: false, type: "", title: "", parentId: null });
      setToast({ open: true, message: `Successfully added ${name}`, severity: "success" });
    } catch (err) {
      setToast({ open: true, message: `Error adding item: ${err.message || err}`, severity: "error" });
    }
  };

  // Generic Edit Handler
  const handleOpenEdit = (type, id, currentName) => {
    setEditDialog({ open: true, type, id, name: currentName });
  };

  const handleSaveEdit = async () => {
    try {
      const { type, id, name } = editDialog;
      if (!name.trim()) return;

      if (type === "class") {
        await updateCloudClassAPI(id, name);
        const res = await getCloudClassesAPI();
        setClasses(res?.data?.cloudClasses || []);
        if (selectedClass && Number(selectedClass.id) === Number(id)) {
          setSelectedClass((prev) => ({ ...prev, name }));
        }
      } else if (type === "subject") {
        await updateCloudSubjectAPI(id, name);
        if (selectedClass) {
          const res = await getCloudSubjectsAPI(selectedClass.id);
          setSubjects(res?.data?.cloudSubjects || []);
        }
        if (selectedSubject && Number(selectedSubject.id) === Number(id)) {
          setSelectedSubject((prev) => ({ ...prev, name }));
        }
      } else if (type === "topic") {
        await updateCloudTopicAPI(id, name);
        if (selectedSubject) {
          const res = await getCloudTopicsAPI(selectedSubject.id);
          setTopics(res?.data?.cloudTopics || []);
        }
        if (selectedTopic && Number(selectedTopic.id) === Number(id)) {
          setSelectedTopic((prev) => ({ ...prev, name }));
        }
      } else if (type === "subtopic") {
        await updateCloudSubTopicAPI(id, name);
        if (selectedTopic) {
          const res = await getCloudSubTopicsAPI(selectedTopic.id);
          setSubtopics(res?.data?.cloudSubTopics || []);
        }
        if (selectedSubtopic && Number(selectedSubtopic.id) === Number(id)) {
          setSelectedSubtopic((prev) => ({ ...prev, name }));
        }
      } else if (type === "deepTopic") {
        await updateCloudDeepTopicAPI(id, name);
        if (selectedSubtopic) {
          const res = await getCloudDeepTopicsAPI(selectedSubtopic.id);
          setDeepTopics(res?.data?.cloudDeepTopics || []);
        }
        if (selectedDeepTopic && Number(selectedDeepTopic.id) === Number(id)) {
          setSelectedDeepTopic((prev) => ({ ...prev, name }));
        }
      }

      setEditDialog({ open: false, type: "", id: null, name: "" });
      setToast({ open: true, message: "Successfully updated", severity: "success" });
    } catch (err) {
      setToast({ open: true, message: `Error updating: ${err.message || err}`, severity: "error" });
    }
  };

  // Generic Delete Handler
  const handleDeleteItem = async (type, id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      if (type === "class") {
        await deleteCloudClassAPI(id);
        const res = await getCloudClassesAPI();
        const updated = res?.data?.cloudClasses || [];
        setClasses(updated);
        if (selectedClass && Number(selectedClass.id) === Number(id)) {
          if (updated.length > 0) handleSelectClass(updated[0]);
          else setSelectedClass(null);
        }
      } else if (type === "subject") {
        await deleteCloudSubjectAPI(id);
        if (selectedClass) {
          const res = await getCloudSubjectsAPI(selectedClass.id);
          const updated = res?.data?.cloudSubjects || [];
          setSubjects(updated);
          if (selectedSubject && Number(selectedSubject.id) === Number(id)) {
            if (updated.length > 0) handleSelectSubject(updated[0]);
            else setSelectedSubject(null);
          }
        }
      } else if (type === "topic") {
        await deleteCloudTopicAPI(id);
        if (selectedSubject) {
          const res = await getCloudTopicsAPI(selectedSubject.id);
          const updated = res?.data?.cloudTopics || [];
          setTopics(updated);
          if (selectedTopic && Number(selectedTopic.id) === Number(id)) {
            if (updated.length > 0) handleSelectTopic(updated[0]);
            else setSelectedTopic(null);
          }
        }
      } else if (type === "subtopic") {
        await deleteCloudSubTopicAPI(id);
        if (selectedTopic) {
          const res = await getCloudSubTopicsAPI(selectedTopic.id);
          const updated = res?.data?.cloudSubTopics || [];
          setSubtopics(updated);
          if (selectedSubtopic && Number(selectedSubtopic.id) === Number(id)) {
            if (updated.length > 0) handleSelectSubtopic(updated[0]);
            else setSelectedSubtopic(null);
          }
        }
      } else if (type === "deepTopic") {
        await deleteCloudDeepTopicAPI(id);
        if (selectedSubtopic) {
          const res = await getCloudDeepTopicsAPI(selectedSubtopic.id);
          const updated = res?.data?.cloudDeepTopics || [];
          setDeepTopics(updated);
          if (selectedDeepTopic && Number(selectedDeepTopic.id) === Number(id)) {
            if (updated.length > 0) handleSelectDeepTopic(updated[0]);
            else setSelectedDeepTopic(null);
          }
        }
      } else if (type === "question") {
        await deleteCloudPracticeQuestionAPI(id);
        if (selectedDeepTopic) handleSelectDeepTopic(selectedDeepTopic);
      }
      setToast({ open: true, message: "Item deleted successfully", severity: "success" });
    } catch (err) {
      setToast({ open: true, message: `Error deleting: ${err.message || err}`, severity: "error" });
    }
  };

  // Select several questions and delete them together
  const checkedQuestions = questions.filter((q) => checkedQuestionIds.includes(q.id));

  const stopSelectingQuestions = () => {
    setSelectingQuestions(false);
    setCheckedQuestionIds([]);
  };

  const toggleQuestion = (id) =>
    setCheckedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const handleDeleteCheckedQuestions = async () => {
    try {
      const count = await deleteCloudPracticeQuestionsAPI(checkedQuestions.map((q) => q.id));
      setToast({ open: true, message: `${count} question(s) deleted`, severity: "success" });
      handleSelectDeepTopic(selectedDeepTopic);
    } catch (err) {
      setToast({ open: true, message: `Error deleting: ${err.message || err}`, severity: "error" });
    } finally {
      setBulkDeleteOpen(false);
    }
  };

  // Add Question Handler
  const handleSaveQuestion = async () => {
    if (!selectedDeepTopic) return;
    try {
      await createCloudPracticeQuestionAPI({
        deep_topic_id: selectedDeepTopic.id,
        question: questionInput.question,
        options: questionInput.options.filter((o) => o.trim() !== ""),
        answer: questionInput.answer,
        difficulty_level: questionInput.difficulty_level,
      });
      setQuestionDialog(false);
      setQuestionInput({
        question: "",
        options: ["", "", "", ""],
        answer: "",
        difficulty_level: "medium",
      });
      handleSelectDeepTopic(selectedDeepTopic);
      setToast({ open: true, message: "Question created successfully", severity: "success" });
    } catch (err) {
      setToast({ open: true, message: `Failed to create question: ${err.message || err}`, severity: "error" });
    }
  };

  return (
    <Box sx={{ p: 3, backgroundColor: "#f8fafc", minHeight: "100vh" }}>
      {/* Header */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
          Academic Content Management
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
          Manage the master academic hierarchy: Class &rarr; Subject &rarr; Topic &rarr; Subtopic &rarr; Deep Topic &rarr; Practice Questions
        </Typography>

        {/* Breadcrumb Path */}
        <Breadcrumbs
          separator="/"
          sx={{
            mt: 1.5,
            fontSize: "13px",
            color: "#6366f1",
            fontWeight: 500,
          }}
        >
          <Typography sx={{ fontSize: "13px", color: selectedClass ? "#4338ca" : "#94a3b8", fontWeight: selectedClass ? 600 : 400 }}>
            {selectedClass?.name || "Select Class"}
          </Typography>
          {selectedSubject && (
            <Typography sx={{ fontSize: "13px", color: "#4338ca", fontWeight: 600 }}>
              {selectedSubject.name}
            </Typography>
          )}
          {selectedTopic && (
            <Typography sx={{ fontSize: "13px", color: "#4338ca" }}>
              {selectedTopic.name}
            </Typography>
          )}
          {selectedSubtopic && (
            <Typography sx={{ fontSize: "13px", color: "#4338ca" }}>
              {selectedSubtopic.name}
            </Typography>
          )}
          {selectedDeepTopic && (
            <Typography sx={{ fontSize: "13px", color: "#4338ca", fontWeight: 700 }}>
              {selectedDeepTopic.name}
            </Typography>
          )}
        </Breadcrumbs>
      </Box>

      {/* 5 Cascading Columns Side-by-Side (Classes, Subjects, Topics, Subtopics, Deep Topics) */}
      <Box
        sx={{
          display: "flex",
          gap: 1.5,
          overflowX: "auto",
          pb: 2,
          minHeight: "360px",
        }}
      >
        {/* Column 1: Classes */}
        <Card
          sx={{
            minWidth: 220,
            flex: "1 1 0",
            borderRadius: "12px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            border: "1px solid #e2e8f0",
          }}
        >
          <Box
            sx={{
              p: 1.5,
              borderBottom: "1px solid #f1f5f9",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
              Classes
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={() => handleOpenAdd("class", null, "Add New Class")}
              sx={{
                fontSize: "11px",
                textTransform: "none",
                py: 0.2,
                px: 1,
                borderRadius: "6px",
                borderColor: "#3b82f6",
                color: "#2563eb",
              }}
            >
              + ADD
            </Button>
          </Box>
          <List dense sx={{ maxHeight: 310, overflowY: "auto", p: 0.5 }}>
            {classes.length === 0 ? (
              <Typography variant="caption" sx={{ p: 2, display: "block", color: "#94a3b8", textAlign: "center" }}>
                No classes defined yet.
              </Typography>
            ) : (
              classes.map((cls) => {
                const isSelected = selectedClass && Number(selectedClass.id) === Number(cls.id);
                return (
                  <ListItem
                    key={cls.id}
                    disablePadding
                    sx={{
                      borderRadius: "8px",
                      mb: 0.5,
                      backgroundColor: isSelected ? "#e0f2fe" : "transparent",
                      border: isSelected ? "1px solid #bae6fd" : "1px solid transparent",
                      "&:hover": { backgroundColor: isSelected ? "#bae6fd" : "#f1f5f9" },
                      overflow: "hidden",
                    }}
                  >
                    <ListItemButton
                      onClick={() => handleSelectClass(cls)}
                      sx={{
                        py: 0.7,
                        px: 1.2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        width: "100%",
                      }}
                    >
                      <Typography
                        noWrap
                        title={cls.name}
                        sx={{
                          fontSize: "13px",
                          fontWeight: isSelected ? 600 : 400,
                          color: isSelected ? "#0369a1" : "#1e293b",
                          flex: 1,
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {cls.name}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.2, flexShrink: 0 }}>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit("class", cls.id, cls.name);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <EditOutlinedIcon sx={{ fontSize: 14, color: "#64748b" }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteItem("class", cls.id);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 14, color: "#ef4444" }} />
                        </IconButton>
                        <ArrowForwardIosIcon
                          sx={{ fontSize: 11, color: isSelected ? "#0284c7" : "#cbd5e1", ml: 0.2 }}
                        />
                      </Box>
                    </ListItemButton>
                  </ListItem>
                );
              })
            )}
          </List>
        </Card>

        {/* Column 2: Subjects */}
        <Card
          sx={{
            minWidth: 220,
            flex: "1 1 0",
            borderRadius: "12px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            border: "1px solid #e2e8f0",
          }}
        >
          <Box
            sx={{
              p: 1.5,
              borderBottom: "1px solid #f1f5f9",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
              Subjects
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={() => {
                if (!selectedClass) {
                  setToast({ open: true, message: "Please select a Class first", severity: "warning" });
                  return;
                }
                handleOpenAdd("subject", selectedClass.id, `Add New Subject for ${selectedClass.name}`);
              }}
              sx={{
                fontSize: "11px",
                textTransform: "none",
                py: 0.2,
                px: 1,
                borderRadius: "6px",
                borderColor: "#3b82f6",
                color: "#2563eb",
              }}
            >
              + ADD
            </Button>
          </Box>
          <List dense sx={{ maxHeight: 310, overflowY: "auto", p: 0.5 }}>
            {subjects.length === 0 ? (
              <Typography variant="caption" sx={{ p: 2, display: "block", color: "#94a3b8", textAlign: "center" }}>
                {selectedClass ? "No subjects in this class." : "Select a Class."}
              </Typography>
            ) : (
              subjects.map((sub) => {
                const isSelected = selectedSubject && Number(selectedSubject.id) === Number(sub.id);
                return (
                  <ListItem
                    key={sub.id}
                    disablePadding
                    sx={{
                      borderRadius: "8px",
                      mb: 0.5,
                      backgroundColor: isSelected ? "#e0f2fe" : "transparent",
                      border: isSelected ? "1px solid #bae6fd" : "1px solid transparent",
                      "&:hover": { backgroundColor: isSelected ? "#bae6fd" : "#f1f5f9" },
                      overflow: "hidden",
                    }}
                  >
                    <ListItemButton
                      onClick={() => handleSelectSubject(sub)}
                      sx={{
                        py: 0.7,
                        px: 1.2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        width: "100%",
                      }}
                    >
                      <Typography
                        noWrap
                        title={sub.name}
                        sx={{
                          fontSize: "13px",
                          fontWeight: isSelected ? 600 : 400,
                          color: isSelected ? "#0369a1" : "#1e293b",
                          flex: 1,
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {sub.name}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.2, flexShrink: 0 }}>
                        <Tooltip title={sub.pdf_url ? "Subject PDF added (view / replace)" : "No subject PDF. Click to upload"} arrow>
                          <IconButton
                            size="small"
                            aria-label={sub.pdf_url ? `PDF of ${sub.name}` : `Upload PDF for ${sub.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setPdfSubject(sub);
                            }}
                            sx={{
                              p: 0.4,
                              color: sub.pdf_url ? "#10b981" : "#ef4444",
                              "&:hover": { backgroundColor: sub.pdf_url ? "#d1fae5" : "#fee2e2" },
                            }}
                          >
                            <PictureAsPdfOutlinedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit("subject", sub.id, sub.name);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <EditOutlinedIcon sx={{ fontSize: 14, color: "#64748b" }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteItem("subject", sub.id);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 14, color: "#ef4444" }} />
                        </IconButton>
                        <ArrowForwardIosIcon
                          sx={{ fontSize: 11, color: isSelected ? "#0284c7" : "#cbd5e1", ml: 0.2 }}
                        />
                      </Box>
                    </ListItemButton>
                  </ListItem>
                );
              })
            )}
          </List>
        </Card>

        {/* Column 3: Topics */}
        <Card
          sx={{
            minWidth: 220,
            flex: "1 1 0",
            borderRadius: "12px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            border: "1px solid #e2e8f0",
          }}
        >
          <Box
            sx={{
              p: 1.5,
              borderBottom: "1px solid #f1f5f9",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
              Topics
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={() => {
                if (!selectedSubject) {
                  setToast({ open: true, message: "Select a Subject first", severity: "warning" });
                  return;
                }
                handleOpenAdd("topic", selectedSubject.id, `Add New Topic for ${selectedSubject.name}`);
              }}
              sx={{
                fontSize: "11px",
                textTransform: "none",
                py: 0.2,
                px: 1,
                borderRadius: "6px",
              }}
            >
              + ADD
            </Button>
          </Box>
          <List dense sx={{ maxHeight: 310, overflowY: "auto", p: 0.5 }}>
            {topics.length === 0 ? (
              <Typography variant="caption" sx={{ p: 2, display: "block", color: "#94a3b8", textAlign: "center" }}>
                {selectedSubject ? "No topics in this subject." : "Select a Subject."}
              </Typography>
            ) : (
              topics.map((top) => {
                const isSelected = selectedTopic && Number(selectedTopic.id) === Number(top.id);
                return (
                  <ListItem
                    key={top.id}
                    disablePadding
                    sx={{
                      borderRadius: "8px",
                      mb: 0.5,
                      backgroundColor: isSelected ? "#e0f2fe" : "transparent",
                      border: isSelected ? "1px solid #bae6fd" : "1px solid transparent",
                      "&:hover": { backgroundColor: isSelected ? "#bae6fd" : "#f1f5f9" },
                      overflow: "hidden",
                    }}
                  >
                    <ListItemButton
                      onClick={() => handleSelectTopic(top)}
                      sx={{
                        py: 0.7,
                        px: 1.2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        width: "100%",
                      }}
                    >
                      <Typography
                        noWrap
                        title={top.name}
                        sx={{
                          fontSize: "13px",
                          fontWeight: isSelected ? 600 : 400,
                          color: isSelected ? "#0369a1" : "#1e293b",
                          flex: 1,
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {top.name}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.2, flexShrink: 0 }}>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit("topic", top.id, top.name);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <EditOutlinedIcon sx={{ fontSize: 14, color: "#64748b" }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteItem("topic", top.id);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 14, color: "#ef4444" }} />
                        </IconButton>
                        <ArrowForwardIosIcon
                          sx={{ fontSize: 11, color: isSelected ? "#0284c7" : "#cbd5e1", ml: 0.2 }}
                        />
                      </Box>
                    </ListItemButton>
                  </ListItem>
                );
              })
            )}
          </List>
        </Card>

        {/* Column 4: Subtopics */}
        <Card
          sx={{
            minWidth: 220,
            flex: "1 1 0",
            borderRadius: "12px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            border: "1px solid #e2e8f0",
          }}
        >
          <Box
            sx={{
              p: 1.5,
              borderBottom: "1px solid #f1f5f9",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
              Subtopics
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={() => {
                if (!selectedTopic) {
                  setToast({ open: true, message: "Select a Topic first", severity: "warning" });
                  return;
                }
                handleOpenAdd("subtopic", selectedTopic.id, `Add New Subtopic for ${selectedTopic.name}`);
              }}
              sx={{
                fontSize: "11px",
                textTransform: "none",
                py: 0.2,
                px: 1,
                borderRadius: "6px",
              }}
            >
              + ADD
            </Button>
          </Box>
          <List dense sx={{ maxHeight: 310, overflowY: "auto", p: 0.5 }}>
            {subtopics.length === 0 ? (
              <Typography variant="caption" sx={{ p: 2, display: "block", color: "#94a3b8", textAlign: "center" }}>
                {selectedTopic ? "No subtopics in this topic." : "Select a Topic."}
              </Typography>
            ) : (
              subtopics.map((st) => {
                const isSelected = selectedSubtopic && Number(selectedSubtopic.id) === Number(st.id);
                return (
                  <ListItem
                    key={st.id}
                    disablePadding
                    sx={{
                      borderRadius: "8px",
                      mb: 0.5,
                      backgroundColor: isSelected ? "#e0f2fe" : "transparent",
                      border: isSelected ? "1px solid #bae6fd" : "1px solid transparent",
                      "&:hover": { backgroundColor: isSelected ? "#bae6fd" : "#f1f5f9" },
                      overflow: "hidden",
                    }}
                  >
                    <ListItemButton
                      onClick={() => handleSelectSubtopic(st)}
                      sx={{
                        py: 0.7,
                        px: 1.2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        width: "100%",
                      }}
                    >
                      <Typography
                        noWrap
                        title={st.name}
                        sx={{
                          fontSize: "13px",
                          fontWeight: isSelected ? 600 : 400,
                          color: isSelected ? "#0369a1" : "#1e293b",
                          flex: 1,
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {st.name}
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.2, flexShrink: 0 }}>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit("subtopic", st.id, st.name);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <EditOutlinedIcon sx={{ fontSize: 14, color: "#64748b" }} />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteItem("subtopic", st.id);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 14, color: "#ef4444" }} />
                        </IconButton>
                        <ArrowForwardIosIcon
                          sx={{ fontSize: 11, color: isSelected ? "#0284c7" : "#cbd5e1", ml: 0.2 }}
                        />
                      </Box>
                    </ListItemButton>
                  </ListItem>
                );
              })
            )}
          </List>
        </Card>

        {/* Column 5: Deep Topics with Simulation / Video Play & Delete buttons */}
        <Card
          sx={{
            minWidth: 240,
            flex: "1 1 0",
            borderRadius: "12px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            border: "1px solid #e2e8f0",
          }}
        >
          <Box
            sx={{
              p: 1.5,
              borderBottom: "1px solid #f1f5f9",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
              Deep Topics
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={() => {
                if (!selectedSubtopic) {
                  setToast({ open: true, message: "Select a Subtopic first", severity: "warning" });
                  return;
                }
                handleOpenAdd("deepTopic", selectedSubtopic.id, `Add New Deep Topic for ${selectedSubtopic.name}`);
              }}
              sx={{
                fontSize: "11px",
                textTransform: "none",
                py: 0.2,
                px: 1,
                borderRadius: "6px",
              }}
            >
              + ADD
            </Button>
          </Box>
          <List dense sx={{ maxHeight: 310, overflowY: "auto", p: 0.5 }}>
            {deepTopics.length === 0 ? (
              <Typography variant="caption" sx={{ p: 2, display: "block", color: "#94a3b8", textAlign: "center" }}>
                {selectedSubtopic ? "No deep topics in this subtopic." : "Select a Subtopic."}
              </Typography>
            ) : (
              deepTopics.map((dt) => {
                const isSelected = selectedDeepTopic && Number(selectedDeepTopic.id) === Number(dt.id);
                const hasSimulation = Boolean(dt.simulation_url && dt.simulation_url.trim());
                const isVideo = isVideoUrl(dt.simulation_url);

                return (
                  <ListItem
                    key={dt.id}
                    disablePadding
                    sx={{
                      borderRadius: "8px",
                      mb: 0.5,
                      backgroundColor: isSelected ? "#e0f2fe" : "transparent",
                      border: isSelected ? "1px solid #bae6fd" : "1px solid transparent",
                      "&:hover": { backgroundColor: isSelected ? "#bae6fd" : "#f1f5f9" },
                      overflow: "hidden",
                    }}
                  >
                    <ListItemButton
                      onClick={() => handleSelectDeepTopic(dt)}
                      sx={{
                        py: 0.7,
                        px: 1.2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        width: "100%",
                      }}
                    >
                      {/* Left: Deep Topic Name with clean ellipsis and title tooltip */}
                      <Typography
                        noWrap
                        title={dt.name}
                        sx={{
                          fontSize: "13px",
                          fontWeight: isSelected ? 600 : 400,
                          color: isSelected ? "#0369a1" : "#1e293b",
                          flex: 1,
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {dt.name}
                      </Typography>

                      {/* Right: Actions Container (No overlap with text) */}
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.2, flexShrink: 0 }}>
                        {/* Simulation / Video Play & Delete Action */}
                        {hasSimulation ? (
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            {/* Play Button */}
                            <Tooltip title={isVideo ? "Play Video" : "Play Simulation"} arrow>
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewSim(dt);
                                }}
                                sx={{
                                  color: "#10b981",
                                  p: 0.4,
                                  "&:hover": { backgroundColor: "#d1fae5" },
                                }}
                              >
                                <PlayCircleOutlineIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </Tooltip>

                            {/* Delete Simulation Button on Row */}
                            <Tooltip title={isVideo ? "Delete Video" : "Delete Simulation"} arrow>
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteSimulation(dt);
                                }}
                                sx={{
                                  color: "#ef4444",
                                  p: 0.4,
                                  "&:hover": { backgroundColor: "#fee2e2" },
                                }}
                              >
                                <DeleteOutlineIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        ) : (
                          /* 'X' button to upload when not uploaded */
                          <Tooltip title="No simulation/video attached. Click 'X' to upload a file (HTML or Video)" arrow>
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                setUploadSimTarget(dt);
                              }}
                              sx={{
                                color: "#ef4444",
                                p: 0.4,
                                "&:hover": { backgroundColor: "#fee2e2" },
                              }}
                            >
                              <CancelOutlinedIcon sx={{ fontSize: 17 }} />
                            </IconButton>
                          </Tooltip>
                        )}

                        {/* Edit Deep Topic */}
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit("deepTopic", dt.id, dt.name);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <EditOutlinedIcon sx={{ fontSize: 14, color: "#64748b" }} />
                        </IconButton>

                        {/* Delete Deep Topic */}
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteItem("deepTopic", dt.id);
                          }}
                          sx={{ p: 0.4 }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 14, color: "#ef4444" }} />
                        </IconButton>

                        <ArrowForwardIosIcon
                          sx={{ fontSize: 11, color: isSelected ? "#0284c7" : "#cbd5e1", ml: 0.2 }}
                        />
                      </Box>
                    </ListItemButton>
                  </ListItem>
                );
              })
            )}
          </List>
        </Card>
      </Box>

      {/* Practice Questions Section */}
      {selectedDeepTopic && (
        <Box sx={{ mt: 3 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
                Practice Questions &mdash; {selectedDeepTopic.name}
              </Typography>
              <Typography variant="body2" sx={{ color: "#64748b" }}>
                {questions.length} questions available for this deeper topic
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              {selectingQuestions ? (
                <>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={questions.length > 0 && checkedQuestions.length === questions.length}
                        indeterminate={checkedQuestions.length > 0 && checkedQuestions.length < questions.length}
                        onChange={(e) =>
                          setCheckedQuestionIds(e.target.checked ? questions.map((q) => q.id) : [])
                        }
                      />
                    }
                    label="Select all"
                  />
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<DeleteOutlineIcon />}
                    disabled={checkedQuestions.length === 0}
                    onClick={() => setBulkDeleteOpen(true)}
                    sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 600 }}
                  >
                    Delete selected ({checkedQuestions.length})
                  </Button>
                  <Button onClick={stopSelectingQuestions} sx={{ textTransform: "none" }}>
                    Cancel
                  </Button>
                </>
              ) : (
                questions.length > 0 && (
                  <Button
                    variant="outlined"
                    onClick={() => setSelectingQuestions(true)}
                    sx={{ textTransform: "none", borderRadius: "8px", fontWeight: 600 }}
                  >
                    Select
                  </Button>
                )
              )}
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setQuestionDialog(true)}
                sx={{
                  textTransform: "none",
                  borderRadius: "8px",
                  backgroundColor: "#2563eb",
                  fontWeight: 600,
                }}
              >
                + ADD QUESTION
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            {questions.length === 0 ? (
              <Box sx={{ width: "100%", p: 4, textAlign: "center", bgcolor: "#fff", borderRadius: "12px", border: "1px dashed #cbd5e1" }}>
                <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                  No practice questions created for this deeper topic yet. Click "+ ADD QUESTION" to add one.
                </Typography>
              </Box>
            ) : (
              questions.map((q, idx) => (
                <Card
                  key={q.id || idx}
                  sx={{
                    flex: "1 1 calc(50% - 16px)",
                    minWidth: "300px",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    p: 2.5,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 1.5,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                    {selectingQuestions && (
                      <Checkbox
                        size="small"
                        checked={checkedQuestionIds.includes(q.id)}
                        onChange={() => toggleQuestion(q.id)}
                        inputProps={{ "aria-label": `Select question ${idx + 1}` }}
                        sx={{ p: 0, mr: 1 }}
                      />
                    )}
                    <Chip
                      label={q.difficulty_level || "medium"}
                      size="small"
                      sx={{
                        backgroundColor:
                          q.difficulty_level === "easy"
                            ? "#dcfce7"
                            : q.difficulty_level === "hard"
                            ? "#fee2e2"
                            : "#ffedd5",
                        color:
                          q.difficulty_level === "easy"
                            ? "#15803d"
                            : q.difficulty_level === "hard"
                            ? "#b91c1c"
                            : "#c2410c",
                        fontWeight: 600,
                        textTransform: "lowercase",
                        fontSize: "12px",
                      }}
                    />
                    </Box>
                    <Box>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteItem("question", q.id)}
                      >
                        <DeleteOutlineIcon sx={{ fontSize: 16, color: "#ef4444" }} />
                      </IconButton>
                    </Box>
                  </Box>

                  <Typography
                    variant="body1"
                    sx={{ fontWeight: 600, color: "#1e293b", mb: 1.5 }}
                  >
                    {q.question}
                  </Typography>

                  {Array.isArray(q.options) && q.options.length > 0 && (
                    <Box sx={{ pl: 1, mb: 1.5 }}>
                      {q.options.map((opt, oIdx) => (
                        <Typography
                          key={oIdx}
                          variant="body2"
                          sx={{ color: "#475569", fontSize: "13px", mb: 0.5 }}
                        >
                          &bull; {opt}
                        </Typography>
                      ))}
                    </Box>
                  )}

                  <Typography
                    variant="body2"
                    sx={{
                      color: "#059669",
                      fontWeight: 700,
                      fontSize: "13px",
                      backgroundColor: "#f0fdf4",
                      p: 1,
                      borderRadius: "6px",
                    }}
                  >
                    Answer: {q.answer}
                  </Typography>
                </Card>
              ))
            )}
          </Box>
        </Box>
      )}

      {/* Modal: Simulation / Video Preview */}
      <Dialog
        open={Boolean(previewSim)}
        onClose={() => setPreviewSim(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pb: 1,
            backgroundColor: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {previewSim && isVideoUrl(previewSim.simulation_url) ? (
              <VideoLibraryIcon sx={{ color: "#3b82f6" }} />
            ) : (
              <SportsEsportsIcon sx={{ color: "#10b981" }} />
            )}
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e293b" }}>
              {previewSim && isVideoUrl(previewSim.simulation_url) ? "Video Preview" : "Simulation Preview"} &mdash; {previewSim?.name}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <Tooltip title="Open in new window">
              <IconButton
                size="small"
                onClick={() => {
                  const url = getFullSimulationUrl(previewSim?.simulation_url);
                  window.open(url, "_blank");
                }}
              >
                <OpenInNewIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <IconButton size="small" onClick={() => setPreviewSim(null)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 0, height: "550px", position: "relative", bgcolor: "#0f172a", display: "flex", justifyContent: "center", alignItems: "center" }}>
          {previewSim && (
            isVideoUrl(previewSim.simulation_url) ? (
              <video
                controls
                autoPlay
                style={{ width: "100%", height: "100%", maxHeight: "550px", backgroundColor: "#000" }}
                src={getFullSimulationUrl(previewSim.simulation_url)}
              />
            ) : (
              <iframe
                src={getFullSimulationUrl(previewSim.simulation_url)}
                title={previewSim.name}
                style={{ width: "100%", height: "100%", border: "none" }}
                allow="fullscreen; accelerometer; gyroscope; autoplay"
              />
            )
          )}
        </DialogContent>
        <DialogActions sx={{ p: 1.5, justifyContent: "space-between", backgroundColor: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
          <Box sx={{ display: "flex", gap: 1 }}>
            {/* Delete Simulation / Video Button */}
            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<DeleteOutlineIcon />}
              onClick={() => handleDeleteSimulation(previewSim)}
              sx={{ textTransform: "none", borderRadius: "8px" }}
            >
              Delete {previewSim && isVideoUrl(previewSim.simulation_url) ? "Video" : "Simulation"}
            </Button>
            {/* Replace Button */}
            <Button
              variant="outlined"
              size="small"
              color="primary"
              onClick={() => {
                const target = previewSim;
                setPreviewSim(null);
                setUploadSimTarget(target);
              }}
              sx={{ textTransform: "none", borderRadius: "8px" }}
            >
              Replace File
            </Button>
          </Box>
          <Button
            variant="contained"
            size="small"
            onClick={() => setPreviewSim(null)}
            sx={{ textTransform: "none", borderRadius: "8px" }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal: Single File Upload (HTML Simulation or Video) */}
      <Dialog
        open={Boolean(uploadSimTarget)}
        onClose={() => {
          if (!simUploading) {
            setUploadSimTarget(null);
            setSimFile(null);
          }
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#1e1b4b" }}>
          Upload Simulation or Video
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: "#64748b", mb: 2 }}>
            Upload a single <b>HTML simulation</b> (.html) or <b>Video</b> (.mp4, .webm) file for <b>{uploadSimTarget?.name}</b>.
            Files are automatically saved to <code>uploads/simulations</code> or <code>uploads/videos</code>.
          </Typography>

          <Box
            sx={{
              border: "2px dashed #cbd5e1",
              borderRadius: "10px",
              p: 3,
              textAlign: "center",
              backgroundColor: "#f8fafc",
              cursor: "pointer",
              transition: "all 0.2s ease",
              "&:hover": { borderColor: "#3b82f6", backgroundColor: "#f0f7ff" },
            }}
            onClick={() => document.getElementById("sim-file-upload-input")?.click()}
          >
            <input
              id="sim-file-upload-input"
              type="file"
              accept=".html,.htm,.mp4,.webm,.ogg,.mov,.mkv"
              style={{ display: "none" }}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setSimFile(e.target.files[0]);
                }
              }}
            />
            {simFile ? (
              isVideoUrl(simFile.name) ? (
                <VideoLibraryIcon sx={{ fontSize: 48, color: "#2563eb", mb: 1 }} />
              ) : (
                <CodeIcon sx={{ fontSize: 48, color: "#10b981", mb: 1 }} />
              )
            ) : (
              <CloudUploadIcon sx={{ fontSize: 48, color: "#3b82f6", mb: 1 }} />
            )}

            <Typography variant="body2" sx={{ fontWeight: 600, color: "#334155" }}>
              {simFile ? simFile.name : "Click to select an HTML (.html) or Video (.mp4, .webm) file"}
            </Typography>
            {simFile && (
              <Box sx={{ mt: 1, display: "flex", justifyContent: "center", gap: 1 }}>
                <Chip
                  size="small"
                  label={isVideoUrl(simFile.name) ? "Video File" : "HTML Simulation"}
                  color={isVideoUrl(simFile.name) ? "primary" : "success"}
                  variant="outlined"
                />
                <Chip
                  size="small"
                  label={`${(simFile.size / (1024 * 1024)).toFixed(2)} MB`}
                  variant="outlined"
                />
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            disabled={simUploading}
            onClick={() => {
              setUploadSimTarget(null);
              setSimFile(null);
            }}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={!simFile || simUploading}
            onClick={handleUploadSimulation}
            startIcon={simUploading ? <CircularProgress size={16} color="inherit" /> : <CloudUploadIcon />}
            sx={{ textTransform: "none", backgroundColor: "#2563eb", borderRadius: "8px" }}
          >
            {simUploading ? "Uploading..." : "Upload & Attach"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Generic Add (Class, Subject, Topic, Subtopic, Deep Topic) */}
      <Dialog
        open={addDialog.open}
        onClose={() => setAddDialog({ ...addDialog, open: false })}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{addDialog.title}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Name"
            fullWidth
            value={addInput.name}
            onChange={(e) => setAddInput({ ...addInput, name: e.target.value })}
            sx={{ mt: 1 }}
          />
          {addDialog.type === "deepTopic" && (
            <TextField
              margin="dense"
              label="Simulation URL (Optional)"
              fullWidth
              value={addInput.simulationUrl}
              onChange={(e) => setAddInput({ ...addInput, simulationUrl: e.target.value })}
              sx={{ mt: 2 }}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setAddDialog({ ...addDialog, open: false })}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveAdd}
            sx={{ textTransform: "none", backgroundColor: "#2563eb", borderRadius: "8px" }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Generic Edit */}
      <Dialog
        open={editDialog.open}
        onClose={() => setEditDialog({ ...editDialog, open: false })}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Edit Name</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Name"
            fullWidth
            value={editDialog.name}
            onChange={(e) => setEditDialog({ ...editDialog, name: e.target.value })}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setEditDialog({ ...editDialog, open: false })}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveEdit}
            sx={{ textTransform: "none", backgroundColor: "#2563eb", borderRadius: "8px" }}
          >
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Add Practice Question */}
      <Dialog
        open={questionDialog}
        onClose={() => setQuestionDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Add Practice Question</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Question Text"
            fullWidth
            multiline
            rows={3}
            value={questionInput.question}
            onChange={(e) => setQuestionInput({ ...questionInput, question: e.target.value })}
            sx={{ mt: 1 }}
          />
          <FormControl fullWidth margin="dense" sx={{ mt: 2 }}>
            <InputLabel>Difficulty Level</InputLabel>
            <Select
              value={questionInput.difficulty_level}
              label="Difficulty Level"
              onChange={(e) =>
                setQuestionInput({ ...questionInput, difficulty_level: e.target.value })
              }
            >
              <MenuItem value="easy">Easy</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="hard">Hard</MenuItem>
            </Select>
          </FormControl>
          <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, fontWeight: 600 }}>
            Options
          </Typography>
          {questionInput.options.map((opt, i) => (
            <TextField
              key={i}
              margin="dense"
              label={`Option ${i + 1}`}
              fullWidth
              size="small"
              value={opt}
              onChange={(e) => {
                const newOpts = [...questionInput.options];
                newOpts[i] = e.target.value;
                setQuestionInput({ ...questionInput, options: newOpts });
              }}
            />
          ))}
          <TextField
            margin="dense"
            label="Correct Answer"
            fullWidth
            value={questionInput.answer}
            onChange={(e) => setQuestionInput({ ...questionInput, answer: e.target.value })}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setQuestionDialog(false)} sx={{ textTransform: "none" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveQuestion}
            sx={{ textTransform: "none", backgroundColor: "#2563eb", borderRadius: "8px" }}
          >
            Add Question
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
      >
        <Alert severity={toast.severity} onClose={() => setToast({ ...toast, open: false })}>
          {toast.message}
        </Alert>
      </Snackbar>
      <BulkDeleteDialog
        open={bulkDeleteOpen}
        what={`${checkedQuestions.length} question${checkedQuestions.length === 1 ? "" : "s"}`}
        warning={`They will be permanently deleted from "${selectedDeepTopic?.name}". This cannot be undone.`}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={handleDeleteCheckedQuestions}
      />
      <SubjectPdfDialog
        subject={pdfSubject}
        onClose={() => setPdfSubject(null)}
        onChanged={(id, url, message) => {
          setSubjects((prev) => prev.map((x) => (Number(x.id) === Number(id) ? { ...x, pdf_url: url } : x)));
          setPdfSubject(null);
          setToast({ open: true, message, severity: "success" });
        }}
      />
    </Box>
  );
};

export default AcademicContentPage;