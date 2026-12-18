import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Container,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  CircularProgress,
  MenuItem,
  IconButton,
  Menu,
} from "@mui/material";
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  PersonAdd as PersonAddIcon,
  Edit as EditIcon,
  DeleteOutline as DeleteIcon,
  Upgrade as UpgradeIcon,
} from "@mui/icons-material";
import {
  createBatch,
  getAllBatchesApi,
} from "../../service/services/palioManagementApi";
import EnrollmentDialog from "./EnrollmentDialog";
import EditBatchDialog from "./EditBatchDialog";
import DeleteBatchDialog from "./DeleteBatchDialog";
import PromoteBatchDialog from "./PromoteBatchDialog";
import ViewOnlyInfo from "../../component/cloudComponents/ViewOnlyInfo";
import { useSchoolStatus } from "../../hooks/useSchoolStatus";

const BatchesViewPage = () => {
  const { viewOnly, showViewOnlyInfo } = useSchoolStatus();
  // State for batches data
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openBatchDialog, setOpenBatchDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // State for batch menu
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [batchToEdit, setBatchToEdit] = useState(null);
  const [batchToDelete, setBatchToDelete] = useState(null);
  const [promoteOpen, setPromoteOpen] = useState(false);
  
  // State for enrollment dialog
  const [enrollmentDialog, setEnrollmentDialog] = useState({
    open: false,
    batchId: "",
    batchName: "",
  });

  const [newBatch, setNewBatch] = useState({
    name: "",
    Year: "",
    class: "",
  });

  useEffect(() => {
   fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const response = await getAllBatchesApi();
      const apiBatches = response?.data?.getBatches || [];
      setBatches(apiBatches);
      setLoading(false);
    } catch {
      setError("Failed to fetch batches");
      setLoading(false);
    }
  };

  const handleOpenBatchDialog = () => {
    setOpenBatchDialog(true);
  };

  const handleCloseBatchDialog = () => {
    setOpenBatchDialog(false);
    setNewBatch({
      name: "",
      Year: "",
      class: "",
    });
  };

  const handleBatchInputChange = (e) => {
    const { name, value } = e.target;
    setNewBatch((prev) => ({ ...prev, [name]: value }));
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      if (!newBatch.name) {
        throw new Error("Please fill all required fields");
      }

      const batchNameExists = batches.some(
        (batch) => batch.name.toLowerCase() === newBatch.name.toLowerCase()
      );

      if (batchNameExists) {
        throw new Error(
          "Batch name already exists. Please choose a different name."
        );
      }

      const created = await createBatch(newBatch.name);
      if (created?.errors?.length) throw new Error(created.errors[0].message);

      const batchesResponse = await getAllBatchesApi();
      const apiBatches = batchesResponse?.data?.getBatches || [];
      setBatches(apiBatches);
      showSnackbar("Batch created successfully!", "success");
      handleCloseBatchDialog();
    } catch (err) {
      showSnackbar(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // Menu handlers
  const handleMenuClick = (event, batch) => {
    setAnchorEl(event.currentTarget);
    setSelectedBatch(batch);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedBatch(null);
  };

  const handleBatchChanged = (message) => {
    setBatchToEdit(null);
    setBatchToDelete(null);
    setPromoteOpen(false);
    showSnackbar(message, "success");
    fetchBatches();
  };

  // Enrollment dialog handlers
  const handleEnrollStudents = () => {
    setEnrollmentDialog({
      open: true,
      batchId: selectedBatch.id,
      batchName: selectedBatch.name,
    });
    handleMenuClose();
  };

  const handleCloseEnrollmentDialog = () => {
    setEnrollmentDialog({
      open: false,
      batchId: "",
      batchName: "",
    });
  };

  // const getStatusColor = (status) => {
  //   switch (status.toLowerCase()) {
  //     case "active":
  //       return "success.main";
  //     case "completed":
  //       return "secondary.main";
  //     case "upcoming":
  //       return "info.main";
  //     default:
  //       return "text.primary";
  //   }
  // };

  return (
    <Container maxWidth="false" sx={{ py: 4 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
        }}
      >
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Batch Management
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<UpgradeIcon />}
            onClick={() => setPromoteOpen(true)}
            disabled={viewOnly || !batches.length}
            sx={{ borderRadius: 2 }}
          >
            Promote Batch
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenBatchDialog}
            disabled={viewOnly}
            sx={{ borderRadius: 2 }}
          >
            New Batch
          </Button>
        </Box>
      </Box>
      {showViewOnlyInfo && <ViewOnlyInfo />}

      {loading && !batches.length ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
            },
            gap: 3,
          }}
        >
          {batches.map((batch) => (
            <Box
              key={batch.id}
              component="div"
              sx={{
                borderRadius: 2,
                boxShadow: 3,
                p: 2,
                backgroundColor: "#fff",
                transition: "transform 0.3s, box-shadow 0.3s",
                position: "relative",
                "&:hover": {
                  transform: "translateY(-6px) scale(1.02)",
                  boxShadow: 6,
                },
              }}
            >
              {/* Three dot menu */}
              <IconButton
                sx={{
                  position: "absolute",
                  top: 8,
                  right: 8,
                }}
                onClick={(e) => handleMenuClick(e, batch)}
              >
                <MoreVertIcon />
              </IconButton>

              <Box sx={{ display: "flex", alignItems: "center", mb: 0, pr: 4 }}>
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    {batch.name}
                  </Typography>
                  <Typography style={{ fontSize: "16px" }}>
                    Batch ID: {batch.id}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      <Dialog
        open={openBatchDialog}
        onClose={(event, reason) => {
        if (reason === "backdropClick" || reason === "escapeKeyDown") {
          return;
        }
        handleCloseBatchDialog();
      }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Create New Batch</DialogTitle>
        <form onSubmit={handleBatchSubmit} style={{ padding: "10px 20px 10px 20px"}}>
          <DialogContent sx={{p:0}}>

            <Box>
              <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, pb:0, mb:0 }}>
                  Batch Name  *
              </Typography>
              <TextField
                margin="normal"
                required
                fullWidth
                label="Batch Name"
                name="name"
                value={newBatch.name}
                onChange={handleBatchInputChange}
                sx={{ mb: 2, mt: 1, pt:0 }}
              />
            </Box>
            

            {/* <TextField
              select
              margin="normal"
              required
              fullWidth
              label="Year"
              name="Year"
              value={newBatch.Year || ""}
              onChange={handleBatchInputChange}
              sx={{ mb: 2 }}
              InputLabelProps={{ shrink: true }}
              SelectProps={{
                MenuProps: {
                  PaperProps: {
                    style: {
                      maxHeight: 200,
                      width: 250,
                      padding: "0px",
                    },
                  },
                },
              }}
            >
              {" "}
              {years.map((year) => (
                <MenuItem key={year} value={year} style={{}}>
                  {year}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              margin="normal"
              required
              fullWidth
              label="Class"
              name="class"
              value={newBatch.class || ""}
              onChange={handleBatchInputChange}
              sx={{ mb: 2 }}
              InputLabelProps={{ shrink: true }}
            >
              {classesLoading ? (
                <MenuItem disabled>Loading classes...</MenuItem>
              ) : classes.length === 0 ? (
                <MenuItem disabled>No classes available</MenuItem>
              ) : (
                classes.map((classObj) => (
                  <MenuItem key={classObj.class_id} value={classObj.class_id}>
                    {classObj.name}
                  </MenuItem>
                ))
              )}
            </TextField> */}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseBatchDialog}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? <CircularProgress size={24} /> : "Create Batch"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Menu for batch actions */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleEnrollStudents} disabled={viewOnly}>
          <PersonAddIcon sx={{ mr: 1 }} />
          Enroll Students to Batch
        </MenuItem>
        <MenuItem
          onClick={() => {
            setBatchToEdit(selectedBatch);
            handleMenuClose();
          }}
          disabled={viewOnly}
        >
          <EditIcon sx={{ mr: 1 }} />
          Edit Batch
        </MenuItem>
        <MenuItem
          onClick={() => {
            setBatchToDelete(selectedBatch);
            handleMenuClose();
          }}
          disabled={viewOnly}
          sx={{ color: "error.main" }}
        >
          <DeleteIcon sx={{ mr: 1 }} />
          Delete Batch
        </MenuItem>
      </Menu>

      <EditBatchDialog
        batch={batchToEdit}
        onClose={() => setBatchToEdit(null)}
        onSaved={handleBatchChanged}
      />
      <PromoteBatchDialog
        open={promoteOpen}
        batches={batches}
        onClose={() => setPromoteOpen(false)}
        onPromoted={handleBatchChanged}
      />
      <DeleteBatchDialog
        batch={batchToDelete}
        onClose={() => setBatchToDelete(null)}
        onDeleted={handleBatchChanged}
      />

      {/* Enrollment Dialog */}
      <EnrollmentDialog
        open={enrollmentDialog.open}
        onClose={handleCloseEnrollmentDialog}
        batchName={enrollmentDialog.batchName}
        batchId={enrollmentDialog.batchId}
        onShowMessage={showSnackbar}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default BatchesViewPage;
