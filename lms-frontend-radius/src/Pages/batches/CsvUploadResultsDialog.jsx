import React from "react";
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Alert,
  Tooltip,
} from "@mui/material";
import {
  Person as PersonIcon,
  Email as EmailIcon,
  VpnKey as VpnKeyIcon,
  Delete as DeleteIcon,
  Error as ErrorIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";

const CsvUploadResultsDialog = ({ 
  open, 
  onClose, 
  uploadResults,
  createResults = null, // Results from create API
  onCreateAndEnroll,
  onDeleteRecord,
  loading = false
}) => {
  if (!uploadResults) return null;

  const { batchName, academic_year, records = [] } = uploadResults;
  
  // Create a map of email to success/failure status
  const resultMap = new Map();
  if (createResults?.success) {
    createResults.success.forEach(item => {
      resultMap.set(item.email, { status: 'success', data: item });
    });
  }
  if (createResults?.failures) {
    createResults.failures.forEach(item => {
      resultMap.set(item.email, { status: 'failure', error: item.error });
    });
  }
  
  const hasResults = createResults !== null;
  const pendingRecords = hasResults ? records.filter(record => !resultMap.has(record.email)) : records;
  const failedEmails = hasResults ? createResults.failures?.map(f => f.email) || [] : [];
  const hasFailedRecordsInTable = records.some(record => failedEmails.includes(record.email));

  return (
    <Dialog
      open={open}
      onClose={(event, reason) => {
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
          return;
        }
        onClose();
      }}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { minHeight: '70vh' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <PersonIcon color="primary" />
          <Box>
            <Typography variant="h6" component="div">
              CSV Upload Preview
            </Typography>
            <Typography variant="subtitle2" color="text.secondary">
              {batchName} • {academic_year}
            </Typography>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {/* Summary */}
        <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" gutterBottom>
            {hasResults ? 'Creation Results' : 'Upload Summary'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {hasResults ? (
              <>
                <Chip 
                  label={`${createResults.successCount || 0} Created`} 
                  color="success" 
                  variant="outlined"
                  icon={<CheckCircleIcon />}
                />
                <Chip 
                  label={`${records.filter(record => failedEmails.includes(record.email)).length} Failed`} 
                  color="error" 
                  variant="outlined"
                  icon={<ErrorIcon />}
                />
                <Chip 
                  label={`${pendingRecords.length} Pending`} 
                  color="warning" 
                  variant="outlined"
                />
              </>
            ) : (
              <Chip 
                label={`${records.length} Students`} 
                color="primary" 
                variant="outlined"
              />
            )}
            <Chip 
              label={`Batch: ${batchName}`} 
              color="secondary" 
              variant="outlined"
            />
            <Chip 
              label={`Academic Year: ${academic_year}`} 
              color="info" 
              variant="outlined"
            />
          </Box>
          
          {hasFailedRecordsInTable && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              {records.filter(record => failedEmails.includes(record.email)).length} student(s) could not be added. The reason is shown under each one.{" "}
              {pendingRecords.length > 0
                ? "The pending students are not added yet: remove the failed ones with the delete button, then try again."
                : "Correct the file and upload it again."}
            </Alert>
          )}
        </Box>

        {/* Students Table */}
        <TableContainer 
          component={Paper} 
          elevation={0} 
          variant="outlined"
          sx={{
            maxHeight: 400,
            overflow: 'auto',
            '& .MuiTable-root': {
              minWidth: 650,
            }
          }}
        >
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                {hasResults && (
                  <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600, bgcolor: 'primary.main', width: 40 }}>
                    {/* Error indicator column */}
                  </TableCell>
                )}
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600, bgcolor: 'primary.main' }}>
                  #
                </TableCell>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600, bgcolor: 'primary.main' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon fontSize="small" />
                    Name
                  </Box>
                </TableCell>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600, bgcolor: 'primary.main' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmailIcon fontSize="small" />
                    Email
                  </Box>
                </TableCell>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600, bgcolor: 'primary.main' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <VpnKeyIcon fontSize="small" />
                    Password
                  </Box>
                </TableCell>
                {hasResults && (
                  <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600, bgcolor: 'primary.main' }}>
                    Status
                  </TableCell>
                )}
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600, bgcolor: 'primary.main', width: 60 }}>
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((record, index) => {
                const result = resultMap.get(record.email);
                const isSuccess = result?.status === 'success';
                const isFailure = result?.status === 'failure';
                const isPending = !result;
                
                return (
                  <TableRow 
                    key={record.email} 
                    sx={{ 
                      '&:nth-of-type(odd)': { bgcolor: 'action.hover' },
                      '&:hover': { bgcolor: 'action.selected' },
                      ...(isFailure && { 
                        borderLeft: '4px solid',
                        borderLeftColor: 'error.main'
                      })
                    }}
                  >
                    {hasResults && (
                      <TableCell sx={{ p: 1, textAlign: 'center' }}>
                        {isFailure && (
                          <Tooltip 
                            title={
                              <Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                                  Creation Failed
                                </Typography>
                                <Typography variant="body2">
                                  {result.error}
                                </Typography>
                              </Box>
                            } 
                            arrow
                            placement="right"
                          >
                            <ErrorIcon 
                              color="error" 
                              fontSize="small"
                              sx={{ 
                                animation: 'pulse 2s infinite',
                                '@keyframes pulse': {
                                  '0%': { opacity: 1 },
                                  '50%': { opacity: 0.5 },
                                  '100%': { opacity: 1 }
                                }
                              }}
                            />
                          </Tooltip>
                        )}
                        {isSuccess && (
                          <Tooltip title="Successfully created" arrow placement="right">
                            <CheckCircleIcon color="success" fontSize="small" />
                          </Tooltip>
                        )}
                      </TableCell>
                    )}
                    <TableCell sx={{ fontWeight: 500 }}>
                      {index + 1}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {record.first_name} {record.last_name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {record.email}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontFamily: 'monospace',
                          bgcolor: 'grey.100',
                          px: 1,
                          py: 0.5,
                          borderRadius: 0.5,
                          display: 'inline-block',
                          fontSize: '0.75rem'
                        }}
                      >
                        {record.password}
                      </Typography>
                    </TableCell>
                    {hasResults && (
                      <TableCell>
                        {isSuccess && (
                          <Chip 
                            label="Created" 
                            color="success" 
                            size="small"
                            icon={<CheckCircleIcon />}
                          />
                        )}
                        {isFailure && (
                          <Chip 
                            label="Failed" 
                            color="error" 
                            size="small"
                            icon={<ErrorIcon />}
                          />
                        )}
                        {isFailure && (
                          <Typography
                            variant="body2"
                            color="error"
                            sx={{ mt: 0.5, maxWidth: 340, overflowWrap: 'anywhere' }}
                          >
                            {result.error || 'The server did not give a reason.'}
                          </Typography>
                        )}
                        {isPending && (
                          <Chip 
                            label="Pending" 
                            color="warning" 
                            size="small"
                          />
                        )}
                      </TableCell>
                    )}
                    <TableCell>
                      <Tooltip title="Remove this record">
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => onDeleteRecord(record.email)}
                          disabled={loading}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {records.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              No student records found in the uploaded file.
            </Typography>
          </Box>
        )}
      </DialogContent>
      
      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button 
          onClick={onClose} 
          variant="outlined"
          disabled={loading}
        >
          {hasResults ? 'Close' : 'Cancel'}
        </Button>
        <Button 
          onClick={onCreateAndEnroll}
          variant="contained"
          disabled={records.length === 0 || loading || hasFailedRecordsInTable}
          sx={{ minWidth: 180 }}
        >
          {loading ? 'Creating...' : hasResults ? 'Create Students & Enroll' : 'Create Students & Enroll'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CsvUploadResultsDialog;