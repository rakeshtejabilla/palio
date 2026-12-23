import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Divider,
  IconButton,
  Chip,
  LinearProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import * as XLSX from "xlsx";

import {
  getCloudClassesAPI,
  getCloudSubjectsAPI,
  getCloudTopicsAPI,
  getCloudSubTopicsAPI,
  getCloudDeepTopicsAPI,
  createCloudClassAPI,
  createCloudSubjectAPI,
  createCloudTopicAPI,
  createCloudSubTopicAPI,
  createCloudDeepTopicAPI,
  bulkCreateCloudQuestionsAPI,
  recordBulkOperationAPI,
  getBulkOperationLogsAPI,
} from "../../service/services/cloud/curriculumService";

const BulkImportPage = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [dataType, setDataType] = useState("Practice Questions");

  // Hierarchy selections (No school selector per user instruction)
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedSubtopic, setSelectedSubtopic] = useState("");
  const [selectedDeepTopic, setSelectedDeepTopic] = useState("");

  // Hierarchy option lists
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [subtopics, setSubtopics] = useState([]);
  const [deepTopics, setDeepTopics] = useState([]);

  // File & import state
  const [selectedFile, setSelectedFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importHistory, setImportHistory] = useState([]);
  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });

  useEffect(() => {
    loadClasses();
    loadHistory();
  }, []);

  const loadHistory = async (showToast = false) => {
    try {
      setImportHistory(await getBulkOperationLogsAPI("import"));
      if (showToast) setToast({ open: true, message: "Import history refreshed", severity: "info" });
    } catch (e) {
      console.error(e);
      setToast({ open: true, message: "Could not load the import history.", severity: "error" });
    }
  };

  /** e.g. "5th class > English > Chapter 1", for the history */
  const targetLabel = () => {
    const nameOf = (list, id) => list.find((x) => String(x.id) === String(id))?.name;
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

  const loadClasses = async () => {
    try {
      const res = await getCloudClassesAPI();
      setClasses(res?.data?.cloudClasses || []);
    } catch (e) {
      console.error(e);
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

  // Download Excel Template
  const handleDownloadTemplate = () => {
    let wsData = [];
    if (dataType === "Practice Questions") {
      wsData = [
        [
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
        ],
        [
          "Which of the following is an irrational number?",
          "0.5",
          "sqrt(2)",
          "3/4",
          "5",
          "sqrt(2)",
          "medium",
          1,
          "Algebra",
          "Real Numbers",
          "Irrational",
          "MCQ",
          "A number that cannot be written as a simple fraction is irrational.",
        ],
        [
          "What is the value of pi to two decimal places?",
          "3.14",
          "3.20",
          "3.00",
          "3.12",
          "3.14",
          "easy",
          1,
          "Constants",
          "Geometry",
          "Pi",
          "Basics",
          "Pi is approximately 3.14159...",
        ],
      ];
    } else if (dataType === "Deep Topics") {
      wsData = [
        ["Name", "Simulation URL"],
        ["Definition and Examples of Irrational Numbers", ""],
        ["Proof that sqrt(2) is irrational", ""],
      ];
    } else {
      wsData = [
        ["Name"],
        [`Sample ${dataType} 1`],
        [`Sample ${dataType} 2`],
      ];
    }

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    const filename = `${dataType.toLowerCase().replace(/\s+/g, "-")}-template.xlsx`;
    XLSX.writeFile(wb, filename);

    setToast({ open: true, message: `Downloaded ${filename}`, severity: "success" });
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // Execute Import
  const handleImport = async () => {
    if (!selectedFile) return;

    try {
      setImporting(true);
      const reader = new FileReader();

      reader.onload = async (e) => {
        let importedCount = 0;
        let totalRows = null;
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          totalRows = jsonData.length;

          if (dataType === "Practice Questions") {
            const questionsToInsert = jsonData.map((row) => {
              const bloomsRaw = row["Blooms ID"] ?? row["blooms_id"] ?? row["BloomsId"] ?? row["Blooms"] ?? row["blooms"];
              const bloomsParsed = bloomsRaw ? parseInt(bloomsRaw, 10) : undefined;
              return {
                deep_topic_id: parseInt(selectedDeepTopic),
                question: row["Question"] || row["question"] || "",
                options: [
                  String(row["Option A"] ?? row["option_a"] ?? ""),
                  String(row["Option B"] ?? row["option_b"] ?? ""),
                  String(row["Option C"] ?? row["option_c"] ?? ""),
                  String(row["Option D"] ?? row["option_d"] ?? ""),
                ].filter(Boolean),
                answer: String(row["Correct Answer"] ?? row["answer"] ?? ""),
                difficulty_level: String(row["Difficulty"] || row["difficulty"] || "medium").toLowerCase(),
                blooms_id: bloomsParsed && !isNaN(bloomsParsed) ? bloomsParsed : undefined,
                label1: row["Label 1"] || row["label1"] || row["Label1"] || "",
                label2: row["Label 2"] || row["label2"] || row["Label2"] || "",
                label3: row["Label 3"] || row["label3"] || row["Label3"] || "",
                label4: row["Label 4"] || row["label4"] || row["Label4"] || "",
                solution: row["Solution"] || row["solution"] || "",
              };
            });

            await bulkCreateCloudQuestionsAPI(questionsToInsert);
            importedCount = questionsToInsert.length;
          } else if (dataType === "Deep Topics") {
            for (const row of jsonData) {
              const name = row["Name"] || row["name"];
              const simUrl = row["Simulation URL"] || row["simulation_url"] || "";
              if (name) {
                await createCloudDeepTopicAPI(parseInt(selectedSubtopic), name, simUrl);
                importedCount++;
              }
            }
          } else if (dataType === "Subtopics") {
            for (const row of jsonData) {
              const name = row["Name"] || row["name"];
              if (name) {
                await createCloudSubTopicAPI(parseInt(selectedTopic), name);
                importedCount++;
              }
            }
          } else if (dataType === "Topics") {
            for (const row of jsonData) {
              const name = row["Name"] || row["name"];
              if (name) {
                await createCloudTopicAPI(parseInt(selectedSubject), name);
                importedCount++;
              }
            }
          } else if (dataType === "Subjects") {
            for (const row of jsonData) {
              const name = row["Name"] || row["name"];
              if (name) {
                await createCloudSubjectAPI(parseInt(selectedClass), name);
                importedCount++;
              }
            }
          } else if (dataType === "Classes") {
            for (const row of jsonData) {
              const name = row["Name"] || row["name"];
              if (name) {
                await createCloudClassAPI(name);
                importedCount++;
              }
            }
          }

          await recordBulkOperationAPI({
            operation: "import",
            data_type: dataType,
            status: "completed",
            record_count: importedCount,
            total_count: totalRows,
            file_name: selectedFile.name.slice(0, 255),
            file_format: (selectedFile.name.split(".").pop() || "").toLowerCase().slice(0, 10),
            target: targetLabel().slice(0, 500) || null,
          });
          loadHistory();

          setImportResult({ count: importedCount, type: dataType });
          setActiveStep(2);
          setToast({ open: true, message: `Successfully imported ${importedCount} records!`, severity: "success" });
        } catch (err) {
          console.error(err);
          setToast({ open: true, message: `Import error: ${err}`, severity: "error" });
          await recordBulkOperationAPI({
            operation: "import",
            data_type: dataType,
            status: "failed",
            record_count: importedCount,
            total_count: totalRows,
            file_name: selectedFile.name.slice(0, 255),
            file_format: (selectedFile.name.split(".").pop() || "").toLowerCase().slice(0, 10),
            target: targetLabel().slice(0, 500) || null,
            error_message: String(err?.message || err).slice(0, 2000),
          });
          loadHistory();
        } finally {
          setImporting(false);
        }
      };

      reader.readAsArrayBuffer(selectedFile);
    } catch (err) {
      console.error(err);
      setImporting(false);
    }
  };

  const steps = ["Configure", "Upload File", "Monitor Progress"];

  // Hierarchy validation
  const isHierarchyValid = () => {
    if (dataType === "Classes") return true;
    if (dataType === "Subjects") return !!selectedClass;
    if (dataType === "Topics") return !!selectedClass && !!selectedSubject;
    if (dataType === "Subtopics") return !!selectedClass && !!selectedSubject && !!selectedTopic;
    if (dataType === "Deep Topics") return !!selectedClass && !!selectedSubject && !!selectedTopic && !!selectedSubtopic;
    if (dataType === "Practice Questions") return !!selectedClass && !!selectedSubject && !!selectedTopic && !!selectedSubtopic && !!selectedDeepTopic;
    return false;
  };

  return (
    <Box sx={{ p: 3, backgroundColor: "#f8fafc", minHeight: "100vh" }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
          Bulk Data Import
        </Typography>
        <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
          Upload CSV or Excel files to bulk-import academic data into PALIO.
        </Typography>
      </Box>

      {/* Main Grid: Left Wizard (70%) + Right History (30%) */}
      <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
        {/* Left Column: Import Wizard */}
        <Box sx={{ flex: "1 1 600px" }}>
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

            {/* Step 1: Configure */}
            {activeStep === 0 && (
              <Box>
                <FormControl fullWidth size="small" sx={{ mb: 3 }}>
                  <InputLabel>Data Type *</InputLabel>
                  <Select
                    value={dataType}
                    label="Data Type *"
                    onChange={(e) => setDataType(e.target.value)}
                    sx={{ borderRadius: "8px" }}
                  >
                    <MenuItem value="Practice Questions">Practice Questions</MenuItem>
                    <MenuItem value="Deep Topics">Deep Topics</MenuItem>
                    <MenuItem value="Subtopics">Subtopics</MenuItem>
                    <MenuItem value="Topics">Topics</MenuItem>
                    <MenuItem value="Subjects">Subjects</MenuItem>
                    <MenuItem value="Classes">Classes</MenuItem>
                  </Select>
                </FormControl>

                {/* Target Hierarchy Box (NO SCHOOL selector per user instructions) */}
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
                    Select Target Hierarchy for {dataType}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2 }}>
                    Select the destination path where these items will be imported. All uploaded records will automatically map to this hierarchy.
                  </Typography>

                  {dataType !== "Classes" && (
                    <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                      <InputLabel>1. Class *</InputLabel>
                      <Select
                        value={selectedClass}
                        label="1. Class *"
                        onChange={(e) => handleClassChange(e.target.value)}
                        sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                      >
                        {classes.map((c) => (
                          <MenuItem key={c.id} value={c.id}>
                            {c.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {["Topics", "Subtopics", "Deep Topics", "Practice Questions"].includes(dataType) && (
                    <FormControl fullWidth size="small" sx={{ mb: 2 }} disabled={!selectedClass}>
                      <InputLabel>2. Subject *</InputLabel>
                      <Select
                        value={selectedSubject}
                        label="2. Subject *"
                        onChange={(e) => handleSubjectChange(e.target.value)}
                        sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                      >
                        {subjects.map((s) => (
                          <MenuItem key={s.id} value={s.id}>
                            {s.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {["Subtopics", "Deep Topics", "Practice Questions"].includes(dataType) && (
                    <FormControl fullWidth size="small" sx={{ mb: 2 }} disabled={!selectedSubject}>
                      <InputLabel>3. Topic *</InputLabel>
                      <Select
                        value={selectedTopic}
                        label="3. Topic *"
                        onChange={(e) => handleTopicChange(e.target.value)}
                        sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                      >
                        {topics.map((t) => (
                          <MenuItem key={t.id} value={t.id}>
                            {t.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {["Deep Topics", "Practice Questions"].includes(dataType) && (
                    <FormControl fullWidth size="small" sx={{ mb: 2 }} disabled={!selectedTopic}>
                      <InputLabel>4. Subtopic *</InputLabel>
                      <Select
                        value={selectedSubtopic}
                        label="4. Subtopic *"
                        onChange={(e) => handleSubtopicChange(e.target.value)}
                        sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                      >
                        {subtopics.map((st) => (
                          <MenuItem key={st.id} value={st.id}>
                            {st.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}

                  {dataType === "Practice Questions" && (
                    <FormControl fullWidth size="small" sx={{ mb: 1 }} disabled={!selectedSubtopic}>
                      <InputLabel>5. Deep Topic *</InputLabel>
                      <Select
                        value={selectedDeepTopic}
                        label="5. Deep Topic *"
                        onChange={(e) => setSelectedDeepTopic(e.target.value)}
                        sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
                      >
                        {deepTopics.map((dt) => (
                          <MenuItem key={dt.id} value={dt.id}>
                            {dt.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                </Paper>

                {/* Template download link button */}
                <Box sx={{ mb: 4 }}>
                  <Button
                    variant="outlined"
                    startIcon={<FileDownloadOutlinedIcon />}
                    onClick={handleDownloadTemplate}
                    sx={{
                      textTransform: "none",
                      borderRadius: "20px",
                      borderColor: "#93c5fd",
                      color: "#2563eb",
                      fontSize: "12px",
                      fontWeight: 600,
                      py: 0.6,
                      px: 2,
                      mb: 1,
                    }}
                  >
                    DOWNLOAD EXCEL TEMPLATE FOR {dataType.toUpperCase()}
                  </Button>
                  <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                    Download the simplified template (.xlsx), fill in your items (one column for names/questions), and upload.
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  disabled={!isHierarchyValid()}
                  onClick={() => setActiveStep(1)}
                  sx={{
                    textTransform: "none",
                    borderRadius: "8px",
                    backgroundColor: "#2563eb",
                    fontWeight: 600,
                    px: 3,
                    py: 1,
                  }}
                >
                  NEXT: UPLOAD FILE
                </Button>
              </Box>
            )}

            {/* Step 2: Upload File */}
            {activeStep === 1 && (
              <Box>
                <Box
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  sx={{
                    border: "2px dashed #cbd5e1",
                    borderRadius: "12px",
                    p: 5,
                    textAlign: "center",
                    backgroundColor: "#f8fafc",
                    cursor: "pointer",
                    mb: 3,
                    "&:hover": { borderColor: "#3b82f6", backgroundColor: "#f0f9ff" },
                  }}
                  onClick={() => document.getElementById("file-input").click()}
                >
                  <input
                    type="file"
                    id="file-input"
                    accept=".xlsx,.xls,.csv"
                    style={{ display: "none" }}
                    onChange={handleFileSelect}
                  />
                  <CloudUploadOutlinedIcon sx={{ fontSize: 48, color: "#3b82f6", mb: 1.5 }} />
                  <Typography variant="body1" sx={{ fontWeight: 600, color: "#1e293b" }}>
                    {selectedFile ? selectedFile.name : "Choose a file or drag & drop it here"}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#64748b", mt: 0.5, display: "block" }}>
                    Excel (.xlsx, .xls) or CSV files up to 25MB
                  </Typography>
                </Box>

                {importing && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ color: "#64748b", mb: 1 }}>
                      Importing records...
                    </Typography>
                    <LinearProgress />
                  </Box>
                )}

                <Box sx={{ display: "flex", gap: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={() => setActiveStep(0)}
                    disabled={importing}
                    sx={{ textTransform: "none", borderRadius: "8px" }}
                  >
                    Back
                  </Button>
                  <Button
                    variant="contained"
                    disabled={!selectedFile || importing}
                    onClick={handleImport}
                    sx={{
                      textTransform: "none",
                      borderRadius: "8px",
                      backgroundColor: "#2563eb",
                      fontWeight: 600,
                      px: 3,
                    }}
                  >
                    IMPORT DATA
                  </Button>
                </Box>
              </Box>
            )}

            {/* Step 3: Monitor Progress */}
            {activeStep === 2 && (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <CheckCircleOutlineIcon sx={{ fontSize: 64, color: "#16a34a", mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
                  Import Completed Successfully!
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b", mt: 1, mb: 4 }}>
                  Successfully imported {importResult?.count} {importResult?.type} records into the cloud database.
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => {
                    setActiveStep(0);
                    setSelectedFile(null);
                    setImportResult(null);
                  }}
                  sx={{
                    textTransform: "none",
                    borderRadius: "8px",
                    backgroundColor: "#2563eb",
                    fontWeight: 600,
                  }}
                >
                  Import Another File
                </Button>
              </Box>
            )}
          </Card>
        </Box>

        {/* Right Column: Import History matching Image 5 */}
        <Box sx={{ flex: "1 1 300px" }}>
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
                Import History
              </Typography>
              <IconButton
                size="small"
                aria-label="Refresh import history"
                title="Refresh"
                onClick={() => loadHistory(true)}
              >
                <RefreshIcon sx={{ fontSize: 18, color: "#64748b" }} />
              </IconButton>
            </Box>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              {importHistory.length === 0 ? (
                <Typography variant="body2" sx={{ color: "#94a3b8", textAlign: "center", py: 4 }}>
                  No recent imports
                </Typography>
              ) : (
                importHistory.map((item) => (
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
                    <Typography variant="body2" sx={{ fontWeight: 700, color: "#1e293b" }}>
                      {item.type}
                    </Typography>
                    <Chip
                      label={item.status}
                      size="small"
                      icon={
                        item.status === "failed" ? undefined : (
                          <CheckCircleOutlineIcon sx={{ fontSize: "14px !important", color: "#15803d !important" }} />
                        )
                      }
                      sx={{
                        backgroundColor: item.status === "failed" ? "#fee2e2" : "#dcfce7",
                        color: item.status === "failed" ? "#b91c1c" : "#15803d",
                        fontWeight: 600,
                        fontSize: "11px",
                        height: 22,
                      }}
                    />
                  </Box>
                  <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                    {item.records}
                    {item.fileName ? ` · ${item.fileName}` : ""}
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

export default BulkImportPage;
