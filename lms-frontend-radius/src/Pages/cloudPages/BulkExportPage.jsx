import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Stepper,
  Step,
  StepLabel,
  Paper,
  IconButton,
  Chip,
  CircularProgress,
  Snackbar,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  RadioGroup,
  FormControlLabel,
  Radio,
  Tooltip,
} from "@mui/material";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import * as XLSX from "xlsx";

import {
  getCloudClassesAPI,
  getCloudSubjectsAPI,
  getCloudTopicsAPI,
  getCloudSubTopicsAPI,
  getCloudDeepTopicsAPI,
  getCloudPracticeQuestionsAPI,
  recordBulkOperationAPI,
  getBulkOperationLogsAPI,
} from "../../service/services/cloud/curriculumService";
import { getAllUsersAPI } from "../../service/services/cloud/userService";
import { getAllSchoolsAPI } from "../../service/services/cloud/schoolService";

const BulkExportPage = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [dataType, setDataType] = useState("Practice Questions");
  const [fileFormat, setFileFormat] = useState("xlsx"); // "xlsx" | "csv" | "json"

  // Hierarchy selections
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedSubtopic, setSelectedSubtopic] = useState("");
  const [selectedDeepTopic, setSelectedDeepTopic] = useState("");

  // User filters
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [userSchoolFilter, setUserSchoolFilter] = useState("all");

  // Options lists
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [subtopics, setSubtopics] = useState([]);
  const [deepTopics, setDeepTopics] = useState([]);
  const [schools, setSchools] = useState([]);

  // Preview & Export state
  const [loadingData, setLoadingData] = useState(false);
  const [previewData, setPreviewData] = useState([]);
  const [exportColumns, setExportColumns] = useState([]);
  const [exportResult, setExportResult] = useState(null);

  // History state
  const [exportHistory, setExportHistory] = useState([]);

  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });

  useEffect(() => {
    loadInitialData();
    loadHistory();
  }, []);

  const loadHistory = async (showToast = false) => {
    try {
      setExportHistory(await getBulkOperationLogsAPI("export"));
      if (showToast) setToast({ open: true, message: "Export history refreshed", severity: "info" });
    } catch (e) {
      console.error(e);
      setToast({ open: true, message: "Could not load the export history.", severity: "error" });
    }
  };

  /** What was exported, e.g. "5th class > English" or "Role: student", for the history */
  const targetLabel = () => {
    const nameOf = (list, id) => list.find((x) => String(x.id) === String(id))?.name;
    if (dataType === "Users") {
      const parts = [];
      if (userRoleFilter !== "all") parts.push(`Role: ${userRoleFilter}`);
      if (userSchoolFilter !== "all") parts.push(`School: ${nameOf(schools, userSchoolFilter) || userSchoolFilter}`);
      return parts.join(", ");
    }
    return [
      nameOf(classes, selectedClass),
      nameOf(subjects, selectedSubject),
      nameOf(topics, selectedTopic),
      nameOf(subtopics, selectedSubtopic),
      nameOf(deepTopics, selectedDeepTopic),
    ]
      .filter(Boolean)
      .join(" > ");
  };

  const loadInitialData = async () => {
    try {
      const [classesRes, schoolsRes] = await Promise.all([
        getCloudClassesAPI().catch(() => ({ data: { cloudClasses: [] } })),
        getAllSchoolsAPI().catch(() => ({ data: { getSchools: [] } })),
      ]);
      setClasses(classesRes?.data?.cloudClasses || []);
      setSchools(schoolsRes?.data?.getSchools || []);
    } catch (e) {
      console.error("Error loading initial data:", e);
    }
  };

  const handleClassChange = async (classId) => {
    setSelectedClass(classId);
    setSelectedSubject("");
    setSelectedTopic("");
    setSelectedSubtopic("");
    setSelectedDeepTopic("");
    setSubjects([]);
    setTopics([]);
    setSubtopics([]);
    setDeepTopics([]);

    if (classId) {
      try {
        const res = await getCloudSubjectsAPI(classId);
        setSubjects(res?.data?.cloudSubjects || []);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSubjectChange = async (subjectId) => {
    setSelectedSubject(subjectId);
    setSelectedTopic("");
    setSelectedSubtopic("");
    setSelectedDeepTopic("");
    setTopics([]);
    setSubtopics([]);
    setDeepTopics([]);

    if (subjectId) {
      try {
        const res = await getCloudTopicsAPI(subjectId);
        setTopics(res?.data?.cloudTopics || []);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleTopicChange = async (topicId) => {
    setSelectedTopic(topicId);
    setSelectedSubtopic("");
    setSelectedDeepTopic("");
    setSubtopics([]);
    setDeepTopics([]);

    if (topicId) {
      try {
        const res = await getCloudSubTopicsAPI(topicId);
        setSubtopics(res?.data?.cloudSubTopics || []);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSubtopicChange = async (subtopicId) => {
    setSelectedSubtopic(subtopicId);
    setSelectedDeepTopic("");
    setDeepTopics([]);

    if (subtopicId) {
      try {
        const res = await getCloudDeepTopicsAPI(subtopicId);
        setDeepTopics(res?.data?.cloudDeepTopics || []);
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Fetch data for Preview
  const handleFetchPreview = async () => {
    try {
      setLoadingData(true);
      let records = [];
      let cols = [];

      if (dataType === "Practice Questions") {
        cols = [
          "ID",
          "Question",
          "Option A",
          "Option B",
          "Option C",
          "Option D",
          "Correct Answer",
          "Difficulty",
          "Blooms ID",
          "Label 1",
          "Label 2",
          "Label 3",
          "Label 4",
          "Solution",
          "Deep Topic ID",
        ];
        const res = await getCloudPracticeQuestionsAPI(selectedDeepTopic || undefined);
        const raw = res?.data?.cloudPracticeQuestions || [];
        records = raw.map((q) => {
          const opts = Array.isArray(q.options) ? q.options : [];
          return {
            "ID": q.id,
            "Question": q.question || "",
            "Option A": opts[0] || "",
            "Option B": opts[1] || "",
            "Option C": opts[2] || "",
            "Option D": opts[3] || "",
            "Correct Answer": q.answer || "",
            "Difficulty": q.difficulty_level || "medium",
            "Blooms ID": q.blooms_id ?? "—",
            "Label 1": q.label1 || "—",
            "Label 2": q.label2 || "—",
            "Label 3": q.label3 || "—",
            "Label 4": q.label4 || "—",
            "Solution": q.solution || "—",
            "Deep Topic ID": q.deep_topic_id || "",
          };
        });
      } else if (dataType === "Deep Topics") {
        cols = ["Deep Topic ID", "Deep Topic Name", "Simulation URL", "Subtopic ID"];
        const res = await getCloudDeepTopicsAPI(selectedSubtopic || undefined);
        const raw = res?.data?.cloudDeepTopics || [];
        records = raw.map((dt) => ({
          "Deep Topic ID": dt.id,
          "Deep Topic Name": dt.name || "",
          "Simulation URL": dt.simulation_url || "",
          "Subtopic ID": dt.sub_topic_id || "",
        }));
      } else if (dataType === "Subtopics") {
        cols = ["Subtopic ID", "Subtopic Name", "Topic ID"];
        const res = await getCloudSubTopicsAPI(selectedTopic || undefined);
        const raw = res?.data?.cloudSubTopics || [];
        records = raw.map((st) => ({
          "Subtopic ID": st.id,
          "Subtopic Name": st.name || "",
          "Topic ID": st.topic_id || "",
        }));
      } else if (dataType === "Topics") {
        cols = ["Topic ID", "Topic Name", "Subject ID"];
        const res = await getCloudTopicsAPI(selectedSubject || undefined);
        const raw = res?.data?.cloudTopics || [];
        records = raw.map((t) => ({
          "Topic ID": t.id,
          "Topic Name": t.name || "",
          "Subject ID": t.subject_id || "",
        }));
      } else if (dataType === "Subjects") {
        cols = ["Subject ID", "Subject Name", "Class ID"];
        const res = await getCloudSubjectsAPI(selectedClass || undefined);
        const raw = res?.data?.cloudSubjects || [];
        records = raw.map((s) => ({
          "Subject ID": s.id,
          "Subject Name": s.name || "",
          "Class ID": s.class_id || "",
        }));
      } else if (dataType === "Classes") {
        cols = ["Class ID", "Class Name"];
        const res = await getCloudClassesAPI();
        const raw = res?.data?.cloudClasses || [];
        records = raw.map((c) => ({
          "Class ID": c.id,
          "Class Name": c.name || "",
        }));
      } else if (dataType === "Full Academic Hierarchy") {
        cols = ["Class Name", "Subject Name", "Topic Name", "Subtopic Name", "Deep Topic Name", "Simulation URL"];
        const classesRes = await getCloudClassesAPI();
        const allClasses = classesRes?.data?.cloudClasses || [];
        const flatList = [];

        for (const cls of allClasses) {
          const subjectsRes = await getCloudSubjectsAPI(cls.id).catch(() => ({ data: { cloudSubjects: [] } }));
          const allSubs = subjectsRes?.data?.cloudSubjects || [];
          if (allSubs.length === 0) {
            flatList.push({ "Class Name": cls.name, "Subject Name": "—", "Topic Name": "—", "Subtopic Name": "—", "Deep Topic Name": "—", "Simulation URL": "—" });
            continue;
          }
          for (const sub of allSubs) {
            const topicsRes = await getCloudTopicsAPI(sub.id).catch(() => ({ data: { cloudTopics: [] } }));
            const allTops = topicsRes?.data?.cloudTopics || [];
            if (allTops.length === 0) {
              flatList.push({ "Class Name": cls.name, "Subject Name": sub.name, "Topic Name": "—", "Subtopic Name": "—", "Deep Topic Name": "—", "Simulation URL": "—" });
              continue;
            }
            for (const top of allTops) {
              const subTopsRes = await getCloudSubTopicsAPI(top.id).catch(() => ({ data: { cloudSubTopics: [] } }));
              const allSubTops = subTopsRes?.data?.cloudSubTopics || [];
              if (allSubTops.length === 0) {
                flatList.push({ "Class Name": cls.name, "Subject Name": sub.name, "Topic Name": top.name, "Subtopic Name": "—", "Deep Topic Name": "—", "Simulation URL": "—" });
                continue;
              }
              for (const st of allSubTops) {
                const deepsRes = await getCloudDeepTopicsAPI(st.id).catch(() => ({ data: { cloudDeepTopics: [] } }));
                const allDeeps = deepsRes?.data?.cloudDeepTopics || [];
                if (allDeeps.length === 0) {
                  flatList.push({ "Class Name": cls.name, "Subject Name": sub.name, "Topic Name": top.name, "Subtopic Name": st.name, "Deep Topic Name": "—", "Simulation URL": "—" });
                  continue;
                }
                for (const dt of allDeeps) {
                  flatList.push({
                    "Class Name": cls.name,
                    "Subject Name": sub.name,
                    "Topic Name": top.name,
                    "Subtopic Name": st.name,
                    "Deep Topic Name": dt.name,
                    "Simulation URL": dt.simulation_url || "—",
                  });
                }
              }
            }
          }
        }
        records = flatList;
      } else if (dataType === "Users") {
        cols = ["User ID", "Login ID", "First Name", "Last Name", "Email", "Role", "School", "Status", "Joined"];
        const res = await getAllUsersAPI();
        let raw = res?.data?.cloudUsers || [];
        if (userRoleFilter !== "all") {
          raw = raw.filter((u) => (u.role?.name || "").toLowerCase() === userRoleFilter.toLowerCase());
        }
        if (userSchoolFilter !== "all") {
          raw = raw.filter((u) => u.school?.id === userSchoolFilter);
        }
        records = raw.map((u) => ({
          "User ID": u.id,
          "Login ID": u.login_id || "",
          "First Name": u.first_name || "",
          "Last Name": u.last_name || "",
          "Email": u.email || "",
          "Role": u.role?.name || "User",
          "School": u.school?.name || "Global / None",
          "Status": u.is_active !== false ? "Active" : "Inactive",
          "Joined": u.created_at ? new Date(u.created_at).toLocaleDateString() : "—",
        }));
      } else if (dataType === "Schools") {
        cols = ["School ID", "School Name", "Created At", "Updated At"];
        const res = await getAllSchoolsAPI();
        const raw = res?.data?.getSchools || [];
        records = raw.map((s) => ({
          "School ID": s.id,
          "School Name": s.name || "",
          "Created At": s.created_at || "—",
          "Updated At": s.updated_at || "—",
        }));
      }

      setExportColumns(cols);
      setPreviewData(records);
      setActiveStep(1);
    } catch (err) {
      console.error("Error fetching export data:", err);
      setToast({ open: true, message: `Failed to fetch data: ${err.message || err}`, severity: "error" });
    } finally {
      setLoadingData(false);
    }
  };

  // Perform Download & Record History
  const handleDownloadFile = () => {
    if (previewData.length === 0) {
      setToast({ open: true, message: "No data available to export.", severity: "warning" });
      return;
    }

    try {
      const sanitizedType = dataType.toLowerCase().replace(/\s+/g, "-");
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const filename = `palio-${sanitizedType}-${timestamp}.${fileFormat}`;

      if (fileFormat === "xlsx" || fileFormat === "csv") {
        const worksheet = XLSX.utils.json_to_sheet(previewData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, dataType.slice(0, 31));

        if (fileFormat === "xlsx") {
          XLSX.writeFile(workbook, filename);
        } else {
          XLSX.writeFile(workbook, filename, { bookType: "csv" });
        }
      } else if (fileFormat === "json") {
        const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(previewData, null, 2));
        const downloadAnchor = document.createElement("a");
        downloadAnchor.setAttribute("href", jsonStr);
        downloadAnchor.setAttribute("download", filename);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
      }

      // Record to the shared history
      recordBulkOperationAPI({
        operation: "export",
        data_type: dataType,
        status: "completed",
        record_count: previewData.length,
        file_name: filename,
        file_format: fileFormat,
        target: targetLabel().slice(0, 500) || null,
      }).then(() => loadHistory());

      setExportResult({
        count: previewData.length,
        type: dataType,
        filename,
      });

      setActiveStep(2);
      setToast({ open: true, message: `Successfully exported ${filename}!`, severity: "success" });
    } catch (err) {
      console.error("Export error:", err);
      setToast({ open: true, message: `Export error: ${err.message || err}`, severity: "error" });
    }
  };

  const steps = ["Configure", "Preview Data", "Download & Complete"];

  return (
    <Box sx={{ p: 3, backgroundColor: "#f8fafc", minHeight: "100vh" }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
          Bulk Data Export
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
          Export academic curriculum, practice questions, users, or schools into Excel, CSV, or JSON format.
        </Typography>
      </Box>

      {/* Main Grid: Left Wizard (70%) + Right History (30%) */}
      <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
        {/* Left Column: Export Wizard */}
        <Box sx={{ flex: "1 1 650px" }}>
          <Card
            sx={{
              borderRadius: "14px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              border: "1px solid #e2e8f0",
              p: 3,
            }}
          >
            {/* Stepper */}
            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel
                    sx={{
                      "& .MuiStepLabel-label": {
                        fontWeight: 600,
                        fontSize: "13px",
                      },
                    }}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>

            {/* ── Step 1: Configure ── */}
            {activeStep === 0 && (
              <Box>
                {/* Data Type Selection */}
                <FormControl fullWidth size="small" sx={{ mb: 3 }}>
                  <InputLabel>Data Type to Export *</InputLabel>
                  <Select
                    value={dataType}
                    label="Data Type to Export *"
                    onChange={(e) => {
                      setDataType(e.target.value);
                      setSelectedClass("");
                      setSelectedSubject("");
                      setSelectedTopic("");
                      setSelectedSubtopic("");
                      setSelectedDeepTopic("");
                    }}
                    sx={{ borderRadius: "8px" }}
                  >
                    <MenuItem value="Practice Questions">Practice Questions</MenuItem>
                    <MenuItem value="Deep Topics">Deep Topics</MenuItem>
                    <MenuItem value="Subtopics">Subtopics</MenuItem>
                    <MenuItem value="Topics">Topics</MenuItem>
                    <MenuItem value="Subjects">Subjects</MenuItem>
                    <MenuItem value="Classes">Classes</MenuItem>
                    <MenuItem value="Full Academic Hierarchy">Full Academic Hierarchy (All Levels)</MenuItem>
                    <MenuItem value="Users">Users (Students, Teachers, Admins)</MenuItem>
                    <MenuItem value="Schools">Schools</MenuItem>
                  </Select>
                </FormControl>

                {/* Academic Hierarchy Filters (if academic type selected) */}
                {![
                  "Classes",
                  "Full Academic Hierarchy",
                  "Users",
                  "Schools",
                ].includes(dataType) && (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      borderRadius: "10px",
                      backgroundColor: "#f8fafc",
                      borderColor: "#e2e8f0",
                      mb: 3,
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1e293b", mb: 0.5 }}>
                      Filter Scope for {dataType} (Optional)
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2 }}>
                      Select a specific hierarchy level to narrow down the export, or leave blank to export all records.
                    </Typography>

                    {/* Class */}
                    <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                      <InputLabel>1. Class (All or Specific)</InputLabel>
                      <Select
                        value={selectedClass}
                        label="1. Class (All or Specific)"
                        onChange={(e) => handleClassChange(e.target.value)}
                        sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                      >
                        <MenuItem value="">-- All Classes --</MenuItem>
                        {classes.map((c) => (
                          <MenuItem key={c.id} value={c.id}>
                            {c.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    {/* Subject */}
                    {["Topics", "Subtopics", "Deep Topics", "Practice Questions"].includes(dataType) && (
                      <FormControl fullWidth size="small" sx={{ mb: 2 }} disabled={!selectedClass}>
                        <InputLabel>2. Subject (All or Specific)</InputLabel>
                        <Select
                          value={selectedSubject}
                          label="2. Subject (All or Specific)"
                          onChange={(e) => handleSubjectChange(e.target.value)}
                          sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                        >
                          <MenuItem value="">-- All Subjects in Class --</MenuItem>
                          {subjects.map((s) => (
                            <MenuItem key={s.id} value={s.id}>
                              {s.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    {/* Topic */}
                    {["Subtopics", "Deep Topics", "Practice Questions"].includes(dataType) && (
                      <FormControl fullWidth size="small" sx={{ mb: 2 }} disabled={!selectedSubject}>
                        <InputLabel>3. Topic (All or Specific)</InputLabel>
                        <Select
                          value={selectedTopic}
                          label="3. Topic (All or Specific)"
                          onChange={(e) => handleTopicChange(e.target.value)}
                          sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                        >
                          <MenuItem value="">-- All Topics in Subject --</MenuItem>
                          {topics.map((t) => (
                            <MenuItem key={t.id} value={t.id}>
                              {t.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    {/* Subtopic */}
                    {["Deep Topics", "Practice Questions"].includes(dataType) && (
                      <FormControl fullWidth size="small" sx={{ mb: 2 }} disabled={!selectedTopic}>
                        <InputLabel>4. Subtopic (All or Specific)</InputLabel>
                        <Select
                          value={selectedSubtopic}
                          label="4. Subtopic (All or Specific)"
                          onChange={(e) => handleSubtopicChange(e.target.value)}
                          sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                        >
                          <MenuItem value="">-- All Subtopics in Topic --</MenuItem>
                          {subtopics.map((st) => (
                            <MenuItem key={st.id} value={st.id}>
                              {st.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    {/* Deep Topic */}
                    {dataType === "Practice Questions" && (
                      <FormControl fullWidth size="small" sx={{ mb: 1 }} disabled={!selectedSubtopic}>
                        <InputLabel>5. Deep Topic (All or Specific)</InputLabel>
                        <Select
                          value={selectedDeepTopic}
                          label="5. Deep Topic (All or Specific)"
                          onChange={(e) => setSelectedDeepTopic(e.target.value)}
                          sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                        >
                          <MenuItem value="">-- All Deep Topics in Subtopic --</MenuItem>
                          {deepTopics.map((dt) => (
                            <MenuItem key={dt.id} value={dt.id}>
                              {dt.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  </Paper>
                )}

                {/* User Filters */}
                {dataType === "Users" && (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      borderRadius: "10px",
                      backgroundColor: "#f8fafc",
                      borderColor: "#e2e8f0",
                      mb: 3,
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1e293b", mb: 0.5 }}>
                      Filter Users
                    </Typography>
                    <Box sx={{ display: "flex", gap: 2, mt: 1.5 }}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Filter by Role</InputLabel>
                        <Select
                          value={userRoleFilter}
                          label="Filter by Role"
                          onChange={(e) => setUserRoleFilter(e.target.value)}
                          sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                        >
                          <MenuItem value="all">All Roles</MenuItem>
                          <MenuItem value="student">Students Only</MenuItem>
                          <MenuItem value="teacher">Teachers Only</MenuItem>
                          <MenuItem value="admin">School Admins Only</MenuItem>
                          <MenuItem value="superadmin">Superadmins Only</MenuItem>
                        </Select>
                      </FormControl>
                      <FormControl fullWidth size="small">
                        <InputLabel>Filter by School</InputLabel>
                        <Select
                          value={userSchoolFilter}
                          label="Filter by School"
                          onChange={(e) => setUserSchoolFilter(e.target.value)}
                          sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                        >
                          <MenuItem value="all">All Schools</MenuItem>
                          {schools.map((s) => (
                            <MenuItem key={s.id} value={s.id}>
                              {s.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Box>
                  </Paper>
                )}

                {/* Export File Format */}
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: "10px",
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    mb: 4,
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1e293b", mb: 1 }}>
                    Export File Format
                  </Typography>
                  <RadioGroup
                    row
                    value={fileFormat}
                    onChange={(e) => setFileFormat(e.target.value)}
                  >
                    <FormControlLabel
                      value="xlsx"
                      control={<Radio size="small" color="primary" />}
                      label={
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            Excel Workbook (.xlsx)
                          </Typography>
                          <Chip label="Recommended" size="small" sx={{ height: 20, fontSize: "10px", backgroundColor: "#dbeafe", color: "#1d4ed8" }} />
                        </Box>
                      }
                    />
                    <FormControlLabel
                      value="csv"
                      control={<Radio size="small" color="primary" />}
                      label={<Typography variant="body2" sx={{ fontWeight: 500 }}>CSV (.csv)</Typography>}
                    />
                    <FormControlLabel
                      value="json"
                      control={<Radio size="small" color="primary" />}
                      label={<Typography variant="body2" sx={{ fontWeight: 500 }}>JSON (.json)</Typography>}
                    />
                  </RadioGroup>
                </Paper>

                <Button
                  variant="contained"
                  disabled={loadingData}
                  onClick={handleFetchPreview}
                  sx={{
                    textTransform: "none",
                    borderRadius: "8px",
                    backgroundColor: "#2563eb",
                    fontWeight: 600,
                    px: 3,
                    py: 1,
                  }}
                >
                  {loadingData ? <CircularProgress size={20} sx={{ color: "#fff" }} /> : "NEXT: PREVIEW & EXPORT"}
                </Button>
              </Box>
            )}

            {/* ── Step 2: Preview & Export ── */}
            {activeStep === 1 && (
              <Box>
                {/* Header Summary */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1.5,
                    p: 2,
                    mb: 2.5,
                    borderRadius: "10px",
                    backgroundColor: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                  }}
                >
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#15803d" }}>
                      Data Ready for Export
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#166534", fontSize: "13px" }}>
                      {dataType} — {previewData.length} records found ({fileFormat.toUpperCase()})
                    </Typography>
                  </Box>
                  <Chip
                    label={`${previewData.length} Records`}
                    color="success"
                    size="small"
                    sx={{ fontWeight: 700, fontSize: "12px" }}
                  />
                </Box>

                {/* Preview Table */}
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "#475569", mb: 1 }}>
                  Data Preview (First {Math.min(previewData.length, 8)} records):
                </Typography>
                <TableContainer
                  component={Paper}
                  variant="outlined"
                  sx={{
                    maxHeight: 340,
                    borderRadius: "8px",
                    mb: 3,
                  }}
                >
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow sx={{ "& th": { backgroundColor: "#f8fafc", fontWeight: 700, fontSize: "12px", color: "#334155" } }}>
                        {exportColumns.map((col) => (
                          <TableCell key={col}>{col}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {previewData.slice(0, 8).map((row, idx) => (
                        <TableRow key={idx} hover>
                          {exportColumns.map((col) => (
                            <TableCell key={col} sx={{ fontSize: "12px", color: "#475569", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {String(row[col] ?? "—")}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Box sx={{ display: "flex", gap: 2 }}>
                  <Button
                    variant="outlined"
                    startIcon={<ArrowBackIcon />}
                    onClick={() => setActiveStep(0)}
                    sx={{ textTransform: "none", borderRadius: "8px" }}
                  >
                    Back to Config
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<FileDownloadOutlinedIcon />}
                    onClick={handleDownloadFile}
                    disabled={previewData.length === 0}
                    sx={{
                      textTransform: "none",
                      borderRadius: "8px",
                      backgroundColor: "#2563eb",
                      fontWeight: 600,
                      px: 3,
                      py: 1,
                    }}
                  >
                    DOWNLOAD {fileFormat.toUpperCase()} ({previewData.length} RECORDS)
                  </Button>
                </Box>
              </Box>
            )}

            {/* ── Step 3: Complete ── */}
            {activeStep === 2 && (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <CheckCircleOutlineIcon sx={{ fontSize: 64, color: "#16a34a", mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
                  Export Generated Successfully!
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b", mt: 1, mb: 1 }}>
                  Successfully downloaded <strong>{exportResult?.filename}</strong> containing <strong>{exportResult?.count}</strong> records.
                </Typography>
                <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", mb: 4 }}>
                  Check your browser's download folder for the exported file.
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => {
                    setActiveStep(0);
                    setPreviewData([]);
                    setExportResult(null);
                  }}
                  sx={{
                    textTransform: "none",
                    borderRadius: "8px",
                    backgroundColor: "#2563eb",
                    fontWeight: 600,
                    px: 3,
                    py: 1,
                  }}
                >
                  Export Another Dataset
                </Button>
              </Box>
            )}
          </Card>
        </Box>

        {/* Right Column: Export History */}
        <Box sx={{ flex: "1 1 320px" }}>
          <Card
            sx={{
              borderRadius: "14px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              border: "1px solid #e2e8f0",
              p: 2.5,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
                Export History
              </Typography>
              <Tooltip title="Refresh">
                <IconButton
                  size="small"
                  aria-label="Refresh export history"
                  onClick={() => loadHistory(true)}
                >
                  <RefreshIcon sx={{ fontSize: 18, color: "#64748b" }} />
                </IconButton>
              </Tooltip>
            </Box>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              {exportHistory.length === 0 ? (
                <Typography variant="body2" sx={{ color: "#94a3b8", textAlign: "center", py: 4 }}>
                  No recent exports
                </Typography>
              ) : (
                exportHistory.map((item) => (
                  <Paper
                    key={item.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: "10px",
                      borderColor: "#e2e8f0",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 0.5,
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <DescriptionOutlinedIcon sx={{ fontSize: 18, color: "#2563eb" }} />
                        <Typography variant="body2" sx={{ fontWeight: 700, color: "#1e293b" }}>
                          {item.type}
                        </Typography>
                      </Box>
                      <Chip
                        label={item.format?.toUpperCase() || "XLSX"}
                        size="small"
                        sx={{
                          backgroundColor: "#eff6ff",
                          color: "#2563eb",
                          fontWeight: 700,
                          fontSize: "10px",
                          height: 20,
                        }}
                      />
                    </Box>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      {item.records}
                      {item.status === "failed" ? " · failed" : ""}
                    </Typography>
                    {item.target && (
                      <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                        {item.target}
                      </Typography>
                    )}
                    {item.error && (
                      <Typography variant="caption" sx={{ color: "#b91c1c", display: "block" }}>
                        {item.error}
                      </Typography>
                    )}
                    <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", mt: 0.5 }}>
                      {item.timestamp}
                      {item.by ? ` · ${item.by}` : ""}
                    </Typography>
                  </Paper>
                ))
              )}
            </Box>
          </Card>
        </Box>
      </Box>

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
    </Box>
  );
};

export default BulkExportPage;
