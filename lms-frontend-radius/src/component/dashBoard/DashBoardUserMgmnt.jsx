import React, { useEffect, useState } from "react";
import styled from "./DashBoardUserMgmnt.module.css";
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Modal,
  Select,
  Stack,
  TextField,
  Typography,
  CircularProgress,
  OutlinedInput,
  ListItemText,
  Checkbox,
  Snackbar,
  Alert,
  Chip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import UserMangementTable from "../tableComponent/UserMangementTable";
import ViewOnlyInfo from "../cloudComponents/ViewOnlyInfo";
import { useSchoolStatus } from "../../hooks/useSchoolStatus";

import {
  createTeacherApi,
  roleLocalUsersApi,
  createStudentsApi,
} from "../../service/services/localUserApi";
import {
  getAllClassesApi,
  getAllBatchesApi,
  getBatchAcademicYearsApi
} from "../../service/services/palioManagementApi";
import { getAllSubjectsApi } from "../../service/services/localSubjectsPalioManagementApi";

/** Batch places the student is in now; promoted (completed) ones are history */
const currentEnrollments = (user) =>
  (user?.batchEnrollments || []).filter((be) => !be.status || be.status === "active");

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { xs: "95%", sm: "70%", md: "55%", lg: "500px" },
  bgcolor: "background.paper",
  boxShadow: 24,
  borderRadius: "20px",
  p: 4,
};

