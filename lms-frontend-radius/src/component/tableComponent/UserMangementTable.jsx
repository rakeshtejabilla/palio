import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { TableVirtuoso } from "react-virtuoso";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIconSvg from "../../assets/Icons/EditIconSvg";
import HowToRegOutlinedIcon from "@mui/icons-material/HowToRegOutlined";
import ClassOutlinedIcon from "@mui/icons-material/ClassOutlined";
import PersonOffOutlinedIcon from "@mui/icons-material/PersonOffOutlined";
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
  Divider,
  Snackbar,
  InputAdornment,
  FormHelperText,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  Checkbox,
} from "@mui/material";
import { useState } from "react";
import {
  removeUser,
  getAllUsers,
  updateUser,
  updateUserPasswordApi,
  softDeleteUserApi,
  softDeleteUsersApi,
  updateUserActiveApi,
  updateUserInactiveApi,
  updateUserAssignCourseApi,
} from "../../service/services/userManagmentApi";
import { useTheme } from "@mui/material/styles";
import PopupState, { bindTrigger, bindPopover } from "material-ui-popup-state";
import IconButton from "@mui/material/IconButton";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import { Popover } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import {} from // assignClassToUserApi,
// getAllClassesApi,
"../../service/services/palioManagementApi";
import {
  assignSubjectToTeacherApi,
  assignSubjectToUserApi,
  getAllClassesApi,
} from "../../service/services/localClassesPalioManagementApi";
import { roleLocalUsersApi } from "../../service/services/localUserApi";
// import { updateUserPasswordApi } from "../../service/services/userManagmentApi";
import { assignClassToUserApi } from "../../service/services/localClassesPalioManagementApi";
import {
  getAllSubjectsApi,
} from "../../service/services/localSubjectsPalioManagementApi";
import { getCurrentUser } from "../../utils/getCurrentUser";
import AssignSubjectDialog from "../dashBoard/assignDialogs/AssignSubjectDialog";
import BulkDeleteDialog from "../../Pages/cloudPages/BulkDeleteDialog";

/** Only the batch the student is in now; promoted (completed) places are history */
const currentBatches = (row) =>
  (row?.batchEnrollments || []).filter((be) => !be.status || be.status === "active");

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { sm: "70%", md: "50%", lg: "40%", xl: "30%" },
  bgcolor: "background.paper",
  // border: '2px solid #000',
  boxShadow: 10,
  borderRadius: "12px",
  p: 4,
};

const columns = [
  {
    width: 34,
    label: "Login ID",
    dataKey: "login_id",
  },
  {
    width: 42,
    label: "Name",
    dataKey: "first_name",
  },
  {
    width: 26,
    label: "Role",
    dataKey: "role",
  },
  {
    width: 50,
    label: "Batch",
    dataKey: "batchEnrollments",
  },
  {
    width: 58,
    label: "Email",
    dataKey: "email",
  },
  {
    width: 44,
    label: "Contact Number",
    dataKey: "phone_number",
  },
  {
    width: 32,
    label: "Status",
    dataKey: "is_active",
  },
  {
    width: 26,
    label: "Actions",
    dataKey: "",
  },
];

const VirtuosoTableComponents = {
  Scroller: React.forwardRef((props, ref) => (
    <TableContainer component={Paper} {...props} ref={ref} />
  )),
  Table: (props) => (
    <Table
      {...props}
      sx={{
        borderCollapse: "separate",
        tableLayout: "fixed",
        // Long text wraps inside its column, so the table always fits the page
        "& .MuiTableCell-root": {
          px: "8px",
          whiteSpace: "normal",
          overflowWrap: "break-word",
        },
        "& .MuiTableCell-root:first-of-type": { pl: "16px" },
      }}
    />
  ),
  TableHead: React.forwardRef((props, ref) => (
    <TableHead {...props} ref={ref} />
  )),
  TableRow,
  TableBody: React.forwardRef((props, ref) => (
    <TableBody {...props} ref={ref} />
  )),
};

