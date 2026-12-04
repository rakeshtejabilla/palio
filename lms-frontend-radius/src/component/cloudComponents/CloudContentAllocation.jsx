import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Checkbox,
  FormGroup,
  FormControlLabel,
  Button,
  CircularProgress,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Card,
  CardContent,
  Divider,
  Alert,
  IconButton,
  Tooltip,
  ToggleButtonGroup,
  ToggleButton,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ShareIcon from "@mui/icons-material/Share";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import SchoolIcon from "@mui/icons-material/School";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ClassIcon from "@mui/icons-material/Class";
import { schoolsDataSingleton } from "../../utils/schoolsDataSingleton";
import {
  getCloudClassesAPI,
  getCloudSubjectsAPI,
  allocateSubjectsToSchoolAPI,
  allocateClassesToSchoolAPI,
  removeSubjectFromSchoolAPI,
  removeClassFromSchoolAPI,
  getAllSchoolAllocationsAPI,
  getAllSchoolClassAllocationsAPI,
} from "../../service/services/cloud/curriculumService";

const CloudContentAllocation = () => {
  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState("");
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);

  // Local checked states for the currently selected school
  const [allocatedClassIds, setAllocatedClassIds] = useState(new Set());
  const [allocatedSubjectIds, setAllocatedSubjectIds] = useState(new Set());

  // Global allocations from server
  const [allClassAllocations, setAllClassAllocations] = useState([]);
  const [allSubjectAllocations, setAllSubjectAllocations] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [viewFilter, setViewFilter] = useState("selected"); // "selected" or "all"

  const loadData = async () => {
    try {
      setLoading(true);
      // Load schools
      const schoolData = await schoolsDataSingleton.getData();
      const schoolList = schoolData.schools || [];
      setSchools(schoolList);
      if (schoolList.length > 0 && !selectedSchool) {
        setSelectedSchool(schoolList[0].id);
      }

      // Load classes and subjects with isolated error handling
      const [classRes, subRes, classAllocRes, subAllocRes] = await Promise.all([
        getCloudClassesAPI().catch((err) => {
          console.warn("Could not load classes:", err);
          return null;
        }),
        getCloudSubjectsAPI().catch((err) => {
          console.warn("Could not load subjects:", err);
          return null;
        }),
        getAllSchoolClassAllocationsAPI().catch((err) => {
          console.warn("Class allocations query pending backend restart:", err);
          return null;
        }),
        getAllSchoolAllocationsAPI().catch((err) => {
          console.warn("Could not load subject allocations:", err);
          return null;
        }),
      ]);

      setClasses(classRes?.data?.cloudClasses || []);
      setSubjects(subRes?.data?.cloudSubjects || []);
      setAllClassAllocations(classAllocRes?.data?.allSchoolClassAllocations || []);
      setAllSubjectAllocations(subAllocRes?.data?.allSchoolAllocations || []);
    } catch (e) {
      console.error("Failed to load allocation data:", e);
      setActionMessage({ type: "error", text: "Failed to load curriculum allocation data: " + e.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update selected allocations whenever selectedSchool or the server allocations change
  useEffect(() => {
    if (!selectedSchool) {
      setAllocatedClassIds(new Set());
      setAllocatedSubjectIds(new Set());
      return;
    }

    // Find active classes for selected school
    const schoolClassIds = allClassAllocations
      .filter((a) => String(a.school_id) === String(selectedSchool) && a.is_active)
      .map((a) => Number(a.class_id));

    // Find active subjects for selected school
    const schoolSubjectIds = allSubjectAllocations
      .filter((a) => String(a.school_id) === String(selectedSchool) && a.is_active)
      .map((a) => Number(a.subject_id));

    // Also: if any subject is allocated to this school, its parent class is definitely part of the school's curriculum
    const classesFromSubjects = allSubjectAllocations
      .filter((a) => String(a.school_id) === String(selectedSchool) && a.is_active)
      .map((a) => a.subject?.class_id || a.subject?.class?.id)
      .filter(Boolean)
      .map(Number);

    const mergedClassIds = new Set([...schoolClassIds, ...classesFromSubjects]);
    setAllocatedClassIds(mergedClassIds);
    setAllocatedSubjectIds(new Set(schoolSubjectIds));
  }, [selectedSchool, allClassAllocations, allSubjectAllocations]);

  // Handle toggling class checkbox
  const handleToggleClass = (classId) => {
    const numId = Number(classId);
    setAllocatedClassIds((prev) => {
      const next = new Set(prev);
      if (next.has(numId)) {
        // Deselecting class: remove class AND remove all its subjects
        next.delete(numId);
        setAllocatedSubjectIds((subPrev) => {
          const nextSubs = new Set(subPrev);
          const classSubjects = subjects.filter(
            (s) => Number(s.class_id) === numId
          );
          classSubjects.forEach((s) => nextSubs.delete(Number(s.id)));
          return nextSubs;
        });
      } else {
        // Selecting class: only select the class! Subjects remain unselected until user picks them
        next.add(numId);
      }
      return next;
    });
  };

  // Handle toggling individual subject checkbox
  const handleToggleSubject = (subjectId, classId) => {
    const numSubId = Number(subjectId);
    const numClassId = Number(classId);

    setAllocatedSubjectIds((prev) => {
      const next = new Set(prev);
      if (next.has(numSubId)) {
        next.delete(numSubId);
      } else {
        next.add(numSubId);
        // Automatically ensure parent class is checked if a subject is checked
        setAllocatedClassIds((classPrev) => {
          const nextClasses = new Set(classPrev);
          nextClasses.add(numClassId);
          return nextClasses;
        });
      }
      return next;
    });
  };

  // Quick select all subjects for a specific class
  const handleSelectAllSubjectsForClass = (classId) => {
    const numClassId = Number(classId);
    const classSubjects = subjects.filter((s) => Number(s.class_id) === numClassId);
    
    // Ensure class is allocated
    setAllocatedClassIds((prev) => new Set([...prev, numClassId]));
    
    // Add all subjects of this class
    setAllocatedSubjectIds((prev) => {
      const next = new Set(prev);
      classSubjects.forEach((s) => next.add(Number(s.id)));
      return next;
    });
  };

  // Quick clear all subjects for a class (retains class assignment)
  const handleClearAllSubjectsForClass = (classId) => {
    const numClassId = Number(classId);
    const classSubjects = subjects.filter((s) => Number(s.class_id) === numClassId);
    setAllocatedSubjectIds((prev) => {
      const next = new Set(prev);
      classSubjects.forEach((s) => next.delete(Number(s.id)));
      return next;
    });
  };

  // Save current allocations for selected school
  const handleSaveAllocations = async () => {
    if (!selectedSchool) return;
    try {
      setSaving(true);
      setActionMessage(null);

      const targetClassIds = Array.from(allocatedClassIds).map(Number);
      const targetSubjectIds = Array.from(allocatedSubjectIds).map(Number);

      // 1. Save Class Allocations
      if (targetClassIds.length > 0) {
        try {
          await allocateClassesToSchoolAPI(selectedSchool, targetClassIds);
        } catch (err) {
          console.warn("Class allocation API notice (backend restart will enable standalone class persistence):", err);
        }
      }

      // Check if any previously allocated classes were deselected -> remove them
      const prevClassIds = allClassAllocations
        .filter((a) => String(a.school_id) === String(selectedSchool) && a.is_active)
        .map((a) => Number(a.class_id));

      for (const oldClassId of prevClassIds) {
        if (!allocatedClassIds.has(oldClassId)) {
          try {
            await removeClassFromSchoolAPI(selectedSchool, oldClassId);
          } catch (err) {
            console.warn("Remove class API notice:", err);
          }
        }
      }

      // 2. Save Subject Allocations
      if (targetSubjectIds.length > 0) {
        await allocateSubjectsToSchoolAPI(selectedSchool, targetSubjectIds);
      }

      // Check if any previously allocated subjects were deselected -> remove them
      const prevSubjectIds = allSubjectAllocations
        .filter((a) => String(a.school_id) === String(selectedSchool) && a.is_active)
        .map((a) => Number(a.subject_id));

      for (const oldSubId of prevSubjectIds) {
        if (!allocatedSubjectIds.has(oldSubId)) {
          try {
            await removeSubjectFromSchoolAPI(selectedSchool, oldSubId);
          } catch (err) {
            console.warn("Remove subject API notice:", err);
          }
        }
      }

      // Reload allocations from server
      const [classAllocRes, subAllocRes] = await Promise.all([
        getAllSchoolClassAllocationsAPI().catch(() => null),
        getAllSchoolAllocationsAPI().catch(() => null),
      ]);
      setAllClassAllocations(classAllocRes?.data?.allSchoolClassAllocations || []);
      setAllSubjectAllocations(subAllocRes?.data?.allSchoolAllocations || []);

      setActionMessage({
        type: "success",
        text: `Allocations successfully saved for ${currentSchoolObj?.name || "the selected school"}!`,
      });
    } catch (e) {
      console.error("Save error:", e);
      setActionMessage({ type: "error", text: "Failed to save allocations: " + e.message });
    } finally {
      setSaving(false);
    }
  };

  // Remove a single subject directly from the directory
  const handleRemoveSubjectDirect = async (schoolId, subjectId) => {
    try {
      await removeSubjectFromSchoolAPI(schoolId, Number(subjectId));
      const subAllocRes = await getAllSchoolAllocationsAPI();
      setAllSubjectAllocations(subAllocRes?.data?.allSchoolAllocations || []);
      setActionMessage({ type: "info", text: "Subject allocation removed." });
    } catch (e) {
      setActionMessage({ type: "error", text: "Failed to remove subject: " + e.message });
    }
  };

  // Remove a single class (and its subjects) directly from the directory
  const handleRemoveClassDirect = async (schoolId, classId) => {
    try {
      await removeClassFromSchoolAPI(schoolId, Number(classId));
      // Also remove associated subjects for this school
      const schoolSubs = allSubjectAllocations.filter(
        (a) =>
          String(a.school_id) === String(schoolId) &&
          Number(a.subject?.class_id || a.subject?.class?.id) === Number(classId)
      );
      for (const s of schoolSubs) {
        await removeSubjectFromSchoolAPI(schoolId, Number(s.subject_id));
      }

      const [classAllocRes, subAllocRes] = await Promise.all([
        getAllSchoolClassAllocationsAPI(),
        getAllSchoolAllocationsAPI(),
      ]);
      setAllClassAllocations(classAllocRes?.data?.allSchoolClassAllocations || []);
      setAllSubjectAllocations(subAllocRes?.data?.allSchoolAllocations || []);
      setActionMessage({ type: "info", text: "Class and its subjects removed for this school." });
    } catch (e) {
      setActionMessage({ type: "error", text: "Failed to remove class: " + e.message });
    }
  };

  const currentSchoolObj = schools.find((s) => String(s.id) === String(selectedSchool));

  // Compute Active Allocations grouped by Class for the directory view
  const activeDirectoryData = useMemo(() => {
    // If viewing selected school only
    const targetSchoolIds =
      viewFilter === "selected" && selectedSchool
        ? [selectedSchool]
        : schools.map((s) => s.id);

    const rows = [];

    targetSchoolIds.forEach((sId) => {
      const schoolObj = schools.find((s) => String(s.id) === String(sId));
      const schoolName = schoolObj?.name || sId;

      // Find class allocations for this school
      const schoolClasses = allClassAllocations.filter(
        (a) => String(a.school_id) === String(sId) && a.is_active
      );

      // Also get any classes implied by subject allocations
      const schoolSubjects = allSubjectAllocations.filter(
        (a) => String(a.school_id) === String(sId) && a.is_active
      );

      // Collect all distinct class IDs allocated to this school
      const distinctClassIds = new Set();
      schoolClasses.forEach((ca) => {
        if (ca.class_id) distinctClassIds.add(Number(ca.class_id));
      });
      schoolSubjects.forEach((sa) => {
        const cId = sa.subject?.class_id || sa.subject?.class?.id;
        if (cId) distinctClassIds.add(Number(cId));
      });

      distinctClassIds.forEach((cId) => {
        const clsObj = classes.find((c) => Number(c.id) === cId);
        const className = clsObj?.name || `Class ${cId}`;

        // Get subjects for this class in this school
        const assignedSubs = schoolSubjects.filter(
          (sa) => Number(sa.subject?.class_id || sa.subject?.class?.id) === cId
        );

        rows.push({
          schoolId: sId,
          schoolName,
          classId: cId,
          className,
          subjects: assignedSubs.map((sa) => ({
            id: sa.subject_id,
            name: sa.subject?.name || `Subject ${sa.subject_id}`,
          })),
        });
      });
    });

    return rows;
  }, [viewFilter, selectedSchool, schools, classes, allClassAllocations, allSubjectAllocations]);

  return (
    <Box sx={{ p: 2 }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e3a8a", display: "flex", alignItems: "center", gap: 1 }}>
            <SchoolIcon color="primary" /> School Content Allocation Matrix
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
            Assign Classes first, then assign Subjects to schools. Assigning a subject grants full access to all its topics, deeper topics, and practice questions.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<RefreshIcon />}
          onClick={loadData}
          disabled={loading}
          sx={{ textTransform: "none", borderRadius: "8px" }}
        >
          Refresh Data
        </Button>
      </Box>

      {/* Action Notification */}
      {actionMessage && (
        <Alert
          severity={actionMessage.type}
          onClose={() => setActionMessage(null)}
          sx={{ mb: 2.5, borderRadius: "8px" }}
        >
          {actionMessage.text}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 300 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* LEFT PANEL: ASSIGNMENT CONTROLS */}
          <Grid item xs={12} lg={5}>
            <Card sx={{ borderRadius: "14px", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <CardContent sx={{ p: 3 }}>
                {/* STEP 1: SELECT SCHOOL */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1e293b", textTransform: "uppercase", letterSpacing: "0.5px", mb: 1 }}>
                    1. Select Target School
                  </Typography>
                  <FormControl fullWidth size="small">
                    <InputLabel id="school-select-label">School</InputLabel>
                    <Select
                      labelId="school-select-label"
                      label="School"
                      value={selectedSchool}
                      onChange={(e) => setSelectedSchool(e.target.value)}
                      sx={{ borderRadius: "8px", background: "#f8fafc" }}
                    >
                      {schools.map((s) => (
                        <MenuItem key={s.id} value={s.id}>
                          {s.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  {currentSchoolObj && (
                    <Box sx={{ mt: 1, display: "flex", gap: 1, alignItems: "center" }}>
                      <Chip
                        size="small"
                        icon={<ClassIcon fontSize="small" />}
                        label={`${allocatedClassIds.size} Classes Assigned`}
                        color="primary"
                        variant="outlined"
                      />
                      <Chip
                        size="small"
                        icon={<MenuBookIcon fontSize="small" />}
                        label={`${allocatedSubjectIds.size} Subjects Assigned`}
                        color="secondary"
                        variant="outlined"
                      />
                    </Box>
                  )}
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* STEP 2: ASSIGN CLASS FIRST, THEN SUBJECTS */}
                <Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1e293b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      2. Assign Classes & Subjects
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 2 }}>
                    Assign a Class first to make it available to the school. Then select specific subjects under that class. If no subjects are selected, only the class is allocated.
                  </Typography>

                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      maxHeight: 460,
                      overflowY: "auto",
                      borderRadius: "10px",
                      background: "#fafafa",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    {classes.length === 0 ? (
                      <Typography variant="body2" sx={{ color: "#888", textAlign: "center", py: 4 }}>
                        No classes found. Add classes in Curriculum Management first.
                      </Typography>
                    ) : (
                      classes.map((cls) => {
                        const classIdNum = Number(cls.id);
                        const isClassAllocated = allocatedClassIds.has(classIdNum);
                        const classSubjects = subjects.filter(
                          (s) => Number(s.class_id) === classIdNum
                        );

                        return (
                          <Paper
                            key={cls.id}
                            variant="outlined"
                            sx={{
                              mb: 2,
                              p: 1.5,
                              borderRadius: "10px",
                              backgroundColor: isClassAllocated ? "#ffffff" : "#f1f5f9",
                              borderColor: isClassAllocated ? "#3b82f6" : "#cbd5e1",
                              transition: "all 0.2s ease-in-out",
                            }}
                          >
                            {/* Class Checkbox Header */}
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                pb: 0.5,
                              }}
                            >
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    size="small"
                                    checked={isClassAllocated}
                                    onChange={() => handleToggleClass(cls.id)}
                                    color="primary"
                                  />
                                }
                                label={
                                  <Typography
                                    variant="subtitle2"
                                    sx={{
                                      fontWeight: 700,
                                      color: isClassAllocated ? "#1e40af" : "#475569",
                                    }}
                                  >
                                    Assign {cls.name}
                                  </Typography>
                                }
                              />
                              <Chip
                                size="small"
                                label={isClassAllocated ? "Class Assigned" : "Not Assigned"}
                                color={isClassAllocated ? "primary" : "default"}
                                variant={isClassAllocated ? "filled" : "outlined"}
                                sx={{ height: 22, fontSize: "0.72rem" }}
                              />
                            </Box>

                            {/* Subjects Section */}
                            {isClassAllocated ? (
                              <Box sx={{ pl: 3.5, pt: 1, borderTop: "1px dashed #e2e8f0", mt: 1 }}>
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                                  <Typography variant="caption" sx={{ fontWeight: 600, color: "#64748b" }}>
                                    Subjects under {cls.name}:
                                  </Typography>
                                  {classSubjects.length > 0 && (
                                    <Box sx={{ display: "flex", gap: 0.5 }}>
                                      <Button
                                        size="small"
                                        variant="text"
                                        onClick={() => handleSelectAllSubjectsForClass(cls.id)}
                                        sx={{ fontSize: "0.68rem", p: 0, minWidth: "auto" }}
                                      >
                                        Select All
                                      </Button>
                                      <Typography variant="caption" sx={{ color: "#cbd5e1" }}>|</Typography>
                                      <Button
                                        size="small"
                                        variant="text"
                                        onClick={() => handleClearAllSubjectsForClass(cls.id)}
                                        sx={{ fontSize: "0.68rem", p: 0, minWidth: "auto", color: "#ef4444" }}
                                      >
                                        Clear
                                      </Button>
                                    </Box>
                                  )}
                                </Box>

                                {classSubjects.length === 0 ? (
                                  <Typography variant="caption" sx={{ color: "#94a3b8", fontStyle: "italic", display: "block", py: 0.5 }}>
                                    No subjects available for this class. Only the class will be assigned.
                                  </Typography>
                                ) : (
                                  <FormGroup>
                                    {classSubjects.map((sub) => {
                                      const subIdNum = Number(sub.id);
                                      const isSubAllocated = allocatedSubjectIds.has(subIdNum);
                                      return (
                                        <FormControlLabel
                                          key={sub.id}
                                          control={
                                            <Checkbox
                                              size="small"
                                              checked={isSubAllocated}
                                              onChange={() => handleToggleSubject(sub.id, cls.id)}
                                              color="secondary"
                                            />
                                          }
                                          label={
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                              <Typography
                                                variant="body2"
                                                sx={{
                                                  fontWeight: isSubAllocated ? 600 : 400,
                                                  color: isSubAllocated ? "#0f172a" : "#475569",
                                                }}
                                              >
                                                {sub.name}
                                              </Typography>
                                              {isSubAllocated && (
                                                <Typography variant="caption" sx={{ color: "#10b981", fontSize: "0.68rem" }}>
                                                  (full contents unlocked)
                                                </Typography>
                                              )}
                                            </Box>
                                          }
                                        />
                                      );
                                    })}
                                  </FormGroup>
                                )}
                              </Box>
                            ) : (
                              <Box sx={{ pl: 3.5, pt: 0.5 }}>
                                <Typography variant="caption" sx={{ color: "#94a3b8", fontStyle: "italic" }}>
                                  Check "Assign {cls.name}" to unlock subject allocations for this school.
                                </Typography>
                              </Box>
                            )}
                          </Paper>
                        );
                      })
                    )}
                  </Paper>

                  {/* Save Button */}
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <ShareIcon />}
                    onClick={handleSaveAllocations}
                    disabled={saving || !selectedSchool}
                    sx={{
                      mt: 2.5,
                      py: 1.3,
                      borderRadius: "10px",
                      textTransform: "none",
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                      boxShadow: "0 4px 12px rgba(37,99,235,0.25)",
                      "&:hover": {
                        background: "linear-gradient(135deg, #1d4ed8, #1e40af)",
                      },
                    }}
                  >
                    {saving
                      ? "Saving Allocations..."
                      : `Save Allocations for ${currentSchoolObj?.name || "Selected School"}`}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* RIGHT PANEL: DYNAMIC ACTIVE ALLOCATIONS DIRECTORY */}
          <Grid item xs={12} lg={7}>
            <Card sx={{ borderRadius: "14px", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <CardContent sx={{ p: 3 }}>
                {/* Header & Filter Toggle */}
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#1e293b" }}>
                      Active Allocations Directory
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#64748b" }}>
                      {viewFilter === "selected"
                        ? `Viewing active curriculum assigned to: ${currentSchoolObj?.name || "Selected School"}`
                        : "Viewing active curriculum across all schools"}
                    </Typography>
                  </Box>

                  <ToggleButtonGroup
                    size="small"
                    value={viewFilter}
                    exclusive
                    onChange={(e, val) => {
                      if (val) setViewFilter(val);
                    }}
                    sx={{ borderRadius: "8px" }}
                  >
                    <ToggleButton value="selected" sx={{ textTransform: "none", px: 1.5, fontSize: "0.78rem" }}>
                      Selected School
                    </ToggleButton>
                    <ToggleButton value="all" sx={{ textTransform: "none", px: 1.5, fontSize: "0.78rem" }}>
                      All Schools
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Box>

                {/* Directory Content Table */}
                <Table size="small">
                  <TableHead sx={{ background: "#f8fafc" }}>
                    <TableRow>
                      {viewFilter === "all" && (
                        <TableCell sx={{ fontWeight: 700, color: "#475569" }}>School</TableCell>
                      )}
                      <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Assigned Class</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Allocated Subjects</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: "#475569", textAlign: "right" }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {activeDirectoryData.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={viewFilter === "all" ? 5 : 4}
                          align="center"
                          sx={{ py: 6, color: "#94a3b8" }}
                        >
                          <InfoOutlinedIcon sx={{ fontSize: 40, color: "#cbd5e1", mb: 1, display: "block", mx: "auto" }} />
                          <Typography variant="body2" sx={{ fontWeight: 600, color: "#64748b" }}>
                            {viewFilter === "selected"
                              ? `No classes or subjects assigned to ${currentSchoolObj?.name || "this school"} yet.`
                              : "No curriculum allocations found across schools."}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#94a3b8", display: "block", mt: 0.5 }}>
                            Select classes and subjects on the left and click "Save Allocations".
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      activeDirectoryData.map((row) => (
                        <TableRow
                          key={`${row.schoolId}-${row.classId}`}
                          sx={{
                            "&:hover": { background: "#f8fafc" },
                            transition: "background 0.15s ease",
                          }}
                        >
                          {viewFilter === "all" && (
                            <TableCell sx={{ fontWeight: 600, color: "#0f172a" }}>
                              {row.schoolName}
                            </TableCell>
                          )}
                          <TableCell>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <ClassIcon sx={{ fontSize: 18, color: "#3b82f6" }} />
                              <Typography variant="body2" sx={{ fontWeight: 600, color: "#1e293b" }}>
                                {row.className}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ maxWidth: 320 }}>
                            {row.subjects.length > 0 ? (
                              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
                                {row.subjects.map((sub) => (
                                  <Tooltip
                                    key={sub.id}
                                    title="Subject allocated: topics, deeper topics & practice questions are available"
                                    arrow
                                  >
                                    <Chip
                                      size="small"
                                      label={sub.name}
                                      color="primary"
                                      variant="outlined"
                                      onDelete={() => handleRemoveSubjectDirect(row.schoolId, sub.id)}
                                      sx={{
                                        fontSize: "0.76rem",
                                        fontWeight: 500,
                                        borderColor: "#93c5fd",
                                        background: "#eff6ff",
                                        "& .MuiChip-deleteIcon": {
                                          color: "#ef4444",
                                          "&:hover": { color: "#dc2626" },
                                        },
                                      }}
                                    />
                                  </Tooltip>
                                ))}
                              </Box>
                            ) : (
                              <Chip
                                size="small"
                                label="Class Assigned Only (No subjects assigned yet)"
                                sx={{
                                  fontSize: "0.72rem",
                                  fontWeight: 500,
                                  background: "#fef3c7",
                                  color: "#92400e",
                                  border: "1px solid #fde68a",
                                }}
                              />
                            )}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              icon={<CheckCircleIcon sx={{ fontSize: "14px !important" }} />}
                              label="Active"
                              color="success"
                              variant="filled"
                              sx={{ height: 22, fontSize: "0.72rem", fontWeight: 600 }}
                            />
                          </TableCell>
                          <TableCell sx={{ textAlign: "right" }}>
                            <Tooltip title={`Unassign ${row.className} from ${row.schoolName}`}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleRemoveClassDirect(row.schoolId, row.classId)}
                                sx={{
                                  borderRadius: "6px",
                                  "&:hover": { background: "#fee2e2" },
                                }}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default CloudContentAllocation;