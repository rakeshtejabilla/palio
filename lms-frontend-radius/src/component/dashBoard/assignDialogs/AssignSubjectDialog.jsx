import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Modal,
  Stack,
  TextField,
  Typography,
  FormControl,
  InputLabel,
  OutlinedInput,
  Select,
  MenuItem,
  Chip,
  ListItemText,
  Checkbox,
  Snackbar,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  assignSubjectToTeacherApi,
  assignSubjectToUserApi,
  getAllClassesApi,
} from "../../../service/services/localClassesPalioManagementApi";
import {
  getAllSubjectsApi,
  getSubjectsByUserEnrolledClassesApi,
} from "../../../service/services/localSubjectsPalioManagementApi";
import {
  getUserEnrollmentsApi,
  assignTeacherCurriculumApi,
  assignStudentCurriculumApi,
} from "../../../service/services/localUserApi";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { xs: "95%", sm: "80%", md: "60%", lg: "520px" },
  maxHeight: "90vh",
  overflowY: "auto",
  bgcolor: "background.paper",
  boxShadow: 24,
  borderRadius: "16px",
  p: 4,
};

const AssignSubjectDialog = ({
  open,
  onClose,
  user,
  onAssignmentComplete,
}) => {
  // Form states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [userId, setUserId] = useState(null);

  // Teacher states
  const [allClasses, setAllClasses] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [selectedClassIds, setSelectedClassIds] = useState([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);

  // Student states (backward compatibility)
  const [studentClassesData, setStudentClassesData] = useState([]);
  const [personName, setPersonName] = useState([]);
  const [studentSubjectId, setStudentSubjectId] = useState([]);

  const [loading, setLoading] = useState(false);

  // Toast state
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const ITEM_HEIGHT = 48;
  const ITEM_PADDING_TOP = 8;
  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 300,
      },
    },
  };

  useEffect(() => {
    if (open && user) {
      const targetId = user.id || user.user_id;
      setUserId(targetId);
      setEmail(user.email || user.email_id || "");
      setFirstName(user.first_name || "");
      setLastName(user.last_name || "");
      const userRole = (user.role?.name || user.role || "").toUpperCase();
      setRole(userRole);

      // Teachers and students: show and edit their current classes and subjects
      if (userRole === "TEACHER" || userRole === "STUDENT") {
        loadTeacherData(targetId);
      } else {
        loadStudentData(targetId);
      }
    }
  }, [open, user]);

  const loadTeacherData = async (targetId) => {
    setLoading(true);
    try {
      const [classesRes, subjectsRes, enrollmentsRes] = await Promise.all([
        getAllClassesApi(),
        getAllSubjectsApi(),
        getUserEnrollmentsApi(targetId).catch(() => ({ data: { getUserEnrollments: [] } })),
      ]);

      const classList = classesRes?.data?.getAllClasses || [];
      const subjectList = subjectsRes?.data?.getAllSubjects || [];
      const enrollments = enrollmentsRes?.data?.getUserEnrollments || [];

      setAllClasses(classList);
      setAllSubjects(subjectList);

      const assignedCids = Array.from(
        new Set(
          enrollments
            .filter((e) => e.is_current)
            .map((e) => Number(e.class_id))
        )
      );

      const assignedSids = Array.from(
        new Set(
          enrollments
            .filter((e) => e.is_current && e.subject_id)
            .map((e) => Number(e.subject_id))
        )
      );

      setSelectedClassIds(assignedCids);
      setSelectedSubjectIds(assignedSids);
    } catch (error) {
      console.error("Error loading teacher assignment data:", error);
      setToast({
        open: true,
        message: "Failed to load curriculum data.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadStudentData = async (targetId) => {
    setLoading(true);
    try {
      const response = await getSubjectsByUserEnrolledClassesApi(targetId);
      setStudentClassesData(response?.data?.getSubjectsByUserEnrolledClasses || []);
    } catch (error) {
      console.error("Error loading student subjects:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTeacherClassChange = (event) => {
    const {
      target: { value },
    } = event;
    const newClassIds = typeof value === "string" ? value.split(",").map(Number) : value.map(Number);
    setSelectedClassIds(newClassIds);

    // Keep only subjects that belong to the remaining selected classes
    setSelectedSubjectIds((prev) =>
      prev.filter((sid) =>
        allSubjects.some(
          (s) => Number(s.subject_id) === Number(sid) && newClassIds.includes(Number(s.class_id))
        )
      )
    );
  };

  const handleTeacherSubjectChange = (event) => {
    const {
      target: { value },
    } = event;
    const newSubjectIds = typeof value === "string" ? value.split(",").map(Number) : value.map(Number);
    setSelectedSubjectIds(newSubjectIds);
  };

  const handleStudentSelectChange = (event) => {
    const { value } = event.target;
    const selectedValue = Array.isArray(value) ? value[value.length - 1] : value;
    setPersonName(selectedValue ? [selectedValue] : []);

    if (selectedValue) {
      const selectedObject = JSON.parse(selectedValue);
      setStudentSubjectId([selectedObject.subject_id]);
    } else {
      setStudentSubjectId([]);
    }
  };

  const handleAssignSubmit = async () => {
    setLoading(true);
    try {
      if (isCurriculum) {
        const save = role === "TEACHER" ? assignTeacherCurriculumApi : assignStudentCurriculumApi;
        const res = await save(userId, selectedClassIds, selectedSubjectIds);

        if (res?.data?.assignTeacherCurriculum === true || res?.data?.assignStudentCurriculum === true) {
          setToast({
            open: true,
            message: `${firstName} ${lastName}'s classes and subjects updated successfully!`,
            severity: "success",
          });
          if (onAssignmentComplete) onAssignmentComplete();
          setTimeout(() => {
            handleClose();
          }, 1200);
        } else if (res?.errors?.[0]?.message) {
          setToast({
            open: true,
            message: res.errors[0].message,
            severity: "error",
          });
        }
      } else if (role === "STUDENT") {
        if (studentSubjectId.length > 0) {
          const res = await assignSubjectToUserApi(userId, studentSubjectId[0]);
          if (res?.data?.assignSubjectToUser === true) {
            setToast({
              open: true,
              message: "Student subject assigned successfully!",
              severity: "success",
            });
            if (onAssignmentComplete) onAssignmentComplete();
            setTimeout(() => {
              handleClose();
            }, 1200);
          } else {
            setToast({
              open: true,
              message: res?.errors?.[0]?.message || "Failed to assign subject",
              severity: "error",
            });
          }
        }
      }
    } catch (err) {
      console.error("Assignment error:", err);
      setToast({
        open: true,
        message: err.message || "An error occurred while saving assignments.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedClassIds([]);
    setSelectedSubjectIds([]);
    setPersonName([]);
    setStudentSubjectId([]);
    onClose();
  };

  const isCurriculum = role === "TEACHER" || role === "STUDENT";

  const availableTeacherSubjects = allSubjects.filter((s) =>
    selectedClassIds.includes(Number(s.class_id))
  );

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="assign-curriculum-modal-title"
      >
        <Box sx={style}>
          <Typography
            sx={{ mb: 2, fontWeight: 700 }}
            id="assign-curriculum-modal-title"
            variant="h6"
            component="h2"
          >
            {isCurriculum ? "Assign Classes & Subjects" : "Assign Subject"}
          </Typography>

          {loading && !allClasses.length ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Stack direction={"column"} gap={2.5}>
              <Stack direction={{ xs: "column", sm: "row" }} gap={2}>
                <TextField
                  fullWidth
                  label="First Name"
                  value={firstName}
                  disabled
                  variant="outlined"
                  size="small"
                />
                <TextField
                  fullWidth
                  label="Last Name"
                  value={lastName}
                  disabled
                  variant="outlined"
                  size="small"
                />
              </Stack>

              <TextField
                fullWidth
                disabled
                label="Email"
                value={email}
                variant="outlined"
                size="small"
              />

              {isCurriculum ? (
                <>
                  {/* Teacher Class Selection */}
                  <FormControl fullWidth size="small">
                    <InputLabel id="teacher-assign-class-label">
                      Assign Classes *
                    </InputLabel>
                    <Select
                      labelId="teacher-assign-class-label"
                      multiple
                      value={selectedClassIds}
                      onChange={handleTeacherClassChange}
                      input={<OutlinedInput label="Assign Classes *" />}
                      renderValue={(selected) => (
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                          {selected.map((cid) => {
                            const cls = allClasses.find((c) => Number(c.class_id) === Number(cid));
                            return (
                              <Chip
                                key={cid}
                                size="small"
                                label={cls ? cls.name : `Class ${cid}`}
                              />
                            );
                          })}
                        </Box>
                      )}
                      MenuProps={MenuProps}
                    >
                      {allClasses.map((cls) => (
                        <MenuItem key={cls.class_id} value={Number(cls.class_id)}>
                          <Checkbox checked={selectedClassIds.includes(Number(cls.class_id))} />
                          <ListItemText primary={cls.name} />
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {/* Teacher Subject Selection under selected classes */}
                  {selectedClassIds.length > 0 && (
                    <FormControl fullWidth size="small">
                      <InputLabel id="teacher-assign-subject-label">
                        Assign Subjects
                      </InputLabel>
                      <Select
                        labelId="teacher-assign-subject-label"
                        multiple
                        value={selectedSubjectIds}
                        onChange={handleTeacherSubjectChange}
                        input={<OutlinedInput label="Assign Subjects" />}
                        renderValue={(selected) => (
                          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                            {selected.map((sid) => {
                              const sub = allSubjects.find((s) => Number(s.subject_id) === Number(sid));
                              return (
                                <Chip
                                  key={sid}
                                  size="small"
                                  label={
                                    sub
                                      ? `${sub.class?.name || sub.class_name || "Class " + sub.class_id} - ${sub.name}`
                                      : `Subject ${sid}`
                                  }
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onDelete={() =>
                                    setSelectedSubjectIds((prev) => prev.filter((id) => id !== sid))
                                  }
                                />
                              );
                            })}
                          </Box>
                        )}
                        MenuProps={MenuProps}
                      >
                        {availableTeacherSubjects.map((sub) => (
                          <MenuItem key={sub.subject_id} value={Number(sub.subject_id)}>
                            <Checkbox checked={selectedSubjectIds.includes(Number(sub.subject_id))} />
                            <ListItemText
                              primary={`${sub.class?.name || sub.class_name || "Class " + sub.class_id} - ${sub.name}`}
                            />
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                </>
              ) : (
                /* Student Subject Selection */
                <FormControl fullWidth size="small">
                  <InputLabel id="student-assign-subject-label">
                    Assign Subject
                  </InputLabel>
                  <Select
                    labelId="student-assign-subject-label"
                    value={personName.length > 0 ? personName[0] : ""}
                    onChange={handleStudentSelectChange}
                    input={<OutlinedInput label="Assign Subject" />}
                    MenuProps={MenuProps}
                  >
                    {studentClassesData.map((eachClass) => {
                      const valueObj = {
                        class_id: eachClass.class_id,
                        subject_id: eachClass.subject_id,
                        name: eachClass.name,
                      };
                      return (
                        <MenuItem
                          key={`${eachClass.class_id}-${eachClass.subject_id}`}
                          value={JSON.stringify(valueObj)}
                        >
                          <ListItemText
                            primary={`${eachClass.class?.name || eachClass.class_name || "Class " + eachClass.class_id} - ${eachClass.name}`}
                          />
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              )}

              <Stack
                direction={"row"}
                gap={2}
                width={"100%"}
                display="flex"
                justifyContent="flex-end"
                mt={2}
              >
                <Button
                  variant="outlined"
                  onClick={handleClose}
                  disabled={loading}
                  sx={{ textTransform: "none", borderRadius: "8px", px: 3 }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={handleAssignSubmit}
                  disabled={loading || (role === "TEACHER" && selectedClassIds.length === 0)}
                  sx={{ textTransform: "none", borderRadius: "8px", px: 3 }}
                >
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
              </Stack>
            </Stack>
          )}
        </Box>
      </Modal>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AssignSubjectDialog;
