import React, { useState } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Switch from '@mui/material/Switch';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { blue } from '@mui/material/colors';

import SearchIcon from '@mui/icons-material/Search';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SchoolIcon from '@mui/icons-material/School';

import { updateSchoolAPI, deleteSchoolAPI } from '../../service/services/cloud/schoolService';
import SchoolTypeDialog from './SchoolTypeDialog';
import { schoolsDataSingleton } from '../../utils/schoolsDataSingleton';

interface SchoolItem {
  id: string;
  name: string;
  cloud_only?: boolean;
  created_at?: string;
  updated_at?: string;
}

interface SchoolsTableProps {
  schoolsData: SchoolItem[];
  isLoading: boolean;
  getSchoolsAPI?: (forceRefresh?: boolean) => Promise<void>;
}

const SchoolsTableComponent: React.FC<SchoolsTableProps> = ({
  schoolsData = [],
  isLoading = false,
  getSchoolsAPI,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Edit Dialog State
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<SchoolItem | null>(null);
  const [editName, setEditName] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingSchool, setDeletingSchool] = useState<SchoolItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // School whose type is being changed
  const [typeSchool, setTypeSchool] = useState<SchoolItem | null>(null);

  const handleTypeChanged = async (message: string) => {
    setTypeSchool(null);
    showToast(message, 'success');
    if (getSchoolsAPI) await getSchoolsAPI(true);
  };

  // Toast State
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'warning' | 'info' }>({
    open: false,
    message: '',
    severity: 'info',
  });

  const showToast = (message: string, severity: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setToast({ open: true, message, severity });
  };

  const handleRefresh = async () => {
    if (getSchoolsAPI) {
      await getSchoolsAPI(true);
      showToast('Schools refreshed', 'success');
    }
  };

  // Open Edit Dialog
  const handleOpenEdit = (school: SchoolItem) => {
    setEditingSchool(school);
    setEditName(school.name || '');
    setEditDialogOpen(true);
  };

  // Save Edit
  const handleSaveEdit = async () => {
    if (!editingSchool) return;
    const trimmed = editName.trim();
    if (!trimmed) {
      showToast('School name cannot be empty', 'warning');
      return;
    }

    try {
      setIsUpdating(true);
      const res = await updateSchoolAPI(editingSchool.id, trimmed);
      if (res && res.errors && res.errors.length > 0) {
        throw new Error(res.errors[0]?.message || 'Failed to update school');
      }

      showToast(`School updated to "${trimmed}" successfully!`, 'success');
      setEditDialogOpen(false);
      setEditingSchool(null);

      // Invalidate singleton cache and refresh list
      schoolsDataSingleton.reset();
      if (getSchoolsAPI) {
        await getSchoolsAPI(true);
      }
    } catch (err: any) {
      console.error('Error updating school:', err);
      showToast(err.message || 'Failed to update school', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  // Open Delete Dialog
  const handleOpenDelete = (school: SchoolItem) => {
    setDeletingSchool(school);
    setDeleteDialogOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!deletingSchool) return;

    try {
      setIsDeleting(true);
      const res = await deleteSchoolAPI(deletingSchool.id);
      if (res && res.errors && res.errors.length > 0) {
        throw new Error(res.errors[0]?.message || 'Failed to delete school');
      }

      showToast(`School "${deletingSchool.name}" deleted successfully!`, 'success');
      setDeleteDialogOpen(false);
      setDeletingSchool(null);

      // Invalidate singleton cache and refresh list
      schoolsDataSingleton.reset();
      if (getSchoolsAPI) {
        await getSchoolsAPI(true);
      }
    } catch (err: any) {
      console.error('Error deleting school:', err);
      showToast(err.message || 'Failed to delete school', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter schools by search query
  const filteredSchools = (schoolsData || []).filter((school) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nameMatch = (school.name || '').toLowerCase().includes(q);
    const idMatch = (school.id || '').toLowerCase().includes(q);
    return nameMatch || idMatch;
  });

  const formatDate = (dateString?: string) => {
    if (!dateString) return '—';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Box position="relative">
      {/* Top Search & Filter Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          border: '1px solid #e2e8f0',
          borderRadius: '10px',
          backgroundColor: '#ffffff',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <TextField
            size="small"
            placeholder="Search school name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ fontSize: 18, color: '#94a3b8', mr: 0.5 }} />,
            }}
            sx={{
              width: 280,
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                fontSize: '13px',
              },
            }}
          />
          <Chip
            label={`${filteredSchools.length} ${filteredSchools.length === 1 ? 'school' : 'schools'}`}
            size="small"
            sx={{
              backgroundColor: '#f1f5f9',
              color: '#475569',
              fontWeight: 600,
              fontSize: '12px',
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Refresh schools list">
            <IconButton
              onClick={handleRefresh}
              size="small"
              sx={{
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                p: '7px',
                '&:hover': { backgroundColor: '#f1f5f9' },
              }}
            >
              <RefreshIcon sx={{ fontSize: 18, color: '#64748b' }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>

      {/* Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: '1px solid #e2e8f0',
          borderRadius: '10px',
          overflow: 'hidden',
        }}
      >
        <Table sx={{ minWidth: 700 }} aria-label="schools table">
          <TableHead>
            <TableRow sx={{ bgcolor: blue[200] }}>
              <TableCell sx={{ fontWeight: 600, color: '#1e293b', fontSize: '13px' }}>
                School ID
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#1e293b', fontSize: '13px' }}>
                Name
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#1e293b', fontSize: '13px' }}>
                Mode
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#1e293b', fontSize: '13px' }}>
                Created At
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#1e293b', fontSize: '13px' }}>
                Updated At
              </TableCell>
              <TableCell
                align="center"
                sx={{ fontWeight: 600, color: '#1e293b', fontSize: '13px', minWidth: 100 }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={6} sx={{ padding: 0 }}>
                  <LinearProgress sx={{ width: '100%' }} />
                </TableCell>
              </TableRow>
            )}

            {!isLoading && filteredSchools.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6, color: '#94a3b8' }}>
                  No schools found matching criteria
                </TableCell>
              </TableRow>
            ) : (
              filteredSchools.map((row) => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  {/* School ID */}
                  <TableCell
                    component="th"
                    scope="row"
                    sx={{
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      color: '#64748b',
                    }}
                  >
                    {row.id}
                  </TableCell>

                  {/* School Name */}
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <SchoolIcon sx={{ fontSize: 18, color: '#2563eb' }} />
                      <Typography sx={{ fontWeight: 600, color: '#1e293b', fontSize: '13px' }}>
                        {row.name}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* School type */}
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Switch
                      size="small"
                      checked={!!row.cloud_only}
                      onChange={() => setTypeSchool(row)}
                      inputProps={{ 'aria-label': `Cloud mode: ${row.name}` }}
                    />
                    <Typography component="span" sx={{ fontSize: '12px', color: '#64748b', ml: 0.5 }}>
                      {row.cloud_only ? 'Cloud' : 'Local'}
                    </Typography>
                  </TableCell>

                  {/* Created At */}
                  <TableCell sx={{ color: '#64748b', fontSize: '12px' }}>
                    {formatDate(row.created_at)}
                  </TableCell>

                  {/* Updated At */}
                  <TableCell sx={{ color: '#64748b', fontSize: '12px' }}>
                    {formatDate(row.updated_at)}
                  </TableCell>

                  {/* Actions: Edit & Delete */}
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <Tooltip title="Edit School">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenEdit(row)}
                          sx={{
                            color: '#2563eb',
                            '&:hover': { backgroundColor: '#eff6ff' },
                          }}
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete School">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDelete(row)}
                          sx={{
                            color: '#ef4444',
                            '&:hover': { backgroundColor: '#fef2f2' },
                          }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <SchoolTypeDialog
        school={typeSchool}
        onClose={() => setTypeSchool(null)}
        onChanged={handleTypeChanged}
      />

      {/* ── Edit School Dialog ── */}
      <Dialog
        open={editDialogOpen}
        onClose={() => !isUpdating && setEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#1e1b4b' }}>
          Edit School
        </DialogTitle>
        <DialogContent dividers>
          <TextField
            label="School ID"
            fullWidth
            size="small"
            value={editingSchool?.id || ''}
            disabled
            sx={{ mb: 2.5, '& input': { fontFamily: 'monospace', fontSize: '12px' } }}
            helperText="School identifier (cannot be changed)"
          />
          <TextField
            label="School Name *"
            fullWidth
            size="small"
            autoFocus
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            disabled={isUpdating}
            placeholder="Enter school name"
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setEditDialogOpen(false)}
            sx={{ textTransform: 'none' }}
            disabled={isUpdating}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveEdit}
            disabled={isUpdating}
            sx={{
              textTransform: 'none',
              backgroundColor: '#2563eb',
              fontWeight: 600,
            }}
          >
            {isUpdating ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Delete School Confirmation Dialog ── */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => !isDeleting && setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#b91c1c' }}>
          Delete School
        </DialogTitle>
        <DialogContent dividers>
          <DialogContentText sx={{ color: '#334155', fontSize: '14px' }}>
            Are you sure you want to delete <strong>{deletingSchool?.name}</strong>?
          </DialogContentText>
          <Typography variant="body2" sx={{ color: '#64748b', mt: 1.5, fontSize: '12px' }}>
            This will permanently remove the school and unassign any users and content allocations attached to it.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ textTransform: 'none' }}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {isDeleting ? <CircularProgress size={18} sx={{ color: '#fff' }} /> : 'Delete School'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          severity={toast.severity}
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SchoolsTableComponent;
