import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
} from "@mui/material";
import {
  CloudUpload as CloudUploadIcon,
  Add as AddIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Download as DownloadIcon,
} from "@mui/icons-material";
import { uploadStudentsCsvApi, createStudentsApi } from "../../service/services/localUserApi";
import { getAllClassesApi } from "../../service/services/localClassesPalioManagementApi";
import { getBatchAcademicYearsApi } from "../../service/services/palioManagementApi";
import CsvUploadResultsDialog from "./CsvUploadResultsDialog";

// Column names the CSV upload expects. No sample row, so nobody enrolls a made-up student by mistake.
const TEMPLATE_COLUMNS = ["email", "first_name", "last_name", "password", "phone_number"];

const downloadTemplate = () => {
  const url = URL.createObjectURL(
    new Blob([TEMPLATE_COLUMNS.join(",") + "\r\n"], { type: "text/csv" })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "students_template.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const EnrollmentDialog = ({ 
  open, 
  onClose, 
  batchName, 
  batchId, 
  onShowMessage 
}) => {
  const [enrollmentForm, setEnrollmentForm] = useState({
    academicYear: "",
    classId: "",
    csvFile: null,
  });
  
  const [academicYearError, setAcademicYearError] = useState("");
  const [classError, setClassError] = useState("");
  const [csvFileName, setCsvFileName] = useState("");
  const [uploadResults, setUploadResults] = useState(null);
  const [createResults, setCreateResults] = useState(null);
  const [showResultsDialog, setShowResultsDialog] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [classes, setClasses] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [showNewAcademicYear, setShowNewAcademicYear] = useState(false);
  const [newAcademicYear, setNewAcademicYear] = useState("");

  const fetchClasses = useCallback(async () => {
    try {
      const response = await getAllClassesApi();
      setClasses(response?.data?.getAllClasses || []);
    } catch (error) {
      console.error("Error fetching classes:", error);
      onShowMessage("Failed to load classes", "error");
    }
  }, [onShowMessage]);

  const fetchAcademicYears = useCallback(async () => {
    if (!batchId) return;
    
    try {
      const response = await getBatchAcademicYearsApi(batchId);
      setAcademicYears(response?.data?.getBatchAcademicYears || []);
    } catch (error) {
      console.error("Error fetching academic years:", error);
      setAcademicYears([]);
      onShowMessage("Failed to load academic years", "error");
    }
  }, [batchId, onShowMessage]);

  // Fetch classes and academic years when dialog opens
  useEffect(() => {
    if (open) {
      fetchClasses();
      fetchAcademicYears();
    }
  }, [open, fetchClasses, fetchAcademicYears]);

  // Academic year validation
  const validateAcademicYear = (year) => {
    const academicYearRegex = /^\d{4}-\d{4}$/;
    if (!academicYearRegex.test(year)) {
      return "Academic year must be in format YYYY-YYYY (e.g., 2024-2025)";
    }
    
    const [startYear, endYear] = year.split('-').map(Number);
    if (endYear !== startYear + 1) {
      return "End year must be start year + 1 (e.g., 2024-2025)";
    }
    
    return "";
  };

  const handleAcademicYearChange = (e) => {
    const value = e.target.value;
    setEnrollmentForm(prev => ({ ...prev, academicYear: value }));
    setAcademicYearError("");
  };

  const handleNewAcademicYearChange = (e) => {
    const value = e.target.value;
    setNewAcademicYear(value);
    setEnrollmentForm(prev => ({ ...prev, academicYear: value }));
    
    if (value) {
      const error = validateAcademicYear(value);
      setAcademicYearError(error);
    } else {
      setAcademicYearError("");
    }
  };

  const handleClassChange = (e) => {
    const value = e.target.value;
    setEnrollmentForm(prev => ({ ...prev, classId: value }));
    setClassError("");
  };

  // CSV file handlers
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    // Lets the same file be chosen again after it was corrected
    event.target.value = "";
    if (file) {
      if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
        onShowMessage("Please select a valid CSV file", "error");
        return;
      }
      setEnrollmentForm(prev => ({ ...prev, csvFile: file }));
      setCsvFileName(file.name);
    }
  };

  const handleSubmit = async () => {
    // Validate form
    if (!enrollmentForm.academicYear) {
      setAcademicYearError("Academic year is required");
      return;
    }

    const yearError = validateAcademicYear(enrollmentForm.academicYear);
    if (yearError) {
      setAcademicYearError(yearError);
      return;
    }

    if (!enrollmentForm.classId) {
      setClassError("Class selection is required");
      return;
    }

    if (!enrollmentForm.csvFile) {
      onShowMessage("Please select a CSV file", "error");
      return;
    }

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', enrollmentForm.csvFile);
      formData.append('batchId', batchId);
      formData.append('academicYear', enrollmentForm.academicYear);
      formData.append('classId', enrollmentForm.classId);

      // Call the API and get results
      const response = await uploadStudentsCsvApi(formData);
      
      // Set results and show results dialog
      setUploadResults(response);
      setShowResultsDialog(true);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to process CSV file";
      onShowMessage(errorMessage, "error");
    }
  };

  const handleCreateAndEnroll = async () => {
    setIsCreating(true);
    try {
      // Get pending records (not yet created)
      const pendingRecords = createResults 
        ? uploadResults.records.filter(record => 
            !createResults.success?.some(s => s.email === record.email) &&
            !createResults.failures?.some(f => f.email === record.email)
          )
        : uploadResults.records;

      // Call the GraphQL mutation to create students
      const response = await createStudentsApi(pendingRecords);
      
      if (response.data?.createStudents) {
        const newResults = response.data.createStudents;
        
        // Merge with previous results if any
        const mergedResults = createResults ? {
          success: [...(createResults.success || []), ...(newResults.success || [])],
          failures: [...(createResults.failures || []), ...(newResults.failures || [])],
          totalAttempted: (createResults.totalAttempted || 0) + newResults.totalAttempted,
          successCount: (createResults.successCount || 0) + newResults.successCount,
          failureCount: (createResults.failureCount || 0) + newResults.failureCount
        } : newResults;
        
        // Store results to show in dialog
        setCreateResults(mergedResults);
        
        const { successCount, failureCount } = newResults;
        
        if (successCount > 0 && failureCount === 0) {
          // Complete success - show message and close after delay
          onShowMessage(`Successfully created and enrolled ${successCount} students!`, "success");
          setTimeout(() => {
            handleCloseResultsDialog();
            handleClose();
          }, 2000);
        } else if (successCount > 0 && failureCount > 0) {
          // Partial success - show warning and keep dialog open
          onShowMessage(`Created ${successCount} students. ${failureCount} failed - review errors below.`, "warning");
        } else if (failureCount > 0) {
          // Complete failure - show error and keep dialog open
          onShowMessage(`Failed to add ${failureCount} students - the reason is shown under each one.`, "error");
        }
      } else {
        // The whole request was refused, so there is no reason per student
        const error = response.errors?.[0];
        const reason = error?.extensions?.originalError?.message || error?.message;
        onShowMessage(
          [].concat(reason || "Failed to create students").join(", "),
          "error"
        );
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to create students";
      onShowMessage(errorMessage, "error");
      // Don't close dialog on error - let user see what happened and retry
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteRecord = (email) => {
    setUploadResults(prev => ({
      ...prev,
      records: prev.records.filter(record => record.email !== email)
    }));
    onShowMessage(`Removed ${email} from the list`, "info");
  };

  const handleCloseResultsDialog = () => {
    setShowResultsDialog(false);
    setUploadResults(null);
    setCreateResults(null);
  };

  const handleClose = () => {
    setEnrollmentForm({
      academicYear: "",
      classId: "",
      csvFile: null,
    });
    setAcademicYearError("");
    setClassError("");
    setCsvFileName("");
    setUploadResults(null);
    setCreateResults(null);
    setShowResultsDialog(false);
    setIsCreating(false);
    setShowNewAcademicYear(false);
    setNewAcademicYear("");
    onClose();
  };

  return (
    <>
      <Dialog
      open={open}
      onClose={(event, reason) => {
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
          return;
        }
        handleClose();
      }}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        {batchName}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
            Academic Year *
          </Typography>
          
          {!showNewAcademicYear ? (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
              <FormControl fullWidth error={Boolean(academicYearError)}>
                <InputLabel id="academic-year-select-label">Select Academic Year</InputLabel>
                <Select
                  labelId="academic-year-select-label"
                  id="academic-year-select"
                  value={enrollmentForm.academicYear}
                  label="Select Academic Year"
                  onChange={handleAcademicYearChange}
                >
                  {academicYears.length > 0 ? (
                    academicYears.map((year) => (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem disabled>No academic years available</MenuItem>
                  )}
                </Select>
              </FormControl>
              
              <IconButton
                color="primary"
                onClick={() => setShowNewAcademicYear(true)}
                sx={{ mt: 1 }}
                title="Add New Academic Year"
              >
                <AddIcon />
              </IconButton>
            </Box>
          ) : (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <TextField
                  fullWidth
                  label="New Academic Year"
                  value={newAcademicYear}
                  onChange={handleNewAcademicYearChange}
                  placeholder="e.g., 2024-2025"
                  error={Boolean(academicYearError)}
                  helperText={academicYearError || "Format: YYYY-YYYY"}
                />
                
                <IconButton
                  color="primary"
                  onClick={() => {
                    if (newAcademicYear && !validateAcademicYear(newAcademicYear)) {
                      setShowNewAcademicYear(false);
                      setAcademicYears(prev => [...prev, newAcademicYear]);
                      setEnrollmentForm(prev => ({ ...prev, academicYear: newAcademicYear }));
                    }
                  }}
                  disabled={!newAcademicYear || Boolean(validateAcademicYear(newAcademicYear))}
                  title="Add Academic Year"
                  sx={{ mt: 1 }}
                >
                  <CheckIcon />
                </IconButton>
                
                <IconButton
                  color="secondary"
                  onClick={() => {
                    setShowNewAcademicYear(false);
                    setNewAcademicYear("");
                    setAcademicYearError("");
                  }}
                  title="Cancel"
                  sx={{ mt: 1 }}
                >
                  <CloseIcon />
                </IconButton>
              </Box>
            </Box>
          )}
          
          {academicYearError && !showNewAcademicYear && (
            <Typography variant="caption" color="error" sx={{ mt: 1, fontSize: '0.75rem', display: 'block' }}>
              {academicYearError}
            </Typography>
          )}
        </Box>
        <Box>
         <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, pb:0, mb:0 }}>
            Select Class to Enroll *
          </Typography>
        
        <FormControl fullWidth margin="normal" required error={Boolean(classError)} sx={{ mb: 5, pt:0, mt:1 }}>
          <InputLabel id="class-select-label">Select Class to Enroll</InputLabel>
          <Select
            labelId="class-select-label"
            id="class-select"
            value={enrollmentForm.classId}
            label="Select Class to Enroll"
            onChange={handleClassChange}
          >
            {classes.length > 0 ? (
              classes.map((classItem) => (
                <MenuItem key={classItem.class_id} value={classItem.class_id}>
                  {classItem.name}
                </MenuItem>
              ))
            ) : (
              <MenuItem disabled>No classes available</MenuItem>
            )}
          </Select>
          {classError && (
            <Typography variant="caption" color="error">
              {classError}
            </Typography>
          )}
        </FormControl>
        </Box>

        <Box sx={{ mb: 3 }}>
          <Button
            variant="text"
            startIcon={<DownloadIcon />}
            onClick={downloadTemplate}
            sx={{ textTransform: "none" }}
          >
            Download Template
          </Button>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
            Open it in Excel, add one student per row and save it as CSV. The
            password needs at least 6 characters. The phone number is optional
            (10 digits, without +91).
          </Typography>
          <input
            accept=".csv"
            style={{ display: 'none' }}
            id="csv-upload-button"
            type="file"
            onChange={handleFileSelect}
          />
          <label htmlFor="csv-upload-button">
            <Button
              variant="outlined"
              component="span"
              startIcon={<CloudUploadIcon />}
              fullWidth
              sx={{ 
                py: 2,
                borderStyle: 'dashed',
                borderWidth: 2,
                '&:hover': {
                  borderStyle: 'dashed',
                  borderWidth: 2,
                }
              }}
            >
              {csvFileName || "Upload Students CSV"}
            </Button>
          </label>
          {csvFileName && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Selected: {csvFileName}
            </Typography>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={handleClose}>Cancel</Button>
        <Button 
          onClick={handleSubmit}
          variant="contained"
          disabled={!enrollmentForm.academicYear || !enrollmentForm.classId || !enrollmentForm.csvFile || Boolean(academicYearError) || Boolean(classError)}
        >
          Preview Upload
        </Button>
      </DialogActions>
    </Dialog>
    
    {/* Results Dialog */}
    <CsvUploadResultsDialog
      open={showResultsDialog}
      onClose={handleCloseResultsDialog}
      uploadResults={uploadResults}
      createResults={createResults}
      onCreateAndEnroll={handleCreateAndEnroll}
      onDeleteRecord={handleDeleteRecord}
      loading={isCreating}
    />
    </>
  );
};

export default EnrollmentDialog;