export default function UserMangementTable({
  userData,
  setUserData,
  fetchDataByRole,
  selectedRole,
  viewOnly = false,
}) {
  const currentUser = getCurrentUser();

  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [openAssignSubject, setopenAssignSubject] = useState(false);
  const [selectedUserForAssignment, setSelectedUserForAssignment] = useState(null);
  const [firstName, setFirstName] = useState();
  const [lastName, setLastName] = useState();
  const [email, setEmail] = useState();
  const [phoneNumber, setPhoneNumber] = useState();
  const [role, setRole] = useState("");
  const [userId, setUserId] = useState(null);
  const [errors, setErrors] = useState({});

  const [openReset, setOpenReset] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "warning",
  });

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenDeleteDialog = (row, popupState) => {
    if (popupState) popupState.close();
    setUserToDelete(row);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    if (!isDeleting) {
      setOpenDeleteDialog(false);
      setUserToDelete(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    const targetId = userToDelete.id || userToDelete.user_id;
    const roleName = userToDelete.role?.name?.toLowerCase() === "teacher" ? "Teacher" : "Student";
    try {
      setIsDeleting(true);
      await softDeleteUserApi(targetId);
      setToast({
        open: true,
        message: `${roleName} deleted successfully!`,
        severity: "success",
      });
      handleCloseDeleteDialog();
      const targetRole = (role || selectedRole || "student").toLowerCase();
      if (fetchDataByRole) {
        fetchDataByRole(targetRole);
      } else if (fetchUsersByRole) {
        fetchUsersByRole(targetRole);
      }
    } catch (err) {
      setToast({
        open: true,
        message: err.message || "Failed to delete user",
        severity: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Select several users and delete them together. Only users shown with the
  // current tab, search and filters count as selected.
  const [checkedIds, setCheckedIds] = useState([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const rowId = (row) => row.id || row.user_id;
  const checkedSet = new Set(checkedIds);
  const checkedUsers = (userData || []).filter((row) => checkedSet.has(rowId(row)));

  const toggleChecked = (id) =>
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const handleDeleteChecked = async () => {
    try {
      const count = await softDeleteUsersApi(checkedUsers.map(rowId));
      setCheckedIds([]);
      setToast({ open: true, message: `${count} user(s) deleted`, severity: "success" });
      (fetchDataByRole || fetchUsersByRole)((selectedRole || "student").toLowerCase());
    } catch (err) {
      setToast({ open: true, message: err.message || "Failed to delete users", severity: "error" });
    } finally {
      setBulkDeleteOpen(false);
    }
  };

  const fetchUsersByRole = (role) => {
    setLoading(true);
    roleLocalUsersApi(role).then((res) => {
      if (res.data) {
        const allUsers = res.data.localUsers || res.data.findAllUsers || [];
        setUserData(allUsers);
      }
      setLoading(false);
    });
  };

  const handleActiveBtn = async (row, popupState) => {
    popupState.close();
    const targetUserId = row.id || row.user_id;
    const targetRole = (row.role?.name || row.role?.role_name || selectedRole || "").toLowerCase();
    try {
      await updateUserActiveApi(targetUserId);
    } catch (error) {
      console.error("Error activating user:", error);
    }
    if (fetchDataByRole) {
      fetchDataByRole(targetRole);
    } else {
      fetchUsersByRole(targetRole);
    }
  };

  const handleInactiveBtn = async (row, popupState) => {
    popupState.close();
    const targetUserId = row.id || row.user_id;
    const targetRole = (row.role?.name || row.role?.role_name || selectedRole || "").toLowerCase();
    try {
      await updateUserInactiveApi(targetUserId);
    } catch (error) {
      console.error("Error deactivating user:", error);
    }
    if (fetchDataByRole) {
      fetchDataByRole(targetRole);
    } else {
      fetchUsersByRole(targetRole);
    }
  };

  const handleOpen = async (row, popupState) => {
    console.log(row);
    setUserId(row.id || row.user_id);
    setEmail(row.email || row.email_id || "");
    setFirstName(row.first_name || "");
    setLastName(row.last_name || "");
    setPhoneNumber(row.phone_number || "");
    setRole((row.role?.name || row.role?.role_name || "").toUpperCase());
    setErrors({});

    setOpen(true);
    popupState.close();
  };

  const handleAssignSubject = async (row, popupState) => {
    setSelectedUserForAssignment(row);
    setopenAssignSubject(true);
    popupState.close();
  };

  function getStyles(name, personName, theme) {
    return {
      fontWeight: personName.includes(name)
        ? theme.typography.fontWeightMedium
        : theme.typography.fontWeightRegular,
    };
  }

  const handleEditUser = async () => {
    if (!userId) {
      setError("User ID is missing.");
      return;
    }

    setErrors({});

    const newErrors = {};

    if (!firstName.trim()) newErrors.firstName = "First name is required.";
    if (!lastName.trim()) newErrors.lastName = "Last name is required.";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    const phoneRegex = /^[6-9]\d{9}$/;
    if (phoneNumber && !phoneRegex.test(phoneNumber)) {
      newErrors.phoneNumber = "Please enter a valid 10-digit phone number.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      userId,
      firstName,
      lastName,
      email,
      phoneNumber,
      role,
      // courseIds: JSON.stringify(courseIds) || [],
    };

    try {
      const response = await updateUser(payload);

      const isDuplicateEmail = response?.errors?.some(
        (error) =>
          error.code === "23505" && error.message?.includes("duplicate")
      );

      if (isDuplicateEmail) {
        setErrors((prev) => ({
          ...prev,
          email: "Email already exists.",
        }));
        return;
      }

      if (fetchDataByRole) {
        fetchDataByRole(role.toLowerCase());
      } else {
        fetchUsersByRole(role.toLowerCase());
      }
      setErrors({});
      handleClose();
    } catch (err) {
      console.error("Error updating user:", err);
    }
  };

  const handelDelete = async (row, popupState) => {
    popupState.close();
    const targetUserId = row.id || row.user_id;
    const targetRole = (row.role?.name || row.role?.role_name || selectedRole || "").toLowerCase();
    let response;
    try {
      if (
        targetRole === "teacher" ||
        targetRole === "student"
      ) {
        response = await softDeleteUserApi(targetUserId);
      } else {
        response = await removeUser(targetUserId);
      }
    } catch (error) {
      throw error;
    } finally {
      if (fetchDataByRole) {
        fetchDataByRole(targetRole);
      } else {
        fetchUsersByRole(targetRole);
      }
      return response;
    }
  };

  const handleClose = () => {
    setOpen(false);
    setErrors({});
  };
  const hanldeCloseAssignSubject = () => {
    setopenAssignSubject(false);
    setSelectedUserForAssignment(null);
  };

  const handleAssignmentComplete = () => {
    // Refresh user data after assignment
    const targetRole = (selectedUserForAssignment?.role?.name || selectedUserForAssignment?.role?.role_name || selectedRole || "").toLowerCase();
    if (fetchDataByRole) {
      fetchDataByRole(targetRole);
    } else {
      fetchUsersByRole(targetRole);
    }
  };

  const handleChange = (event) => {
    setRole(event.target.value);
  };

  const handleOpenReset = (row, popupState) => {
    setUserId(row.id || row.user_id);
    setNewPassword("");
    setConfirmPassword("");
    setOpenReset(true);
    popupState.close();
  };

  const handleCloseReset = () => setOpenReset(false);

  const passwordValidationRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,}$/;

  const handleResetPassword = () => {
    let payload;
    if (!newPassword || newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    payload = {
      userId,
      confirmPassword,
    };

    updateUserPasswordApi(payload)
      .then(() => {
        handleCloseReset();
        setUserId(null);
        setToast({
          open: true,
          message: "Password updated successfully!",
          severity: "success",
        });
        const targetRole = (role || selectedRole || "student").toLowerCase();
        if (fetchDataByRole) {
          fetchDataByRole(targetRole);
        } else if (fetchUsersByRole) {
          fetchUsersByRole(targetRole);
        }
      })
      .catch((err) => {
        setError(err.message || "Failed to update password");
        setToast({
          open: true,
          message: err.message || "Failed to update password",
          severity: "error",
        });
      });
  };

  function fixedHeaderContent() {
    // Filter out Batch Enrollments column for teachers
    const filteredColumns = selectedRole === "Teacher" 
      ? columns.filter(column => column.dataKey !== "batchEnrollments")
      : columns;

    return (
      <TableRow>
        {!viewOnly && (
          <TableCell variant="head" style={{ width: 14 }} sx={{ backgroundColor: "#ECECEC" }}>
            <Checkbox
              size="small"
              sx={{ p: 0 }}
              checked={checkedUsers.length > 0 && checkedUsers.length === userData.length}
              indeterminate={checkedUsers.length > 0 && checkedUsers.length < userData.length}
              disabled={!userData?.length}
              onChange={(e) => setCheckedIds(e.target.checked ? userData.map(rowId) : [])}
              inputProps={{ "aria-label": "Select all users" }}
            />
          </TableCell>
        )}
        {filteredColumns.map((column) => (
          <TableCell
            key={column.dataKey}
            variant="head"
            align={["Status", "Actions"].includes(column.label) ? "center" : "left"}
            style={{ width: column.width }}
            sx={{
              backgroundColor: "#ECECEC",
              color: "#00000",
              fontWeight: "600",
            }}
          >
            {column.label === "Batch" ? (
              <Box>
                <Typography variant="inherit" fontWeight="600">
                  {column.label}
                </Typography>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: "#666", 
                    fontSize: "11px", 
                    fontStyle: "italic",
                    display: "block",
                    lineHeight: 1.2
                  }}
                >
                  [Batch Name - (Academic Year)]
                </Typography>
              </Box>
            ) : (
              column.label
            )}
          </TableCell>
        ))}
      </TableRow>
    );
  }
  function rowContent(_index, row) {
    // Filter out Batch Enrollments column for teachers
    const filteredColumns = selectedRole === "Teacher" 
      ? columns.filter(column => column.dataKey !== "batchEnrollments")
      : columns;

    return (
      <React.Fragment>
        {!viewOnly && (
          <TableCell>
            <Checkbox
              size="small"
              sx={{ p: 0 }}
              checked={checkedSet.has(rowId(row))}
              onChange={() => toggleChecked(rowId(row))}
              inputProps={{ "aria-label": `Select ${row.first_name} ${row.last_name}` }}
            />
          </TableCell>
        )}
        {filteredColumns.map((column) =>
          column.dataKey === "" ? (
            <TableCell
              className="wrapTextInBox"
              key={column.dataKey}
              align={"center"}
            >
              <div
                style={{
                  display: "flex",
                  gap: "20px",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <PopupState variant="popover" popupId="rightCenterPopup">
                  {(popupState) => (
                    <>
                      <IconButton
                        // variant="contained"
                        //
                        {...bindTrigger(popupState)}
                      >
                        <MoreVertIcon color="primary" />
                      </IconButton>
                      <Popover
                        {...bindPopover(popupState)}
                        anchorOrigin={{
                          vertical: "bottom",
                          horizontal: "left",
                        }}
                        transformOrigin={{
                          vertical: "bottom",
                          horizontal: "right",
                        }}
                        sx={{
                          // width: 170,
                          padding: "10px",
                          boxShadow: 2,
                        }}
                      >
                        <div>
                          <Box
                            display="flex"
                            flexDirection="column"
                            alignItems="flex-start"
                            padding="4px"
                          >
                            <Button
                              disabled={viewOnly}
                              onClick={() => handleOpen(row, popupState)}
                              sx={{
                                width: "130px",
                                display: "flex",
                                justifyContent: "flex-start",
                                borderRadius: "0px",
                              }}
                            >
                              <Box
                                display="flex"
                                justifyContent="flex-start"
                                alignItems="center"
                                // width="140px"
                              >
                                <EditIconSvg
                                  titleAccess="Edit"
                                  sx={{
                                    "& path": {
                                      fill: "#4a90e2 !important",
                                    },
                                    marginRight: "8px",
                                    fontSize: "18px",
                                  }}
                                />
                                <Typography
                                  textTransform="none"
                                  fontWeight="500"
                                >
                                  Edit
                                </Typography>
                              </Box>
                            </Button>
                            <Divider></Divider>
                            <Button
                              disabled={viewOnly}
                              onClick={
                                () => handleAssignSubject(row, popupState)
                                // console.log(row)
                              }
                              sx={{
                                width: "130px",
                                display: "flex",
                                justifyContent: "flex-start",
                                borderRadius: "0px",
                              }}
                            >
                              <Box
                                display="flex"
                                justifyContent="flex-start"
                                alignItems="center"
                              >
                                <ClassOutlinedIcon
                                  color="primary"
                                  titleAccess="Delete"
                                  sx={{
                                    // "& path": {
                                    //   fill: "#FF721F !important",
                                    // },
                                    marginRight: "6px",
                                    fontSize: "20px",
                                  }}
                                />
                                <Typography
                                  textTransform="none"
                                  fontWeight="500"
                                >
                                  Assign
                                </Typography>
                              </Box>
                            </Button>
                            <Divider></Divider>
                            {/* <Button
                              disabled={viewOnly}
                              onClick={() =>
                                handleAssignSubject(row, popupState)
                              }
                              sx={{ cursor: "pointer" }}
                            >
                              <Box
                                display="flex"
                                justifyContent="flex-start"
                                alignItems="center"
                              >
                                <ClassOutlinedIcon
                                  color="primary"
                                  titleAccess="Delete"
                                  sx={{
                                    // "& path": {
                                    //   fill: "#FF721F !important",
                                    // },
                                    marginRight: "6px",
                                    fontSize: "20px",
                                  }}
                                />
                                <Typography textTransform="none">
                                  Assign Course
                                </Typography>
                              </Box>
                            </Button> */}
                            {row.is_active ? (
                              <Button
                                disabled={viewOnly}
                                onClick={() =>
                                  handleInactiveBtn(row, popupState)
                                }
                                sx={{
                                  width: "130px",
                                  borderRadius: "0px",
                                  display: "flex",
                                  justifyContent: "flex-start",
                                }}
                              >
                                <Box
                                  display="flex"
                                  justifyContent="flex-start"
                                  alignItems="center"
                                  // width="140px"
                                >
                                  <PersonOffOutlinedIcon
                                    titleAccess="Edit"
                                    sx={{
                                      "& path": {
                                        fill: "#4a90e2 !important",
                                      },
                                      marginRight: "2px",
                                      fontSize: "22px",
                                    }}
                                  />
                                  <Typography
                                    textTransform="none"
                                    fontWeight="500"
                                  >
                                    Inactive
                                  </Typography>
                                </Box>
                              </Button>
                            ) : (
                              <Button
                                disabled={viewOnly}
                                onClick={() =>
                                  handleActiveBtn(row, popupState)
                                }
                                sx={{
                                  width: "130px",
                                  borderRadius: "0px",
                                  display: "flex",
                                  justifyContent: "flex-start",
                                }}
                              >
                                <Box
                                  display="flex"
                                  justifyContent="flex-start"
                                  alignItems="center"
                                  // width="140px"
                                >
                                  <HowToRegOutlinedIcon
                                    titleAccess="Edit"
                                    sx={{
                                      "& path": {
                                        fill: "#4a90e2 !important",
                                      },
                                      marginRight: "2px",
                                      fontSize: "22px",
                                    }}
                                  />
                                  <Typography
                                    textTransform="none"
                                    fontWeight="500"
                                  >
                                    Active
                                  </Typography>
                                </Box>
                              </Button>
                            )}
                            <Divider></Divider>
                            <Button
                              disabled={viewOnly}
                              onClick={() => handleOpenReset(row, popupState)}
                              sx={{
                                cursor: "pointer",
                                width: "130px",
                                display: "flex",
                                justifyContent: "flex-start",
                                borderRadius: "0px",
                              }}
                            >
                              <Box
                                display="flex"
                                justifyContent="flex-start"
                                alignItems="center"
                              >
                                <LockResetOutlinedIcon
                                  color="primary"
                                  titleAccess="Delete"
                                  sx={{
                                    "& path": {
                                      fill: "#4a90e2 !important",
                                    },
                                    marginRight: "6px",
                                    fontSize: "20px",
                                  }}
                                />
                                <Typography
                                  textTransform="none"
                                  fontWeight="500"
                                >
                                  Password
                                </Typography>
                              </Box>
                            </Button>
                            <Divider></Divider>
                            <Button
                              disabled={viewOnly}
                              onClick={() => handleOpenDeleteDialog(row, popupState)}
                              sx={{
                                cursor: "pointer",
                                width: "130px",
                                display: "flex",
                                justifyContent: "flex-start",
                                borderRadius: "0px",
                              }}
                            >
                              <Box
                                display="flex"
                                justifyContent="flex-start"
                                alignItems="center"
                              >
                                <DeleteOutlineIcon
                                  sx={{
                                    color: "#d32f2f !important",
                                    marginRight: "6px",
                                    fontSize: "20px",
                                  }}
                                />
                                <Typography
                                  textTransform="none"
                                  fontWeight="500"
                                  sx={{ color: "#d32f2f" }}
                                >
                                  Delete
                                </Typography>
                              </Box>
                            </Button>
                          </Box>
                        </div>
                      </Popover>
                    </>
                  )}
                </PopupState>
              </div>
            </TableCell>
          ) : column.dataKey === "role" ? (
            <TableCell
              className="wrapTextInBox"
              key={column.dataKey}
              align={"left"}
              style={{ fontWeight: "500" }}
            >
              {row[column.dataKey].name}
            </TableCell>
          ) : column.dataKey === "is_active" ? (
            <TableCell
              key={column.dataKey}
              // title={row[column.dataKey] ? "is Active" : "is inactive"}
              align={"center"}
            >
              {row[column.dataKey] ? (
                <Typography
                  fontSize="13px"
                  fontWeight="500"
                  sx={{
                    // backgroundColor: "#07D981",
                    backgroundColor: "#4a90e2",
                    borderRadius: "4px",
                    paddingY: "3px",
                    width: "100%",
                    maxWidth: "100px",
                    marginX: "auto",
                  }}
                  color="#fff"
                >
                  Active
                </Typography>
              ) : (
                <Typography
                  fontSize="13px"
                  fontWeight="600"
                  sx={{
                    backgroundColor: "#aaa",
                    borderRadius: "4px",
                    paddingY: "3px",
                    width: "100%",
                    maxWidth: "100px",
                    marginX: "auto",
                  }}
                  color="#fff"
                >
                  In Active
                </Typography>
              )}
            </TableCell>
          ) : column.dataKey === "batchEnrollments" ? (
            <TableCell
              className="wrapTextInBox"
              key={column.dataKey}
              align={"left"}
              style={{ fontWeight: "500" }}
            >
              <Box sx={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                {currentBatches(row).length > 0 ? (
                  currentBatches(row).map((enrollment, index) => (
                    <Typography
                      key={index}
                      fontSize="13px"
                      fontWeight="500"
                      color="#333"
                      sx={{ lineHeight: 1.4 }}
                    >
                      {enrollment.batch?.name?.includes(`(${enrollment.academic_year})`)
                        ? enrollment.batch?.name
                        : `${enrollment.batch?.name || ""} - (${enrollment.academic_year})`}
                    </Typography>
                  ))
                ) : (
                  <Typography fontSize="12px" color="gray">
                    No enrollments
                  </Typography>
                )}
              </Box>
            </TableCell>
          ) : (
            <TableCell
              className="wrapTextInBox"
              key={column.dataKey}
              // title={row[column.dataKey]}
              align={column.numeric || false ? "right" : "left"}
              sx={{ fontWeight: "500", fontSize: "14px" }}
            >
              {column.label === "Name" ? (
                <Typography fontSize="16px" fontWeight="600">
                  {row[column.dataKey]} {row.last_name}
                </Typography>
              ) : (
                <Typography
                  fontSize="14px"
                  fontWeight="500"
                  sx={
                    column.dataKey === "email"
                      ? { whiteSpace: "normal", overflowWrap: "anywhere" }
                      : undefined
                  }
                >
                  {column.dataKey !== "phone_number"
                    ? row[column.dataKey] || "—"
                    : row.phone_number
                      ? `+91 ${row.phone_number}`
                      : "—"}
                </Typography>
              )}
            </TableCell>
          )
        )}
      </React.Fragment>
    );
  }

  return (
    <>
      <Paper style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column" }}>
        {!viewOnly && checkedUsers.length > 0 && (
          <Box display="flex" alignItems="center" gap={1.5} px={2} py={1} bgcolor="#eff6ff">
            <Typography fontSize="14px" fontWeight="600">
              {checkedUsers.length} selected
            </Typography>
            <Button
              size="small"
              variant="contained"
              color="error"
              startIcon={<DeleteOutlineIcon />}
              onClick={() => setBulkDeleteOpen(true)}
              sx={{ textTransform: "none" }}
            >
              Delete selected
            </Button>
            <Button size="small" onClick={() => setCheckedIds([])} sx={{ textTransform: "none" }}>
              Clear
            </Button>
          </Box>
        )}
        {/* {loading ? (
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
        )} */}
        <TableVirtuoso
          style={{ minHeight: 0 }}
          data={userData}
          components={VirtuosoTableComponents}
          fixedHeaderContent={fixedHeaderContent}
          itemContent={rowContent}
        />
      </Paper>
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
            Edit Details
          </Typography>
          <Stack direction={"column"} gap={3}>
            <Stack direction={"row"} gap={2}>
              <TextField
                fullWidth
                label="First Name"
                value={firstName}
                error={!!errors.firstName}
                helperText={errors.firstName}
                variant="outlined"
                onChange={(e) => setFirstName(e.target.value)}
              />
              <TextField
                fullWidth
                label="Last Name"
                value={lastName}
                error={!!errors.lastName}
                helperText={errors.lastName}
                variant="outlined"
                onChange={(e) => setLastName(e.target.value)}
              />
            </Stack>
            <Stack width={"100%"}>
              <TextField
                required
                error={!!errors.email}
                helperText={errors.email}
                label="Email"
                value={email}
                variant="outlined"
                onChange={(e) => setEmail(e.target.value)}
              />
            </Stack>
            <Stack direction={"row"} gap={2}>
              <TextField
                label="Phone Number"
                value={phoneNumber}
                error={!!errors.phoneNumber}
                helperText={errors.phoneNumber}
                variant="outlined"
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              <FormControl sx={{ width: "50%" }} size="medium">
                <InputLabel id="demo-simple-select-label">Role</InputLabel>
                <Select
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  value={role}
                  label="Role"
                  onChange={handleChange}
                >
                  <MenuItem value={"SUPER_ADMIN"}>Super Admin</MenuItem>
                  <MenuItem value={"ADMIN"}>Admin</MenuItem>
                  <MenuItem value={"TEACHER"}>Teacher</MenuItem>
                  <MenuItem value={"STUDENT"}>Student</MenuItem>
                </Select>
              </FormControl>
            </Stack>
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
                onClick={handleEditUser}
              >
                Edit
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Modal>
      
      <AssignSubjectDialog
        open={openAssignSubject}
        onClose={hanldeCloseAssignSubject}
        user={selectedUserForAssignment}
        onAssignmentComplete={handleAssignmentComplete}
      />
      
      <Modal open={openReset} onClose={handleCloseReset}>
        <Box sx={style}>
          <Typography variant="h6" component="h2">
            Reset Password
          </Typography>
          <Stack direction="column" gap={3} mt={3}>
            <TextField
              label="New Password"
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        edge="end"
                        aria-label="toggle password visibility"
                      >
                        {showNewPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              label="Confirm Password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        edge="end"
                        aria-label="toggle password visibility"
                      >
                        {showConfirmPassword ? (
                          <VisibilityOff />
                        ) : (
                          <Visibility />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            {error && (
              <FormHelperText error sx={{ fontSize: "14px", mt: -2 }}>
                {error}
              </FormHelperText>
            )}
            <Button variant="contained" onClick={handleResetPassword}>
              Update Password
            </Button>
          </Stack>
        </Box>
      </Modal>

      <BulkDeleteDialog
        open={bulkDeleteOpen}
        what={`${checkedUsers.length} user${checkedUsers.length === 1 ? "" : "s"}`}
        warning="Their accounts, class and batch places, answers and analytics will be permanently deleted. This cannot be undone."
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={handleDeleteChecked}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={handleCloseDeleteDialog}
        aria-labelledby="delete-dialog-title"
      >
        <DialogTitle
          id="delete-dialog-title"
          sx={{
            fontWeight: 600,
            color: "#d32f2f",
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <DeleteOutlineIcon /> Delete{" "}
          {userToDelete?.role?.name?.toLowerCase() === "teacher"
            ? "Teacher"
            : "Student"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: "#333", fontSize: "15px" }}>
            Are you sure you want to delete{" "}
            <strong>
              {userToDelete?.first_name} {userToDelete?.last_name}
            </strong>{" "}
            ({userToDelete?.email})?
            <br />
            This will permanently remove the{" "}
            {userToDelete?.role?.name?.toLowerCase() === "teacher"
              ? "teacher"
              : "student"}{" "}
            and their associated enrollments.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ padding: "16px 24px" }}>
          <Button
            onClick={handleCloseDeleteDialog}
            disabled={isDeleting}
            sx={{ textTransform: "none", color: "#666" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            sx={{ textTransform: "none", minWidth: 90 }}
            startIcon={
              isDeleting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <DeleteOutlineIcon />
              )
            }
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}
