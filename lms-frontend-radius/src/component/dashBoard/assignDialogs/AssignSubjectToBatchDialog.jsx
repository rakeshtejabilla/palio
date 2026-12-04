import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  CircularProgress,
  Snackbar,
  Alert,
  FormControlLabel,
  Checkbox,
  Chip,
} from '@mui/material';
import PropTypes from 'prop-types';
import { 
  getBatchesEnrolledForClassApi, 
  getBatchesEnrolledForSubjectApi, 
  unAssignSubjectToBatchApi 
} from '../../../service/services/palioManagementApi';
import { assignSubjectToBatchApi } from '../../../service/services/localClassesPalioManagementApi';

const AssignSubjectToBatchDialog = ({ 
  open, 
  onClose, 
  classId, 
  subjectId, 
  subjectName,
  actionType
}) => {
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedBatchData, setSelectedBatchData] = useState(null);
  const [batchesData, setBatchesData] = useState([]);
  const [assignedBatches, setAssignedBatches] = useState([]);
  const [classBatches, setClassBatches] = useState([]);
  const [assignAllContents, setAssignAllContents] = useState(false);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [batchesError, setBatchesError] = useState(null);
  const [assignmentLoading, setAssignmentLoading] = useState(false);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Fetch both class batches and already assigned batches when dialog opens
  useEffect(() => {
    const fetchBatches = async () => {
      if (!open) return;
      
      try {
        setBatchesLoading(true);
        setBatchesError(null);

        const promises = [];
        if (classId) {
          promises.push(getBatchesEnrolledForClassApi(Number(classId)));
        } else {
          promises.push(Promise.resolve({ data: { getBatchesEnrolledForClass: [] } }));
        }

        if (subjectId) {
          promises.push(getBatchesEnrolledForSubjectApi(Number(subjectId)));
        } else {
          promises.push(Promise.resolve({ data: { getBatchesEnrolledForSubject: [] } }));
        }

        const [classRes, subjectRes] = await Promise.all(promises);
        const cBatches = classRes?.data?.getBatchesEnrolledForClass || [];
        const sBatches = subjectRes?.data?.getBatchesEnrolledForSubject || [];

        setClassBatches(cBatches);
        setAssignedBatches(sBatches);

        // For unassign, show only batches that actually have this subject assigned
        // For assign, show all batches enrolled in the class
        if (actionType === 'unassign') {
          setBatchesData(sBatches);
        } else {
          setBatchesData(cBatches);
        }
      } catch (error) {
        console.error('Error fetching batches:', error);
        setBatchesError(error);
      } finally {
        setBatchesLoading(false);
      }
    };

    fetchBatches();
  }, [open, classId, subjectId, actionType]);

  // Reset selection when dialog closes
  useEffect(() => {
    if (!open) {
      setSelectedBatch('');
      setSelectedBatchData(null);
      setBatchesData([]);
      setAssignedBatches([]);
      setClassBatches([]);
      setAssignAllContents(false);
      setBatchesError(null);
      setAssignmentLoading(false);
      setSnackbar({ open: false, message: '', severity: 'success' });
    }
  }, [open]);

  // Handle snackbar close
  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleBatchChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedBatch(selectedValue);
    
    // Find the selected batch data
    const batchData = batchesData?.find(
      (batch) => `${batch.batchId}-${batch.academicYear}` === selectedValue
    );
    setSelectedBatchData(batchData);
  };

  const isBatchAlreadyAssigned = (batch) => {
    return assignedBatches.some(
      (ab) => ab.batchId === batch.batchId && ab.academicYear === batch.academicYear
    );
  };

  const formatBatchDisplay = (batch) => {
    if (!batch) return '';
    const name = batch.batchName || '';
    const year = batch.academicYear || '';
    if (year && name.includes(year)) {
      return name;
    }
    return year ? `${name} (${year})` : name;
  };

  const handleAssign = async () => {
    if (!selectedBatchData) {
      showSnackbar('Please select a batch', 'warning');
      return;
    }

    try {
      setAssignmentLoading(true);
      
      // Call the assignment API with the assignAllContents flag
      const response = await assignSubjectToBatchApi(
        selectedBatchData.batchId,
        Number(subjectId),
        selectedBatchData.academicYear,
        assignAllContents
      );
      
      if (response?.data?.assignSubjectToBatch === true) {
        showSnackbar(
          assignAllContents
            ? `Subject and all contents successfully assigned to ${selectedBatchData.batchName} (${selectedBatchData.academicYear})`
            : `Subject successfully assigned to ${selectedBatchData.batchName} (${selectedBatchData.academicYear})`,
          'success'
        );
        
        // Refresh assigned batches list to reflect changes immediately
        if (subjectId) {
          try {
            const updated = await getBatchesEnrolledForSubjectApi(Number(subjectId));
            setAssignedBatches(updated?.data?.getBatchesEnrolledForSubject || []);
          } catch (e) {
            console.error('Failed to update assigned batches list:', e);
          }
        }

        setTimeout(() => {
          onClose();
        }, 1500);
      } else if (response?.errors && response.errors.length > 0) {
        const errorMessage = response.errors[0]?.message || 'Assignment failed';
        showSnackbar(`Error: ${errorMessage}`, 'error');
      } else {
        showSnackbar('Assignment failed. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Assignment error:', error);
      let errorMessage = 'Network error. Please check your connection and try again.';
      if (error?.response?.data?.errors?.length > 0) {
        errorMessage = error.response.data.errors[0].message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      showSnackbar(`Assignment failed: ${errorMessage}`, 'error');
    } finally {
      setAssignmentLoading(false);
    }
  };

  const handleUnAssign = async () => {
    if (!selectedBatchData) {
      showSnackbar('Please select a batch to unassign', 'warning');
      return;
    }

    try {
      setAssignmentLoading(true);
      
      const response = await unAssignSubjectToBatchApi(
        selectedBatchData.batchId,
        Number(subjectId),
        selectedBatchData.academicYear
      );
      
      if (response?.data?.unAssignSubjectToBatch === true) {
        showSnackbar(
          `Subject successfully unassigned from ${selectedBatchData.batchName} (${selectedBatchData.academicYear})`,
          'success'
        );
        
        // Refresh assigned batches list
        if (subjectId) {
          try {
            const updated = await getBatchesEnrolledForSubjectApi(Number(subjectId));
            const updatedBatches = updated?.data?.getBatchesEnrolledForSubject || [];
            setAssignedBatches(updatedBatches);
            setBatchesData(updatedBatches);
          } catch (e) {
            console.error('Failed to update assigned batches list:', e);
          }
        }

        setTimeout(() => {
          onClose();
        }, 1500);
      } else if (response?.errors && response.errors.length > 0) {
        const errorMessage = response.errors[0]?.message || 'Unassignment failed';
        showSnackbar(`Error: ${errorMessage}`, 'error');
      } else {
        showSnackbar('Unassignment failed. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Unassignment error:', error);
      let errorMessage = 'Network error. Please check your connection and try again.';
      if (error?.response?.data?.errors?.length > 0) {
        errorMessage = error.response.data.errors[0].message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      showSnackbar(`Unassignment failed: ${errorMessage}`, 'error');
    } finally {
      setAssignmentLoading(false);
    }
  };

  const handleAssignOrUnassign = async () => {
    if (actionType === "assign") {
      await handleAssign();
    } else {
      await handleUnAssign();
    }
  };

  const handleCancel = () => {
    onClose();
  };

  const batches = batchesData || [];

  return (
    <Dialog 
      open={open} 
      onClose={(_event, reason) => {
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
          return;
        }
        onClose();
      }}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '12px',
          padding: '8px',
        }
      }}
    >
      <DialogTitle>
        <Typography fontWeight="600" sx={{ fontSize: '1.25rem' }}>
          {actionType === "assign" ? "Assign Subject to Batch" : "Unassign Subject from Batch"}
        </Typography>
        {subjectName && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Subject: <strong>{subjectName}</strong>
          </Typography>
        )}
      </DialogTitle>
      
      <DialogContent sx={{ pt: 1 }}>
        {/* Section showing batches that already have this subject assigned */}
        <Box sx={{ mb: 2.5, p: 1.5, bgcolor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.8 }}>
            Batches already assigned to this subject:
          </Typography>
          {assignedBatches && assignedBatches.length > 0 ? (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
              {assignedBatches.map((batch) => (
                <Chip
                  key={`${batch.batchId}-${batch.academicYear}`}
                  label={formatBatchDisplay(batch)}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 500 }}
                />
              ))}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', fontSize: '0.85rem' }}>
              No batches currently assigned to this subject.
            </Typography>
          )}
        </Box>

        {batchesLoading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="120px">
            <CircularProgress color="primary" />
          </Box>
        ) : batchesError ? (
          <Box textAlign="center" minHeight="100px" display="flex" alignItems="center" justifyContent="center">
            <Typography color="error">
              Error loading batches: {batchesError.message}
            </Typography>
          </Box>
        ) : batches.length === 0 ? (
          <Box textAlign="center" minHeight="100px" display="flex" alignItems="center" justifyContent="center">
            <Typography color="text.secondary">
              {actionType === 'unassign' 
                ? 'No batches are currently assigned to this subject to unassign.' 
                : 'No batches available for this class.'}
            </Typography>
          </Box>
        ) : (
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel id="batch-select-label">
              {actionType === 'assign' ? 'Select Batch to Assign' : 'Select Batch to Unassign'}
            </InputLabel>
            <Select
              labelId="batch-select-label"
              id="batch-select"
              value={selectedBatch}
              label={actionType === 'assign' ? 'Select Batch to Assign' : 'Select Batch to Unassign'}
              onChange={handleBatchChange}
              sx={{ borderRadius: '8px' }}
            >
              {batches.map((batch) => {
                const isAssigned = isBatchAlreadyAssigned(batch);
                return (
                  <MenuItem 
                    key={`${batch.batchId}-${batch.academicYear}`} 
                    value={`${batch.batchId}-${batch.academicYear}`}
                    sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <span>{formatBatchDisplay(batch)}</span>
                    {actionType === 'assign' && isAssigned && (
                      <Chip 
                        label="Already Assigned" 
                        size="small" 
                        color="success" 
                        variant="outlined" 
                        sx={{ ml: 1, fontSize: '0.72rem', height: 20 }}
                      />
                    )}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        )}
        
        {selectedBatchData && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: '8px' }}>
            <Typography variant="subtitle2" color="text.secondary">
              Selected Batch Details:
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              <strong>Batch Name:</strong> {selectedBatchData.batchName}
            </Typography>
            <Typography variant="body2">
              <strong>Academic Year:</strong> {selectedBatchData.academicYear}
            </Typography>
          </Box>
        )}

        {/* Checkbox for assigning all contents inside the subject */}
        {actionType === 'assign' && (
          <Box sx={{ mt: 2.5, p: 1.5, bgcolor: '#f0f9ff', borderRadius: '8px', border: '1px solid #bae6fd' }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={assignAllContents}
                  onChange={(e) => setAssignAllContents(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#0369a1' }}>
                    Assign entire content inside this subject
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.4, mt: 0.3 }}>
                    If selected, all topics, subtopics, and deeper topics will be assigned to this batch automatically. Leave unselected to assign individual content separately.
                  </Typography>
                </Box>
              }
              sx={{ alignItems: 'flex-start', m: 0 }}
            />
          </Box>
        )}
      </DialogContent>
      
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button 
          onClick={handleCancel}
          variant="outlined"
          sx={{ 
            borderRadius: '8px',
            textTransform: 'none',
            fontWeight: '600',
            minWidth: '80px'
          }}
        >
          Cancel
        </Button>
        <Button 
          onClick={handleAssignOrUnassign}
          variant="contained"
          disabled={!selectedBatch || batchesLoading || assignmentLoading}
          sx={{ 
            borderRadius: '8px',
            textTransform: 'none',
            fontWeight: '600',
            minWidth: '80px',
            position: 'relative'
          }}
        >
          {assignmentLoading ? (
            <>
              <CircularProgress size={16} sx={{ mr: 1, color: 'inherit' }} />
              {actionType === "assign" ? "Assigning..." : "Unassigning..."}
            </>
          ) : (
            actionType === "assign" ? "Assign" : "Unassign"
          )}
        </Button>
      </DialogActions>
      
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
    </Dialog>
  );
};

AssignSubjectToBatchDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  classId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  subjectId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  subjectName: PropTypes.string,
  actionType: PropTypes.oneOf(['assign', 'unassign']).isRequired,
};

export default AssignSubjectToBatchDialog;
