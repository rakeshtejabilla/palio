import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Box,
    LinearProgress,
    Button,
    Chip,
    TablePagination,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Grid2 as Grid,
    Menu,
    IconButton,
} from '@mui/material';
import { blue } from '@mui/material/colors';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RefreshIcon from '@mui/icons-material/Refresh';

const CloudStudentsTable = ({
    studentsData,
    isLoading,
    pagination,
    onPageChange,
    onRowsPerPageChange,
    schools = [],
    batches = [],
    academicYears = [],
    filters,
    onFilterChange,
}) => {
    const navigate = useNavigate();
    const [batchMenuAnchor, setBatchMenuAnchor] = React.useState(null);
    const [selectedStudentBatches, setSelectedStudentBatches] = React.useState([]);

    const handleChangePage = (event, newPage) => {
        onPageChange(newPage + 1); // Convert to 1-based indexing
    };

    const handleChangeRowsPerPage = (event) => {
        onRowsPerPageChange(parseInt(event.target.value, 10));
    };

    const handleViewStudent = (student) => {
        navigate(`/cloud/analytics/user/${student.id}`);
    };

    const handleResetFilters = () => {
        onFilterChange('schoolIds', []);
        onFilterChange('batchIds', []);
        onFilterChange('academicYears', []);
    };

    // Check if any filters are applied
    const hasActiveFilters = () => {
        return (
            (filters?.schoolIds?.length > 0) ||
            (filters?.batchIds?.length > 0) ||
            (filters?.academicYears?.length > 0)
        );
    };

    const handleBatchMenuOpen = (event, batches) => {
        setBatchMenuAnchor(event.currentTarget);
        setSelectedStudentBatches(batches);
    };

    const handleBatchMenuClose = () => {
        setBatchMenuAnchor(null);
        setSelectedStudentBatches([]);
    };

    return (
        <Box>
            {/* Filters */}
            <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', flex: 1 }}>
                        <Typography variant="h6" sx={{ minWidth: 'max-content' }}>
                            Filters:
                        </Typography>
                        <FormControl size="small" sx={{ minWidth: 150, '& .MuiInputBase-root': { height: 32 } }}>
                            <InputLabel shrink>School</InputLabel>
                            <Select
                                value={filters?.schoolIds?.[0] || ''}
                                label="School"
                                displayEmpty
                                onChange={(e) => onFilterChange('schoolIds', e.target.value ? [e.target.value] : [])}
                            >
                                <MenuItem value="">
                                    <em>All Schools</em>
                                </MenuItem>
                                {schools.map((school) => (
                                    <MenuItem key={school.id} value={school.id}>
                                        {school.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 150, '& .MuiInputBase-root': { height: 32 } }}>
                            <InputLabel shrink>Batch</InputLabel>
                            <Select
                                value={filters?.batchIds?.[0] || ''}
                                label="Batch"
                                displayEmpty
                                onChange={(e) => onFilterChange('batchIds', e.target.value ? [e.target.value] : [])}
                            >
                                <MenuItem value="">
                                    <em>All Batches</em>
                                </MenuItem>
                                {batches.map((batch) => (
                                    <MenuItem key={batch.id} value={batch.id}>
                                        {batch.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 150, '& .MuiInputBase-root': { height: 32 } }}>
                            <InputLabel shrink>Academic Year</InputLabel>
                            <Select
                                value={filters?.academicYears?.[0] || ''}
                                label="Academic Year"
                                displayEmpty
                                onChange={(e) => onFilterChange('academicYears', e.target.value ? [e.target.value] : [])}
                            >
                                <MenuItem value="">
                                    <em>All Years</em>
                                </MenuItem>
                                {academicYears.map((year) => (
                                    <MenuItem key={year.academic_year} value={year.academic_year}>
                                        {year.academic_year}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        {pagination && (
                            <Typography variant="body2" color="text.secondary" fontWeight="medium">
                                Total: {pagination.total_count || 0} records
                            </Typography>
                        )}
                        <Button
                            variant={hasActiveFilters() ? "contained" : "outlined"}
                            size="small"
                            startIcon={<RefreshIcon />}
                            onClick={handleResetFilters}
                            sx={{
                                minWidth: 'auto',
                                ...(hasActiveFilters() && {
                                    backgroundColor: 'primary.main',
                                    color: 'white',
                                    '&:hover': {
                                        backgroundColor: 'primary.dark',
                                    }
                                })
                            }}
                            disabled={!hasActiveFilters()}
                        >
                            Reset
                        </Button>
                    </Box>
                </Box>
            </Box>

            {/* Table */}
            <Box position="relative">
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} aria-label="students table">
                        <TableHead>
                            <TableRow sx={{ bgcolor: blue[200] }}>
                                <TableCell>Full Name</TableCell>
                                <TableCell>Email</TableCell>
                                <TableCell>School Name</TableCell>
                                <TableCell>Batch & Academic Year</TableCell>
                                <TableCell align="center">Enrolled Deep Topics Count</TableCell>
                                <TableCell>Action</TableCell>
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
                            {!isLoading && studentsData?.data?.map((student) => (
                                <TableRow
                                    key={student.id}
                                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                >
                                    <TableCell component="th" scope="row">
                                        {`${student.first_name} ${student.last_name}`}
                                    </TableCell>
                                    <TableCell>{student.email}</TableCell>
                                    <TableCell>{student.school_name}</TableCell>
                                    <TableCell>
                                        <Box>
                                            {student.batch_enrollments?.length > 0 ? (
                                                <>
                                                    <Box>
                                                        <Typography variant="body2" fontWeight="medium">
                                                            {student.batch_enrollments[0].batch_name}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {student.batch_enrollments[0].academic_year}
                                                        </Typography>
                                                    </Box>
                                                    {student.batch_enrollments.length > 1 && (
                                                        <Chip
                                                            label={`+${student.batch_enrollments.length - 1} more`}
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={(e) => handleBatchMenuOpen(e, student.batch_enrollments)}
                                                            sx={{
                                                                mt: 0.5,
                                                                cursor: 'pointer',
                                                                '&:hover': {
                                                                    backgroundColor: 'action.hover'
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                </>
                                            ) : (
                                                <Typography variant="body2" color="text.secondary">
                                                    No batch assigned
                                                </Typography>
                                            )}
                                        </Box>
                                    </TableCell>
                                    <TableCell align="center">
                                        {student.enrolled_deep_topics?.length}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            onClick={() => handleViewStudent(student)}
                                            variant="outlined"
                                            color="primary"
                                            sx={
                                                {
                                                    textTransform: 'none'
                                                }
                                            }
                                        >
                                            View
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {!isLoading && (!studentsData?.data || studentsData.data.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            No students found
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Batch Menu */}
                <Menu
                    anchorEl={batchMenuAnchor}
                    open={Boolean(batchMenuAnchor)}
                    onClose={handleBatchMenuClose}
                    PaperProps={{
                        sx: {
                            maxHeight: 300,
                            minWidth: 200,
                        }
                    }}
                >
                    {selectedStudentBatches.map((enrollment) => (
                        <MenuItem key={enrollment.batch_id} sx={{ cursor: 'default' }}>
                            <Box>
                                <Typography variant="body2" fontWeight="medium">
                                    {enrollment.batch_name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {enrollment.academic_year}
                                </Typography>
                            </Box>
                        </MenuItem>
                    ))}
                </Menu>

                {/* Pagination */}
                {pagination && (
                    <TablePagination
                        rowsPerPageOptions={[10, 20, 50]}
                        component="div"
                        count={pagination.total_count || 0}
                        rowsPerPage={pagination.limit || 20}
                        page={(pagination.page || 1) - 1} // Convert to 0-based indexing for MUI
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                )}
            </Box>
        </Box>
    );
};

export default CloudStudentsTable;