const DashBoardUserMgmnt = () => {
  const { viewOnly, showViewOnlyInfo } = useSchoolStatus();
  const [selectedTab, setSelectedTabItem] = useState("Student");
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredData, setFilteredData] = useState([]);

  const [open, setOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");

  const [totalStudents, setTotalStudents] = useState(0);
  const [totalTeachers, setTotalTeachers] = useState(0);

  const [errors, setErrors] = useState({});

  // Snackbar state (following BatchesViewPage pattern)
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [personName, setPersonName] = useState([]);
  const [courseIds, setCourseIds] = useState([]);
  const [allSubjectsData, setAllSubjectsData] = useState([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);

  const [classesData, setClassesData] = useState([]);
  const [assignClassId, setAssignClassId] = useState("");

  // Student-specific states
  const [batchesData, setBatchesData] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [academicYearsData, setAcademicYearsData] = useState([]);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");

  // Student filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBatchFilter, setSelectedBatchFilter] = useState("all");
  const [selectedAcademicYearFilter, setSelectedAcademicYearFilter] = useState("all");
  const [availableBatches, setAvailableBatches] = useState([]);
  const [availableAcademicYears, setAvailableAcademicYears] = useState([]);

  const ITEM_HEIGHT = 48;
  const ITEM_PADDING_TOP = 8;
  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 250,
      },
    },
  };

  const handleSelectCourseChange = (event) => {
    const {
      target: { value },
    } = event;

    if (role === "STUDENT") {
      // For single selection
      const selectedName = typeof value === "string" ? value : value[0]; // get first item if array
      setPersonName(selectedName);

      const selectedClass = classes.find((c) => c.name === selectedName);
      const classId = selectedClass ? selectedClass.class_id : "";

      setAssignClassId(classId); // store as a single number
      setCourseIds([classId]); // still keep courseIds as array for payload
    } else {
      // For TEACHER
      const selectedNames =
        typeof value === "string" ? value.split(",") : value;
      setPersonName(selectedNames);

      const updatedCourseIds = classes
        .filter((eachClass) => selectedNames.includes(eachClass.name))
        .map((eachClass) => Number(eachClass.class_id)); // Convert to Number to match subject filter

      setCourseIds(updatedCourseIds);
      setAssignClassId(updatedCourseIds); // for teachers, this can remain an array
      setSelectedSubjectIds((prev) =>
        prev.filter((sid) =>
          allSubjectsData.some(
            (s) =>
              Number(s.subject_id) === Number(sid) &&
              updatedCourseIds.includes(Number(s.class_id))
          )
        )
      );
    }
  };

  const handleOpen = async () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhoneNumber("");
    setPassword("");
    setRole("");
    setPersonName(role === "TEACHER" ? [] : "");
    setErrors({});
    setAssignClassId("");
    // Reset student-specific fields
    setSelectedBatchId("");
    setSelectedAcademicYear("");
    setAcademicYearsData([]);
    
    let response2;
    let batchesResponse;
    try {
      response2 = await getAllClassesApi();
      batchesResponse = await getAllBatchesApi();
      const subjectsResponse = await getAllSubjectsApi();
      setAllSubjectsData(subjectsResponse?.data?.getAllSubjects || []);
      
      console.log("Classes API response:", response2);
      console.log("Batches API response:", batchesResponse);
      console.log("Batches data:", batchesResponse?.data?.getAllBatches);
    } catch (error) {
      console.error("Error loading initial data:", error);
      throw error;
    }
    setClassesData(response2?.data?.getAllClasses);
    setBatchesData(batchesResponse?.data?.getBatches || []);
    
    console.log("Batches set to state:", batchesResponse?.data?.getBatches || []);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setErrors({});
  };

  // Handle snackbar close
  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // Helper function to show snackbar (following BatchesViewPage pattern)
  const showSnackbar = (message, severity) => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // Handle batch selection for students
  const handleBatchChange = async (event) => {
    const batchId = event.target.value;
    setSelectedBatchId(batchId);
    setSelectedAcademicYear(""); // Reset academic year when batch changes
    
    if (batchId) {
      try {
        const response = await getBatchAcademicYearsApi(batchId);
        setAcademicYearsData(response?.data?.getBatchAcademicYears || []);
      } catch (error) {
        console.error("Error fetching academic years:", error);
        setAcademicYearsData([]);
      }
    } else {
      setAcademicYearsData([]);
    }
  };

  // Handle academic year selection
  const handleAcademicYearChange = (event) => {
    setSelectedAcademicYear(event.target.value);
  };

  const classes = classesData;

  const handleChange = (event) => {
    const selectedRole = event.target.value;
    setRole(selectedRole);

    if (selectedRole === "TEACHER") {
      setPersonName([]);
      setAssignClassId([]);
      // Reset student fields
      setSelectedBatchId("");
      setSelectedAcademicYear("");
      setAcademicYearsData([]);
    } else if (selectedRole === "STUDENT") {
      setPersonName("");
      setAssignClassId("");
      // Reset student fields
      setSelectedBatchId("");
      setSelectedAcademicYear("");
      setAcademicYearsData([]);
    } else {
      setPersonName("");
      setAssignClassId("");
      setSelectedBatchId("");
      setSelectedAcademicYear("");
      setAcademicYearsData([]);
    }
  };

  const validateInputs = () => {
    const newErrors = {};

    if (!firstName) newErrors.firstName = "First name is required.";
    if (!lastName) newErrors.lastName = "Last name is required.";

    if (!email) {
      newErrors.email = "Full Name is required.";
    }

    if (phoneNumber && !/^[6-9]\d{9}$/.test(phoneNumber)) {
      newErrors.phoneNumber = "Please enter a valid 10-digit phone number.";
    }

    if (!password) newErrors.password = "Password is required.";
    if (!role) newErrors.role = "Role is required.";

    // Student-specific validations
    if (role === "STUDENT") {
      if (!selectedBatchId) newErrors.batch = "Batch selection is required.";
      if (!selectedAcademicYear) {
        newErrors.academicYear = "Academic year is required.";
      } else if (academicYearsData.length === 0 && selectedBatchId) {
        // Validate format for manually entered academic year (YYYY-YYYY)
        const academicYearRegex = /^\d{4}-\d{4}$/;
        if (!academicYearRegex.test(selectedAcademicYear)) {
          newErrors.academicYear = "Academic year must be in format YYYY-YYYY (e.g., 2024-2025).";
        } else {
          const [startYear, endYear] = selectedAcademicYear.split('-').map(Number);
          if (endYear <= startYear) {
            newErrors.academicYear = "End year must be greater than start year.";
          }
        }
      }
      // class assignment is optional for students
    }

    // Teacher-specific validations
    if (role === "TEACHER" && courseIds.length === 0) {
      newErrors.classes = "At least one class assignment is required for teachers.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateUser = async () => {
    if (validateInputs()) {
      try {
        if (role === "TEACHER") {
          // Teacher creation payload
          const teacherPayload = {
            email_id: email,
            first_name: firstName,
            last_name: lastName,
            phone_number: phoneNumber,
            password: password,
            class_ids: courseIds, // Array of class IDs for teachers
            subject_ids: selectedSubjectIds, // Array of subject IDs for teachers
          };

          const response = await createTeacherApi(teacherPayload);
          console.log("Teacher created:", response);

          // Handle teacher creation response
          const errors = response?.errors;
          const isDuplicateEmail = errors?.some((error) =>
            error.message?.includes("duplicate key value")
          );

          if (isDuplicateEmail) {
            setErrors((prev) => ({
              ...prev,
              email: "Full Name already exists.",
            }));
            return;
          }

          if (!isDuplicateEmail && response?.data?.createTeacher) {
            console.log("Teacher successfully created with classes:", {
              user: response.data.createTeacher.user,
              classAssignments: response.data.createTeacher.classAssignments
            });
            showSnackbar("Successfully created the teacher", "success");
            fetchUsersByRole(selectedTab);
            resetForm();
            handleClose();
          } else {
            // Validation errors carry the real reasons in originalError
            const reasons =
              errors?.[0]?.extensions?.originalError?.message ||
              errors?.[0]?.message ||
              "Please try again.";
            showSnackbar(
              `Failed to create teacher: ${[].concat(reasons).join(", ")}`,
              "error"
            );
          }
        } else if (role === "STUDENT") {
          // Student creation payload
          const studentPayload = {
            email: email,  // Changed from email_id to email
            first_name: firstName,
            last_name: lastName,
            phone_number: phoneNumber,
            password: password,
            batch_id: selectedBatchId,
            academic_year: selectedAcademicYear,
            ...(assignClassId ? { class_id: parseInt(assignClassId) } : {}),
          };

          console.log("Student payload:", studentPayload);
          const response = await createStudentsApi([studentPayload]);
          console.log("Student creation response:", response);
          
          // Handle student creation response
          if (response?.data?.createStudents) {
            const result = response.data.createStudents;
            
            if (result.failures && result.failures.length > 0) {
              // There are failures, show error and don't close modal
              const firstError = result.failures[0];
              showSnackbar(`Error: ${firstError.error}`, "error");
              return; // Don't close modal, don't reset form
            } else if (result.success && result.success.length > 0) {
              // Success case
              showSnackbar(`Successfully created ${result.successCount} student(s)`, "success");
              fetchUsersByRole(selectedTab);
              resetForm();
              handleClose();
            } else {
              // Unexpected response structure
              showSnackbar("Unexpected response from server", "warning");
            }
          } else {
            // API call failed
            showSnackbar("Failed to create student. Please try again.", "error");
          }
        }
      } catch (err) {
        console.error("Network/server error:", err);
        showSnackbar("Could not reach the server. Please try again.", "error");
      }
    }
  };

  // Helper function to reset form
  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhoneNumber("");
    setPassword("");
    setRole("");
    setPersonName("");
    setAssignClassId("");
    setCourseIds([]);
    setSelectedSubjectIds([]);
    setSelectedBatchId("");
    setSelectedAcademicYear("");
    setAcademicYearsData([]);
    setErrors({});
  };

  const handleTabSelected = (data) => {
    setSelectedTabItem(data);
    setSearchQuery("");
    setSelectedBatchFilter("all");
    setSelectedAcademicYearFilter("all");
    fetchUsersByRole(data);
  };

  const fetchUsersByRole = async (role) => {
    setLoading(true);
    try {
      const res = await roleLocalUsersApi(role);
      // console.log(res);

      if (res.data && res.data.localUsers) {
        const allUsers = res.data.localUsers;
        setUserData(allUsers);
      }
    } catch (error) {
      console.error("Error fetching users by role:", error);
    } finally {
      setLoading(false);
    }
  };

  // const fetchAllUsers = async () => {
  //   setLoading(true);
  //   try {
  //     const res = await allLocalUsersApi();

  //     if (res.data && res.data.localUsers) {
  //       const allUsers = res.data.localUsers;

  //       // Set user data
  //       // setUserData(allUsers);

  //       // Count students and teachers
  //       const studentCount = allUsers.filter(
  //         (user) => user.role.name === "student"
  //       ).length;
  //       const teacherCount = allUsers.filter(
  //         (user) => user.role.name === "teacher"
  //       ).length;

  //       // Set counts in state
  //       setTotalStudents(studentCount);
  //       setTotalTeachers(teacherCount);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching users by role:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  useEffect(() => {
    fetchUsersByRole("Student");
    getAllBatchesApi()
      .then((res) => {
        setBatchesData(res?.data?.getBatches || []);
      })
      .catch((err) => console.warn("Failed to load batches:", err));
  }, []);

  // Compute available batches and academic years for filter dropdowns
  useEffect(() => {
    if (selectedTab === "Student" && userData && userData.length > 0) {
      const studentUsers = userData.filter(
        (u) => u.role?.name?.toLowerCase() === "student"
      );

      // Collect unique batches from both batchesData and student enrollments
      const batchMap = new Map();
      batchesData.forEach((b) => {
        if (b.id && b.name) {
          batchMap.set(b.id, { id: b.id, name: b.name });
        }
      });
      studentUsers.forEach((u) => {
        u.batchEnrollments?.forEach((be) => {
          if (be.batch?.id && be.batch?.name) {
            batchMap.set(be.batch.id, { id: be.batch.id, name: be.batch.name });
          }
        });
      });
      setAvailableBatches(Array.from(batchMap.values()));

      // Collect unique academic years (current places only)
      const years = new Set();
      studentUsers.forEach((u) => {
        currentEnrollments(u).forEach((be) => {
          if (be.academic_year) {
            if (
              selectedBatchFilter === "all" ||
              be.batch?.id === selectedBatchFilter ||
              be.batch?.name === selectedBatchFilter
            ) {
              years.add(be.academic_year);
            }
          }
        });
      });
      setAvailableAcademicYears(Array.from(years).sort());
    }
  }, [userData, batchesData, selectedTab, selectedBatchFilter]);

  // Unified filtering: tab role + batch + academic year + search query
  useEffect(() => {
    if (!userData) return;

    let result = userData.filter(
      (user) => user.role?.name?.toLowerCase() === selectedTab.toLowerCase()
    );

    if (selectedTab === "Student") {
      // Batch and year must match the same current place, so promoted
      // students no longer show under their old batch
      if (selectedBatchFilter !== "all" || selectedAcademicYearFilter !== "all") {
        result = result.filter((student) =>
          currentEnrollments(student).some(
            (be) =>
              (selectedBatchFilter === "all" ||
                be.batch?.id === selectedBatchFilter ||
                be.batch?.name === selectedBatchFilter) &&
              (selectedAcademicYearFilter === "all" ||
                be.academic_year === selectedAcademicYearFilter)
          )
        );
      }
    }

    if (searchQuery.trim() !== "") {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter((user) => {
        const fullName = `${user.first_name || ""} ${user.last_name || ""}`.toLowerCase();
        return (
          fullName.includes(q) ||
          user.first_name?.toLowerCase().includes(q) ||
          user.last_name?.toLowerCase().includes(q) ||
          user.email?.toLowerCase().includes(q) ||
          user.login_id?.toLowerCase().includes(q) ||
          user.phone_number?.toLowerCase().includes(q)
        );
      });
    }

    result.sort((a, b) =>
      (a.first_name || "").localeCompare(b.first_name || "", undefined, {
        sensitivity: "base",
      })
    );

    setFilteredData(result);
  }, [
    selectedTab,
    userData,
    selectedBatchFilter,
    selectedAcademicYearFilter,
    searchQuery,
  ]);

  return (
    <div className={styled.dashboard_user_mgmnt_conatiner}>
      <Box id="user_management" className={styled.dashboard_header_container}>
        <Typography variant="h5" sx={{ fontWeight: "600" }}>
          User Management
        </Typography>
        <div className={styled.dashboard_button_group}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleOpen}
            disabled={viewOnly}
            style={{ textTransform: "none", borderRadius: "4px" }}
          >
            <AddIcon />
            Add Users
          </Button>
        </div>
      </Box>
      {showViewOnlyInfo && <ViewOnlyInfo />}
      <div className={styled.dashboard_filter_container}>
        <div className={styled.dashboard_filter_group}>
          {["Teacher", "Student"].map((tab) => (
            <div
              key={tab}
              className={styled.dashboard_filter_name}
              onClick={() => handleTabSelected(tab)}
              style={{
                borderBottom: selectedTab === tab ? "3px solid #4a90e2" : "",
                // backgroundColor: selectedTab === tab ? "#4a90e2" : "",
                // color: selectedTab === tab ? "#ffffff" : "",
              }}
            >
              <Typography
                variant="body2"
                fontWeight={selectedTab === tab ? "600" : ""}
              >
                {tab}
              </Typography>
            </div>
          ))}
        </div>
        <div className={styled.dashboard_filter_name_info}>
          <Box>
            <Typography variant="body2" color="#919191" fontWeight="500">
               { selectedTab === "Teacher" ? "Total Teachers: " : " Total Students: " }
              <span style={{ color: "#000000", fontWeight: "600" }}>
                {filteredData?.length || 0}
                {selectedTab === "Student" &&
                  (selectedBatchFilter !== "all" ||
                    selectedAcademicYearFilter !== "all" ||
                    searchQuery) && (
                    <span
                      style={{
                        color: "#777",
                        fontWeight: "400",
                        fontSize: "12px",
                        marginLeft: "4px",
                      }}
                    >
                      (of{" "}
                      {userData?.filter(
                        (u) => u.role?.name?.toLowerCase() === "student"
                      )?.length || 0}
                      )
                    </span>
                  )}
              </span>
            </Typography>
          </Box>
        </div>
      </div>
      <div
        className={styled.search_container}
        style={{
          padding: "8px 12px",
          gap: "14px",
          flexWrap: "wrap",
        }}
      >
        <div className={styled.search_container_field} style={{ minWidth: "260px" }}>
          <TextField
            size="small"
            type="text"
            placeholder="Search User with Name, Login ID, Email or Number"
            autoComplete="off"
            sx={{ width: "100%", backgroundColor: "#fff" }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                endAdornment: (
                  <div>
                    <SearchIcon sx={{ color: "#777" }} />
                  </div>
                ),
              },
            }}
          />
        </div>

        {selectedTab === "Student" && (
          <Box sx={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel id="batch-filter-select-label">Filter by Batch</InputLabel>
              <Select
                labelId="batch-filter-select-label"
                value={selectedBatchFilter}
                label="Filter by Batch"
                onChange={(e) => {
                  setSelectedBatchFilter(e.target.value);
                  setSelectedAcademicYearFilter("all");
                }}
                sx={{ backgroundColor: "#fff", borderRadius: "4px" }}
              >
                <MenuItem value="all">
                  <em>All Batches</em>
                </MenuItem>
                {availableBatches.map((b) => (
                  <MenuItem key={b.id} value={b.id}>
                    {b.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel id="academic-year-filter-select-label">Academic Year</InputLabel>
              <Select
                labelId="academic-year-filter-select-label"
                value={selectedAcademicYearFilter}
                label="Academic Year"
                onChange={(e) => setSelectedAcademicYearFilter(e.target.value)}
                sx={{ backgroundColor: "#fff", borderRadius: "4px" }}
              >
                <MenuItem value="all">
                  <em>All Academic Years</em>
                </MenuItem>
                {availableAcademicYears.map((year) => (
                  <MenuItem key={year} value={year}>
                    {year}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {(selectedBatchFilter !== "all" ||
              selectedAcademicYearFilter !== "all" ||
              searchQuery) && (
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                  setSelectedBatchFilter("all");
                  setSelectedAcademicYearFilter("all");
                  setSearchQuery("");
                }}
                sx={{
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  borderColor: "#d32f2f",
                  color: "#d32f2f",
                  "&:hover": {
                    borderColor: "#b71c1c",
                    backgroundColor: "rgba(211,47,47,0.04)",
                  },
                }}
              >
                Clear Filters
              </Button>
            )}
          </Box>
        )}
      </div>
      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "400px",
          }}
        >
          <CircularProgress />
        </Box>
      ) : (
        <UserMangementTable
          userData={filteredData}
          setUserData={setUserData}
          fetchDataByRole={fetchUsersByRole}
          selectedRole={selectedTab}
          viewOnly={viewOnly}
        />
      )}
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Typography
            sx={{ mb: "30px" }}
            id="modal-modal-title"
            variant="h6"
            component="h2"
          >
            Create User
          </Typography>
          <Stack direction={"column"} gap={3}>
            <Stack direction={"row"} gap={2}>
              <TextField
                fullWidth
                label="First Name*"
                value={firstName}
                error={!!errors.firstName}
                helperText={errors.firstName}
                variant="outlined"
                autoComplete="off"
                onChange={(e) => setFirstName(e.target.value)}
              />
              <TextField
                fullWidth
                label="Last Name*"
                value={lastName}
                variant="outlined"
                error={!!errors.lastName}
                helperText={errors.lastName}
                autoComplete="off"
                onChange={(e) => setLastName(e.target.value)}
              />
            </Stack>
            <Stack width={"100%"} direction={"row"} gap={2}>
              <TextField
                fullWidth
                label="Email*"
                value={email}
                variant="outlined"
                error={!!errors.email}
                helperText={errors.email}
                autoComplete="off"
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                fullWidth
                label="Password*"
                value={password}
                error={!!errors.password}
                helperText={errors.password}
                variant="outlined"
                autoComplete="off"
                onChange={(e) => setPassword(e.target.value)}
              />
            </Stack>
            <TextField
              fullWidth
              label="Phone Number"
              type="tel"
              value={phoneNumber}
              error={!!errors.phoneNumber}
              helperText={errors.phoneNumber}
              variant="outlined"
              autoComplete="off"
              onChange={(e) => setPhoneNumber(e.target.value.trim())}
            />
            <FormControl sx={{ width: "100%" }} size="medium">
              <InputLabel id="demo-simple-select-label">Role</InputLabel>
              <Select
                fullWidth
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={role}
                error={!!errors.role}
                label="Role"
                onChange={handleChange}
              >
                <MenuItem value={"TEACHER"}>Teacher</MenuItem>
                <MenuItem value={"STUDENT"}>Student</MenuItem>
              </Select>
              {errors.role && (
                <Typography variant="body2" color="error">
                  {errors.role}
                </Typography>
              )}
            </FormControl>
            
            {/* Student-specific fields */}
            {role === "STUDENT" && (
              <>
                {/* Batch Selection */}
                <FormControl sx={{ width: "100%" }} size="medium">
                  <InputLabel id="batch-select-label">Select Batch *</InputLabel>
                  <Select
                    labelId="batch-select-label"
                    id="batch-select"
                    value={selectedBatchId}
                    label="Select Batch *"
                    onChange={handleBatchChange}
                    error={!!errors.batch}
                  >
                    {batchesData && batchesData.length > 0 ? (
                      batchesData.map((batch) => (
                        <MenuItem key={batch.id} value={batch.id}>
                          {batch.name}
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem disabled>No batches available</MenuItem>
                    )}
                  </Select>
                  {errors.batch && (
                    <Typography variant="caption" color="error">
                      {errors.batch}
                    </Typography>
                  )}
                </FormControl>

                {/* Academic Year Selection */}
                {selectedBatchId && academicYearsData.length > 0 ? (
                  <FormControl sx={{ width: "100%" }} size="medium">
                    <InputLabel id="academic-year-select-label">Select Academic Year *</InputLabel>
                    <Select
                      labelId="academic-year-select-label"
                      id="academic-year-select"
                      value={selectedAcademicYear}
                      label="Select Academic Year *"
                      onChange={handleAcademicYearChange}
                      error={!!errors.academicYear}
                    >
                      {academicYearsData.map((year) => (
                        <MenuItem key={year} value={year}>
                          {year}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.academicYear && (
                      <Typography variant="caption" color="error">
                        {errors.academicYear}
                      </Typography>
                    )}
                  </FormControl>
                ) : selectedBatchId ? (
                  <TextField
                    fullWidth
                    label="Enter Academic Year (e.g., 2024-2025) *"
                    value={selectedAcademicYear}
                    placeholder="2024-2025"
                    variant="outlined"
                    error={!!errors.academicYear}
                    helperText={errors.academicYear || "Format: YYYY-YYYY (e.g., 2024-2025)"}
                    autoComplete="off"
                    onChange={(e) => setSelectedAcademicYear(e.target.value)}
                  />
                ) : (
                  <FormControl sx={{ width: "100%" }} size="medium">
                    <InputLabel id="academic-year-select-label">Select Academic Year *</InputLabel>
                    <Select
                      labelId="academic-year-select-label"
                      id="academic-year-select"
                      value=""
                      label="Select Academic Year *"
                      disabled={true}
                      error={!!errors.academicYear}
                    >
                      <MenuItem disabled>Please select a batch first</MenuItem>
                    </Select>
                    {errors.academicYear && (
                      <Typography variant="caption" color="error">
                        {errors.academicYear}
                      </Typography>
                    )}
                  </FormControl>
                )}
              </>
            )}
            
            {/* Class Assignment - Only show if role is selected */}
            {(role === "STUDENT" || role === "TEACHER") && (
              <div>
                <FormControl sx={{ width: "100%" }}>
                  <InputLabel id="demo-multiple-checkbox-label">
                    {role === "STUDENT"
                      ? "Assign class to student (optional)"
                      : role === "TEACHER"
                        ? "Assign class to teacher *"
                        : ""}
                  </InputLabel>
                  <Select
                    labelId="demo-multiple-checkbox-label"
                    id="demo-multiple-checkbox"
                    multiple={role === "TEACHER"} // allow multiple for TEACHER only
                    disabled={role !== "STUDENT" && role !== "TEACHER"}
                    value={
                      role === "TEACHER"
                        ? Array.isArray(personName)
                          ? personName
                          : []
                        : typeof personName === "string"
                          ? personName
                          : ""
                    }
                    onChange={handleSelectCourseChange}
                    input={
                      <OutlinedInput
                        label={
                          role === "STUDENT"
                            ? "Assign class to student (optional)"
                            : role === "TEACHER"
                              ? "Assign class to teacher *"
                              : ""
                        }
                      />
                    }
                    renderValue={(selected) =>
                      Array.isArray(selected) ? selected.join(", ") : selected
                    }
                    MenuProps={MenuProps}
                    error={role === "STUDENT" ? !!errors.assignClass : !!errors.classes}
                  >
                    {classes.map((eachClass) => (
                      <MenuItem key={eachClass.class_id} value={eachClass.name}>
                        {role === "TEACHER" ? (
                          <>
                            <Checkbox
                              checked={personName.includes(eachClass.name)}
                            />
                            <ListItemText primary={eachClass.name} />
                          </>
                        ) : (
                          <ListItemText
                            primary={eachClass.name}
                            sx={{
                              fontWeight:
                                personName === eachClass.name ? "600" : "400",
                            }}
                          />
                        )}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.assignClass && role === "STUDENT" && (
                    <Typography variant="caption" color="error">
                      {errors.assignClass}
                    </Typography>
                  )}
                  {errors.classes && role === "TEACHER" && (
                    <Typography variant="caption" color="error">
                      {errors.classes}
                    </Typography>
                  )}
                </FormControl>
              </div>
            )}

            {/* Subject Assignment for Teacher - Only show if role is TEACHER and classes are selected */}
            {role === "TEACHER" && courseIds.length > 0 && (
              <div>
                <FormControl sx={{ width: "100%" }}>
                  <InputLabel id="assign-subject-teacher-checkbox-label">
                    Assign subjects to teacher
                  </InputLabel>
                  <Select
                    labelId="assign-subject-teacher-checkbox-label"
                    id="assign-subject-teacher-checkbox"
                    multiple
                    value={selectedSubjectIds}
                    onChange={(event) => {
                      const {
                        target: { value },
                      } = event;
                      setSelectedSubjectIds(
                        typeof value === "string" ? value.split(",") : value
                      );
                    }}
                    input={<OutlinedInput label="Assign subjects to teacher" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {selected.map((subId) => {
                          const subObj = allSubjectsData.find(
                            (s) => Number(s.subject_id) === Number(subId)
                          );
                          return (
                            <Chip
                              key={subId}
                              size="small"
                              label={
                                subObj
                                  ? `${subObj.class?.name || subObj.class_name || "Class " + subObj.class_id} - ${subObj.name}`
                                  : `Subject ${subId}`
                              }
                            />
                          );
                        })}
                      </Box>
                    )}
                    MenuProps={MenuProps}
                  >
                    {allSubjectsData
                      .filter((s) => courseIds.includes(Number(s.class_id)))
                      .map((sub) => (
                        <MenuItem key={sub.subject_id} value={Number(sub.subject_id)}>
                          <Checkbox
                            checked={selectedSubjectIds.includes(Number(sub.subject_id))}
                          />
                          <ListItemText
                            primary={`${sub.class?.name || sub.class_name || "Class " + sub.class_id} - ${sub.name}`}
                          />
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
              </div>
            )}
            <Stack direction={"row"} gap={2} width={"100%"}>
              <Button
                color="primary"
                sx={{ width: "50%" }}
                variant="outlined"
                onClick={handleClose}
              >
                Cancel
              </Button>
              <Button
                color="primary"
                sx={{ width: "50%" }}
                variant="contained"
                onClick={handleCreateUser}
              >
                Create
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Modal>
      
      {/* Snackbar for error/success messages */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default DashBoardUserMgmnt;
