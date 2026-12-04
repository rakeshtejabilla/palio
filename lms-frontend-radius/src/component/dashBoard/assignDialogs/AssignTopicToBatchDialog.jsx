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
} from '@mui/material';
import PropTypes from 'prop-types';
import { getBatchesEnrolledForSubjectApi, assignTopicToBatchApi, unAssignTopicToBatchApi } from '../../../service/services/palioManagementApi';

const AssignTopicToBatchDialog = ({ 
  open, 
  onClose, 
  subjectId,
  topicId, 
  topicName,
  subjectName, 
  actionType
}) => {
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedBatchData, setSelectedBatchData] = useState(null);
  const [batchesData, setBatchesData] = useState([]);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [batchesError, setBatchesError] = useState(null);
  const [assignmentLoading, setAssignmentLoading] = useState(false);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Fetch batches when dialog opens
  useEffect(() => {
    const fetchBatches = async () => {
      if (!open || !subjectId) return;
      
      try {
        setBatchesLoading(true);
        setBatchesError(null);
        
        const response = await getBatchesEnrolledForSubjectApi(subjectId);
        setBatchesData(response?.data?.getBatchesEnrolledForSubject || []);
      } catch (error) {
        console.error('Error fetching batches:', error);
        setBatchesError(error);
      } finally {
        setBatchesLoading(false);
      }
    };

    fetchBatches();
  }, [open, subjectId]);

  // Reset selection when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setSelectedBatch('');
      setSelectedBatchData(null);
      setBatchesData([]);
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

  // Helper function to show snackbar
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

  const handleAssign = async () => {
    if (!selectedBatchData) {
      showSnackbar('Please select a batch', 'warning');
      return;
    }

    try {
      setAssignmentLoading(true);
      
      // Call the actual API
      const response = await assignTopicToBatchApi(
        selectedBatchData.batchId,
        topicId,
        selectedBatchData.academicYear
      );
      
      console.log('Assignment response:', response);
      
      // Check for GraphQL errors first
      if (response?.errors && response.errors.length > 0) {
        const errorMessage = response.errors[0]?.message || 'Assignment failed';
        showSnackbar(`Error: ${errorMessage}`, 'error');
        return;
      }
      
      // Check for successful assignment
      if (response?.data?.assignTopicToBatch === true) {
        showSnackbar(
          `Topic "${topicName}" successfully assigned to ${selectedBatchData.batchName} (${selectedBatchData.academicYear})`,
          'success'
        );
        
        // Close the dialog after a brief delay
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        showSnackbar('Assignment failed. Please try again.', 'error');
      }
      
    } catch (error) {
      console.error('Topic assignment error:', error);
      showSnackbar('Assignment failed. Please try again.', 'error');
    } finally {
      setAssignmentLoading(false);
    }
  };

  const handleUnAssign = async () => {
    if (!selectedBatchData) {
      showSnackbar('Please select a batch', 'warning');
      return;
    }

    try {
      setAssignmentLoading(true);
      
      // Call the actual API for unassignment
      // Assuming unAssignTopicToBatchApi is defined similarly to assignTopicToBatchApi
      const response = await unAssignTopicToBatchApi(
        selectedBatchData.batchId,
        topicId,
        selectedBatchData.academicYear
      );
      
      console.log('Unassignment response:', response);
      
      // Check for GraphQL errors first
      if (response?.errors && response.errors.length > 0) {
        const errorMessage = response.errors[0]?.message || 'Unassignment failed';
        showSnackbar(`Error: ${errorMessage}`, 'error');
        return;
      }
      
      // Check for successful unassignment
      if (response?.data?.unAssignTopicFromBatch === true) {
        showSnackbar(
          `Topic "${topicName}" successfully unassigned from ${selectedBatchData.batchName} (${selectedBatchData.academicYear})`,
          'success'
        );
        
        // Close the dialog after a brief delay
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        showSnackbar('Unassignment failed. Please try again.', 'error');
      }
      
    } catch (error) {
      console.error('Topic unassignment error:', error);
      showSnackbar('Unassignment failed. Please try again.', 'error');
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
          {actionType === "assign" ? "Assign Topic to Batch" : "Unassign Topic from Batch"}
        </Typography>
        {topicName && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Topic: {topicName}
          </Typography>
        )}
        {subjectName && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Subject: {subjectName}
          </Typography>
        )}
      </DialogTitle>
      
      <DialogContent sx={{ pt: 2 }}>
        {batchesLoading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="120px">
            <CircularProgress color="primary" />
          </Box>
        ) : batchesError ? (
          <Box textAlign="center" minHeight="120px" display="flex" alignItems="center" justifyContent="center">
            <Typography color="error">
              Error loading batches: {batchesError.message}
            </Typography>
          </Box>
        ) : batches.length === 0 ? (
          <Box textAlign="center" minHeight="120px" display="flex" alignItems="center" justifyContent="center">
            <Typography color="text.secondary">
              No batches available for this subject
            </Typography>
          </Box>
        ) : (
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel id="batch-select-label">Select Batch</InputLabel>
            <Select
              labelId="batch-select-label"
              id="batch-select"
              value={selectedBatch}
              label="Select Batch"
              onChange={handleBatchChange}
              sx={{ borderRadius: '8px' }}
            >
              {batches.map((batch) => (
                <MenuItem 
                  key={`${batch.batchId}-${batch.academicYear}`} 
                  value={`${batch.batchId}-${batch.academicYear}`}
                >
                  {batch.batchName} - ({batch.academicYear})
                </MenuItem>
              ))}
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

AssignTopicToBatchDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  subjectId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  topicId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  topicName: PropTypes.string,
  subjectName: PropTypes.string,
  actionType: PropTypes.oneOf(['assign', 'unassign']).isRequired,
};

export default AssignTopicToBatchDialog;