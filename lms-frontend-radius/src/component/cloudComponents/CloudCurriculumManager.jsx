import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
  IconButton,
  Tooltip,
  Paper,
  Tabs,
  Tab,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import PlaylistAddIcon from "@mui/icons-material/PlaylistAdd";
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
  bulkCreateCloudQuestionsAPI,
  uploadCloudSimulationAPI,
} from "../../service/services/cloud/curriculumService";

const CloudCurriculumManager = () => {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [subTopics, setSubTopics] = useState([]);
  const [deepTopics, setDeepTopics] = useState([]);
  const [questions, setQuestions] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedSubTopic, setSelectedSubTopic] = useState("");
  const [selectedDeepTopic, setSelectedDeepTopic] = useState(null);

  const [loading, setLoading] = useState(false);
  const [questionsLoading, setQuestionsLoading] = useState(false);

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState(""); // 'class'|'subject'|'topic'|'subtopic'|'deeptopic'
  const [newItemName, setNewItemName] = useState("");

  // Bulk Questions Dialog
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [bulkInputText, setBulkInputText] = useState("");
  const [bulkFormat, setBulkFormat] = useState("json"); // 'json' | 'csv'
  const [bulkUploading, setBulkUploading] = useState(false);

  // Simulation Upload Dialog
  const [simDialogOpen, setSimDialogOpen] = useState(false);
  const [simFile, setSimFile] = useState(null);
  const [simUploading, setSimUploading] = useState(false);

  // Load Classes
  const loadClasses = async () => {
    try {
      setLoading(true);
      const res = await getCloudClassesAPI();
      if (res?.data?.cloudClasses) {
        setClasses(res.data.cloudClasses);
        if (res.data.cloudClasses.length > 0 && !selectedClass) {
          setSelectedClass(res.data.cloudClasses[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to load classes:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  // When selectedClass changes -> load subjects
  useEffect(() => {
    if (!selectedClass) {
      setSubjects([]);
      setSelectedSubject("");
      return;
    }
    const loadSubjects = async () => {
      try {
        const res = await getCloudSubjectsAPI(Number(selectedClass));
        const list = res?.data?.cloudSubjects || [];
        setSubjects(list);
        if (list.length > 0) {
          setSelectedSubject(list[0].id);
        } else {
          setSelectedSubject("");
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadSubjects();
  }, [selectedClass]);

  // When selectedSubject changes -> load topics
  useEffect(() => {
    if (!selectedSubject) {
      setTopics([]);
      setSelectedTopic("");
      return;
    }
    const loadTopics = async () => {
      try {
        const res = await getCloudTopicsAPI(Number(selectedSubject));
        const list = res?.data?.cloudTopics || [];
        setTopics(list);
        if (list.length > 0) {
          setSelectedTopic(list[0].id);
        } else {
          setSelectedTopic("");
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadTopics();
  }, [selectedSubject]);

  // When selectedTopic changes -> load subtopics
  useEffect(() => {
    if (!selectedTopic) {
      setSubTopics([]);
      setSelectedSubTopic("");
      return;
    }
    const loadSubTopics = async () => {
      try {
        const res = await getCloudSubTopicsAPI(Number(selectedTopic));
        const list = res?.data?.cloudSubTopics || [];
        setSubTopics(list);
        if (list.length > 0) {
          setSelectedSubTopic(list[0].id);
        } else {
          setSelectedSubTopic("");
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadSubTopics();
  }, [selectedTopic]);

  // When selectedSubTopic changes -> load deep topics
  useEffect(() => {
    if (!selectedSubTopic) {
      setDeepTopics([]);
      setSelectedDeepTopic(null);
      return;
    }
    const loadDeepTopics = async () => {
      try {
        const res = await getCloudDeepTopicsAPI(Number(selectedSubTopic));
        const list = res?.data?.cloudDeepTopics || [];
        setDeepTopics(list);
        if (list.length > 0) {
          setSelectedDeepTopic(list[0]);
        } else {
          setSelectedDeepTopic(null);
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadDeepTopics();
  }, [selectedSubTopic]);

  // When selectedDeepTopic changes -> load questions
  useEffect(() => {
    if (!selectedDeepTopic) {
      setQuestions([]);
      return;
    }
    const loadQuestions = async () => {
      try {
        setQuestionsLoading(true);
        const res = await getCloudPracticeQuestionsAPI(Number(selectedDeepTopic.id));
        setQuestions(res?.data?.cloudPracticeQuestions || []);
      } catch (e) {
        console.error(e);
      } finally {
        setQuestionsLoading(false);
      }
    };
    loadQuestions();
  }, [selectedDeepTopic]);

  // Handlers for creating items
  const handleOpenCreate = (type) => {
    setDialogType(type);
    setNewItemName("");
    setDialogOpen(true);
  };

  const handleCreateSubmit = async () => {
    if (!newItemName.trim()) return;
    try {
      if (dialogType === "class") {
        await createCloudClassAPI(newItemName);
        await loadClasses();
      } else if (dialogType === "subject") {
        await createCloudSubjectAPI(Number(selectedClass), newItemName);
        const res = await getCloudSubjectsAPI(Number(selectedClass));
        setSubjects(res?.data?.cloudSubjects || []);
      } else if (dialogType === "topic") {
        await createCloudTopicAPI(Number(selectedSubject), newItemName);
        const res = await getCloudTopicsAPI(Number(selectedSubject));
        setTopics(res?.data?.cloudTopics || []);
      } else if (dialogType === "subtopic") {
        await createCloudSubTopicAPI(Number(selectedTopic), newItemName);
        const res = await getCloudSubTopicsAPI(Number(selectedTopic));
        setSubTopics(res?.data?.cloudSubTopics || []);
      } else if (dialogType === "deeptopic") {
        await createCloudDeepTopicAPI(Number(selectedSubTopic), newItemName);
        const res = await getCloudDeepTopicsAPI(Number(selectedSubTopic));
        setDeepTopics(res?.data?.cloudDeepTopics || []);
      }
      setDialogOpen(false);
      setNewItemName("");
    } catch (e) {
      alert("Error creating item: " + e.message);
    }
  };

  // Bulk Question Ingestion
  const handleBulkUpload = async () => {
    if (!selectedDeepTopic) {
      alert("Please select a Deeper Topic first.");
      return;
    }
    if (!bulkInputText.trim()) {
      alert("Please paste question data.");
      return;
    }

    try {
      setBulkUploading(true);
      let parsedQuestions = [];

      if (bulkFormat === "json") {
        const raw = JSON.parse(bulkInputText);
        parsedQuestions = Array.isArray(raw) ? raw : [raw];
      } else {
        // Simple CSV parser: Question, OptionA, OptionB, OptionC, OptionD, Answer, Difficulty
        const lines = bulkInputText.trim().split("\n");
        parsedQuestions = lines.slice(1).map((line) => {
          const parts = line.split(",").map((s) => s.trim());
          return {
            question: parts[0] || "Sample Question",
            options: [parts[1], parts[2], parts[3], parts[4]].filter(Boolean),
            answer: parts[5] || parts[1] || "",
            difficulty_level: parts[6] || "Medium",
            blooms_id: 1,
          };
        });
      }

      const formatted = parsedQuestions.map((q) => ({
        deep_topic_id: Number(selectedDeepTopic.id),
        blooms_id: q.blooms_id || 1,
        difficulty_level: q.difficulty_level || "Medium",
        question: q.question,
        options: q.options || [],
        answer: q.answer || "",
        solution: q.solution || "",
        label1: q.label1 || "",
        label2: q.label2 || "",
      }));

      await bulkCreateCloudQuestionsAPI(formatted);
      alert(`Successfully added ${formatted.length} questions!`);
      setBulkDialogOpen(false);
      setBulkInputText("");

      // Reload questions
      const res = await getCloudPracticeQuestionsAPI(Number(selectedDeepTopic.id));
      setQuestions(res?.data?.cloudPracticeQuestions || []);
    } catch (err) {
      alert("Failed to ingest questions: " + err.message);
    } finally {
      setBulkUploading(false);
    }
  };

  // Simulation Upload
  const handleSimUploadSubmit = async () => {
    if (!selectedDeepTopic || !simFile) {
      alert("Please choose a ZIP file.");
      return;
    }
    try {
      setSimUploading(true);
      const res = await uploadCloudSimulationAPI(selectedDeepTopic.id, simFile);
      alert("Simulation uploaded successfully!");
      setSimDialogOpen(false);
      setSimFile(null);
      // update state
      setSelectedDeepTopic((prev) => ({
        ...prev,
        simulation_url: res.simulation_url,
      }));
    } catch (e) {
      alert("Upload failed: " + e.message);
    } finally {
      setSimUploading(false);
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1, color: "#1976d2" }}>
        Master Curriculum & Content Manager
      </Typography>
      <Typography variant="body2" sx={{ color: "#666", mb: 3 }}>
        Centrally define Classes, Subjects, Topics, Deeper Topics, Simulations, and Practice Questions.
      </Typography>

      {/* Selectors Bar */}
      <Paper elevation={2} sx={{ p: 2.5, mb: 3, borderRadius: "12px", background: "#f8f9fa" }}>
        <Grid container spacing={2} alignItems="center">
          {/* Class */}
          <Grid item xs={12} sm={6} md={2.4}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>CLASS</Typography>
              <Button size="small" onClick={() => handleOpenCreate("class")} startIcon={<AddIcon />}>Add</Button>
            </Box>
            <FormControl fullWidth size="small">
              <Select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                {classes.map((c) => (
                  <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Subject */}
          <Grid item xs={12} sm={6} md={2.4}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>SUBJECT</Typography>
              <Button size="small" disabled={!selectedClass} onClick={() => handleOpenCreate("subject")} startIcon={<AddIcon />}>Add</Button>
            </Box>
            <FormControl fullWidth size="small" disabled={!selectedClass}>
              <Select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
                {subjects.map((s) => (
                  <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Topic */}
          <Grid item xs={12} sm={6} md={2.4}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>TOPIC</Typography>
              <Button size="small" disabled={!selectedSubject} onClick={() => handleOpenCreate("topic")} startIcon={<AddIcon />}>Add</Button>
            </Box>
            <FormControl fullWidth size="small" disabled={!selectedSubject}>
              <Select value={selectedTopic} onChange={(e) => setSelectedTopic(e.target.value)}>
                {topics.map((t) => (
                  <MenuItem key={t.id} value={t.id}>{t.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* SubTopic */}
          <Grid item xs={12} sm={6} md={2.4}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>SUB-TOPIC</Typography>
              <Button size="small" disabled={!selectedTopic} onClick={() => handleOpenCreate("subtopic")} startIcon={<AddIcon />}>Add</Button>
            </Box>
            <FormControl fullWidth size="small" disabled={!selectedTopic}>
              <Select value={selectedSubTopic} onChange={(e) => setSelectedSubTopic(e.target.value)}>
                {subTopics.map((st) => (
                  <MenuItem key={st.id} value={st.id}>{st.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* DeepTopic */}
          <Grid item xs={12} sm={6} md={2.4}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>DEEPER TOPIC</Typography>
              <Button size="small" disabled={!selectedSubTopic} onClick={() => handleOpenCreate("deeptopic")} startIcon={<AddIcon />}>Add</Button>
            </Box>
            <FormControl fullWidth size="small" disabled={!selectedSubTopic}>
              <Select
                value={selectedDeepTopic?.id || ""}
                onChange={(e) => {
                  const dt = deepTopics.find((d) => d.id === e.target.value);
                  setSelectedDeepTopic(dt || null);
                }}
              >
                {deepTopics.map((dt) => (
                  <MenuItem key={dt.id} value={dt.id}>{dt.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Main Content Area: Selected Deeper Topic Details */}
      {selectedDeepTopic ? (
        <Card sx={{ borderRadius: "12px", border: "1px solid #e0e0e0" }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 3 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, color: "#2c3e50" }}>
                  {selectedDeepTopic.name}
                </Typography>
                <Box sx={{ display: "flex", gap: 1, mt: 0.5 }}>
                  <Chip size="small" label={`ID: ${selectedDeepTopic.id}`} />
                  {selectedDeepTopic.simulation_url ? (
                    <Chip size="small" color="success" icon={<SportsEsportsIcon />} label="Simulation Attached" />
                  ) : (
                    <Chip size="small" color="default" label="No Simulation" />
                  )}
                </Box>
              </Box>

              <Box sx={{ display: "flex", gap: 1.5 }}>
                <Button
                  variant="outlined"
                  startIcon={<CloudUploadIcon />}
                  onClick={() => setSimDialogOpen(true)}
                  sx={{ textTransform: "none", borderRadius: "8px" }}
                >
                  {selectedDeepTopic.simulation_url ? "Update Simulation" : "Upload Simulation ZIP"}
                </Button>
                <Button
                  variant="contained"
                  startIcon={<PlaylistAddIcon />}
                  onClick={() => setBulkDialogOpen(true)}
                  sx={{ textTransform: "none", borderRadius: "8px", background: "#1976d2" }}
                >
                  Bulk Ingest Questions
                </Button>
              </Box>
            </Box>

            {/* Questions Table */}
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
              Practice Questions ({questions.length})
            </Typography>

            {questionsLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}><CircularProgress size={30} /></Box>
            ) : questions.length === 0 ? (
              <Box sx={{ p: 4, textAlign: "center", background: "#fafafa", borderRadius: "8px", border: "1px dashed #ccc" }}>
                <Typography variant="body2" color="text.secondary">
                  No practice questions added yet for this topic. Click <b>Bulk Ingest Questions</b> to upload.
                </Typography>
              </Box>
            ) : (
              <Table size="small" sx={{ border: "1px solid #e0e0e0", borderRadius: "8px" }}>
                <TableHead sx={{ background: "#f5f7fa" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>#</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Question</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Options</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Answer</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Difficulty</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Bloom Level</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {questions.map((q, idx) => (
                    <TableRow key={q.id}>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ maxWidth: 300 }}>{q.question}</TableCell>
                      <TableCell sx={{ maxWidth: 200 }}>
                        {Array.isArray(q.options) ? q.options.join(", ") : JSON.stringify(q.options)}
                      </TableCell>
                      <TableCell><Chip size="small" label={q.answer} color="primary" variant="outlined" /></TableCell>
                      <TableCell><Chip size="small" label={q.difficulty_level || "Medium"} /></TableCell>
                      <TableCell>{q.blooms_id || 1}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      ) : (
        <Paper sx={{ p: 6, textAlign: "center", borderRadius: "12px", border: "1px dashed #bbb" }}>
          <MenuBookIcon sx={{ fontSize: 48, color: "#bbb", mb: 1 }} />
          <Typography variant="h6" color="text.secondary">
            Select a Class, Subject, Topic, and Deeper Topic above to manage content.
          </Typography>
        </Paper>
      )}

      {/* Create Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ textTransform: "capitalize" }}>Add New {dialogType}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label="Name / Title"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateSubmit}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Questions Ingestion Dialog */}
      <Dialog open={bulkDialogOpen} onClose={() => setBulkDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Bulk Ingest Practice Questions</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: "#666", mb: 2 }}>
            Paste questions formatted in JSON or CSV for <b>{selectedDeepTopic?.name}</b>.
          </Typography>

          <Tabs value={bulkFormat} onChange={(e, val) => setBulkFormat(val)} sx={{ mb: 2 }}>
            <Tab label="JSON Format" value="json" />
            <Tab label="CSV Format" value="csv" />
          </Tabs>

          {bulkFormat === "json" ? (
            <TextField
              fullWidth
              multiline
              rows={12}
              placeholder={`[
  {
    "question": "What is the capital of France?",
    "options": ["Berlin", "Madrid", "Paris", "Rome"],
    "answer": "Paris",
    "difficulty_level": "Easy",
    "blooms_id": 1
  }
]`}
              value={bulkInputText}
              onChange={(e) => setBulkInputText(e.target.value)}
            />
          ) : (
            <TextField
              fullWidth
              multiline
              rows={12}
              placeholder={`Question,OptionA,OptionB,OptionC,OptionD,Answer,Difficulty
What is the derivative of x^2?,2x,x,x^3,2,2x,Easy`}
              value={bulkInputText}
              onChange={(e) => setBulkInputText(e.target.value)}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setBulkDialogOpen(false)} disabled={bulkUploading}>Cancel</Button>
          <Button variant="contained" onClick={handleBulkUpload} disabled={bulkUploading}>
            {bulkUploading ? <CircularProgress size={24} /> : "Ingest Questions"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Simulation Upload Dialog */}
      <Dialog open={simDialogOpen} onClose={() => setSimDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Upload Simulation Bundle</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: "#666", mb: 2 }}>
            Upload an interactive HTML5/WebGL simulation ZIP package for <b>{selectedDeepTopic?.name}</b>.
          </Typography>
          <input
            type="file"
            accept=".zip"
            onChange={(e) => setSimFile(e.target.files[0])}
            style={{ marginTop: "8px" }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSimDialogOpen(false)} disabled={simUploading}>Cancel</Button>
          <Button variant="contained" onClick={handleSimUploadSubmit} disabled={simUploading || !simFile}>
            {simUploading ? <CircularProgress size={24} /> : "Upload"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CloudCurriculumManager;
