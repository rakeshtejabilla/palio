import React, { useState, useEffect } from "react";
import { byLoginId } from "../../utils/byLoginId";
import {
  Box,
  Typography,
  Button,
  Tabs,
  Tab,
  TextField,
  FormControl,
  Select,
  MenuItem,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Switch,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  InputLabel,
  Snackbar,
  Alert,
  Tooltip,
  Checkbox,
} from "@mui/material";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PersonIcon from "@mui/icons-material/Person";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
import SchoolIcon from "@mui/icons-material/School";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import InputAdornment from "@mui/material/InputAdornment";

import BulkDeleteDialog from "./BulkDeleteDialog";
import { getAllSchoolsAPI } from "../../service/services/cloud/schoolService";
import {
  getAllUsersAPI,
  createCloudUserAPI,
  updateCloudUserStatusAPI,
  deleteCloudUserAPI,
  deleteCloudUsersAPI,
  updateCloudUserAPI,
} from "../../service/services/cloud/userService";

const EMPTY_NEW_USER = {
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  role_name: "student",
  school_id: "",
};

const EMPTY_EDIT_USER = {
  id: "",
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  role_name: "",
  school_id: "",
  is_active: true,
};

const UserManagementPage = () => {
  const [tabValue, setTabValue] = useState(0);
  const [users, setUsers] = useState([]);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [schoolFilter, setSchoolFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Add dialog
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [newUser, setNewUser] = useState({ ...EMPTY_NEW_USER });

  // Edit dialog
  const [editUserOpen, setEditUserOpen] = useState(false);
  const [editUser, setEditUser] = useState({ ...EMPTY_EDIT_USER });
  const [editSaving, setEditSaving] = useState(false);

  // Delete user dialog state
  const [deleteUserOpen, setDeleteUserOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Select several users and delete them together
  const [checkedUserIds, setCheckedUserIds] = useState([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  // Password visibility
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showEditPwd, setShowEditPwd] = useState(false);

  const [toast, setToast] = useState({ open: false, message: "", severity: "info" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersRes, schoolsRes] = await Promise.all([
        getAllUsersAPI(),
        getAllSchoolsAPI(),
      ]);
      setUsers(usersRes?.data?.cloudUsers || []);
      setSchools(schoolsRes?.data?.getSchools || []);
    } catch (err) {
      console.error("Error loading users:", err);
      setToast({ open: true, message: "Failed to load users", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      const newStatus = !currentStatus;
      await updateCloudUserStatusAPI(userId, newStatus);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: newStatus } : u))
      );
      setToast({
        open: true,
        message: `User status changed to ${newStatus ? "Active" : "Inactive"}`,
        severity: "success",
      });
    } catch (err) {
      setToast({ open: true, message: `Failed to update status: ${err}`, severity: "error" });
    }
  };

  const handleOpenDelete = (user) => {
    setDeletingUser(user);
    setDeleteUserOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    try {
      setIsDeleting(true);
      await deleteCloudUserAPI(deletingUser.id);
      setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
      setToast({
        open: true,
        message: `User "${deletingUser.first_name} ${deletingUser.last_name}" deleted successfully`,
        severity: "success",
      });
      setDeleteUserOpen(false);
      setDeletingUser(null);
    } catch (err) {
      setToast({ open: true, message: `Failed to delete user: ${err}`, severity: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCreateUser = async () => {
    try {
      if (!newUser.email || !newUser.password || !newUser.first_name) {
        setToast({ open: true, message: "Please fill all required fields", severity: "warning" });
        return;
      }
      await createCloudUserAPI(newUser);
      setToast({ open: true, message: "User created successfully!", severity: "success" });
      setAddUserOpen(false);
      setNewUser({ ...EMPTY_NEW_USER });
      setShowNewPwd(false);
      loadData();
    } catch (err) {
      setToast({ open: true, message: `Failed to create user: ${err}`, severity: "error" });
    }
  };

  // Open edit dialog — prefill with existing user data
  const openEditDialog = (user) => {
    setEditUser({
      id: user.id,
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      email: user.email || "",
      password: "",
      role_name: user.role?.name || "",
      school_id: user.school?.id || "",
      is_active: user.is_active !== false,
    });
    setEditUserOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editUser.first_name || !editUser.email) {
      setToast({ open: true, message: "First name and email are required", severity: "warning" });
      return;
    }
    try {
      setEditSaving(true);
      const payload = {
        id: editUser.id,
        first_name: editUser.first_name,
        last_name: editUser.last_name,
        email: editUser.email,
        role_name: editUser.role_name || undefined,
        school_id: editUser.school_id !== undefined ? editUser.school_id : undefined,
        is_active: editUser.is_active,
      };
      if (editUser.password) payload.password = editUser.password;

      const res = await updateCloudUserAPI(payload);
      const updated = res?.data?.updateCloudUser;
      if (updated) {
        setUsers((prev) =>
          prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u))
        );
      }
      setToast({ open: true, message: "User updated successfully!", severity: "success" });
      setEditUserOpen(false);
      setShowEditPwd(false);
    } catch (err) {
      setToast({ open: true, message: `Failed to update user: ${err}`, severity: "error" });
    } finally {
      setEditSaving(false);
    }
  };

  // Filter users based on tab, school, search
  const filteredUsers = users.filter((user) => {
    const roleName = user.role?.name?.toLowerCase() || "";
    if (tabValue === 1 && roleName !== "admin" && roleName !== "schooladmin") return false;
    if (tabValue === 2 && roleName !== "teacher") return false;
    if (tabValue === 3 && roleName !== "student") return false;
    if (schoolFilter !== "all" && user.school?.id !== schoolFilter) return false;
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const fullName = `${user.first_name || ""} ${user.last_name || ""}`.toLowerCase();
      const email = (user.email || "").toLowerCase();
      const loginId = (user.login_id || "").toLowerCase();
      if (!fullName.includes(q) && !email.includes(q) && !loginId.includes(q)) return false;
    }
    return true;
  }).sort(byLoginId);

  const isSuperAdmin = (user) =>
    (user.role?.name || "").toLowerCase() === "superadmin";

  // Only users visible with the current filters can be selected and deleted
  const selectableUsers = filteredUsers.filter((u) => !isSuperAdmin(u));
  const checkedUsers = selectableUsers.filter((u) => checkedUserIds.includes(u.id));

  const toggleUser = (id) =>
    setCheckedUserIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const handleDeleteCheckedUsers = async () => {
    const ids = checkedUsers.map((u) => u.id);
    try {
      const count = await deleteCloudUsersAPI(ids);
      setUsers((prev) => prev.filter((u) => !ids.includes(u.id)));
      setCheckedUserIds([]);
      setToast({ open: true, message: `${count} user(s) deleted`, severity: "success" });
    } catch (err) {
      setToast({ open: true, message: `Failed to delete users: ${err.message || err}`, severity: "error" });
    } finally {
      setBulkDeleteOpen(false);
    }
  };

  const getRoleBadge = (roleName) => {
    const r = (roleName || "").toLowerCase();
    if (r === "student") {
      return (
        <Chip
          icon={<PersonIcon sx={{ fontSize: "14px !important", color: "#15803d !important" }} />}
          label="Student"
          size="small"
          sx={{ backgroundColor: "#dcfce7", color: "#15803d", fontWeight: 600, fontSize: "12px", borderRadius: "16px" }}
        />
      );
    } else if (r === "teacher") {
      return (
        <Chip
          icon={<SupervisorAccountIcon sx={{ fontSize: "14px !important", color: "#be185d !important" }} />}
          label="Teacher"
          size="small"
          sx={{ backgroundColor: "#fce7f3", color: "#be185d", fontWeight: 600, fontSize: "12px", borderRadius: "16px" }}
        />
      );
    } else if (r === "admin" || r === "schooladmin") {
      return (
        <Chip
          icon={<SchoolIcon sx={{ fontSize: "14px !important", color: "#1d4ed8 !important" }} />}
          label="School Admin"
          size="small"
          sx={{ backgroundColor: "#dbeafe", color: "#1d4ed8", fontWeight: 600, fontSize: "12px", borderRadius: "16px" }}
        />
      );
    } else if (r === "superadmin") {
      return (
        <Chip
          label="superadmin"
          size="small"
          sx={{ backgroundColor: "#f1f5f9", color: "#475569", fontWeight: 600, fontSize: "12px", borderRadius: "16px" }}
        />
      );
    } else {
      return (
        <Chip
          label={roleName || "User"}
          size="small"
          sx={{ backgroundColor: "#f1f5f9", color: "#475569", fontWeight: 600, fontSize: "12px" }}
        />
      );
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    try {
      const d = new Date(dateString);
      return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
    } catch {
      return "—";
    }
  };

  return (
    <Box sx={{ p: 3, backgroundColor: "#f8fafc", minHeight: "100vh" }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
            User Management
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
            Manage School Administrators, Teachers, and Students across all schools
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<PersonAddAlt1Icon />}
          onClick={() => setAddUserOpen(true)}
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            backgroundColor: "#2563eb",
            fontWeight: 600,
            px: 2.5,
            py: 1,
            boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
          }}
        >
          + ADD USER
        </Button>
      </Box>

      <Paper elevation={0} sx={{ borderRadius: "12px", border: "1px solid #e2e8f0", backgroundColor: "#ffffff", overflow: "hidden" }}>
        {/* Tabs + Filters */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, p: 2, borderBottom: "1px solid #f1f5f9" }}>
          <Tabs
            value={tabValue}
            onChange={(e, val) => setTabValue(val)}
            sx={{
              "& .MuiTab-root": { textTransform: "none", fontWeight: 600, fontSize: "13px", minWidth: "auto", px: 2, color: "#64748b", "&.Mui-selected": { color: "#2563eb" } },
              "& .MuiTabs-indicator": { backgroundColor: "#2563eb", height: 3 },
            }}
          >
            <Tab label="ALL USERS" />
            <Tab label="SCHOOL ADMINS" />
            <Tab label="TEACHERS" />
            <Tab label="STUDENTS" />
          </Tabs>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <Select
                value={schoolFilter}
                onChange={(e) => setSchoolFilter(e.target.value)}
                displayEmpty
                sx={{ borderRadius: "8px", fontSize: "13px", backgroundColor: "#fff" }}
              >
                <MenuItem value="all">Filter by School</MenuItem>
                {schools.map((school) => (
                  <MenuItem key={school.id} value={school.id}>{school.name}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              size="small"
              placeholder="Search user..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{ startAdornment: <SearchIcon sx={{ fontSize: 18, color: "#94a3b8", mr: 0.5 }} /> }}
              sx={{ width: 200, "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px" } }}
            />

            <IconButton onClick={loadData} size="small" sx={{ border: "1px solid #cbd5e1", borderRadius: "8px", p: "7px" }}>
              <RefreshIcon sx={{ fontSize: 18, color: "#64748b" }} />
            </IconButton>
          </Box>
        </Box>

        {checkedUsers.length > 0 && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 2, py: 1, backgroundColor: "#eff6ff" }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: "#1e293b" }}>
              {checkedUsers.length} selected
            </Typography>
            <Button
              size="small"
              variant="contained"
              color="error"
              startIcon={<DeleteOutlineIcon />}
              onClick={() => setBulkDeleteOpen(true)}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Delete selected
            </Button>
            <Button size="small" onClick={() => setCheckedUserIds([])} sx={{ textTransform: "none" }}>
              Clear
            </Button>
          </Box>
        )}

        {/* Table */}
        <TableContainer>
          <Table sx={{ minWidth: 750 }}>
            <TableHead sx={{ backgroundColor: "#f8fafc" }}>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    size="small"
                    checked={selectableUsers.length > 0 && checkedUsers.length === selectableUsers.length}
                    indeterminate={checkedUsers.length > 0 && checkedUsers.length < selectableUsers.length}
                    disabled={selectableUsers.length === 0}
                    onChange={(e) =>
                      setCheckedUserIds(e.target.checked ? selectableUsers.map((u) => u.id) : [])
                    }
                    inputProps={{ "aria-label": "Select all users" }}
                  />
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "13px" }}>Login ID</TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "13px" }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "13px" }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "13px" }}>Role</TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "13px" }}>School</TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "13px" }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, color: "#475569", fontSize: "13px" }}>Joined</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, color: "#475569", fontSize: "13px" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={30} />
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6, color: "#94a3b8" }}>
                    No users found matching criteria
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => {
                  const superAdmin = isSuperAdmin(user);
                  return (
                    <TableRow key={user.id} hover sx={{ "& td": { borderBottom: "1px solid #f1f5f9" } }}>
                      <TableCell padding="checkbox">
                        {!superAdmin && (
                          <Checkbox
                            size="small"
                            checked={checkedUserIds.includes(user.id)}
                            onChange={() => toggleUser(user.id)}
                            inputProps={{ "aria-label": `Select ${user.first_name} ${user.last_name}` }}
                          />
                        )}
                      </TableCell>

                      {/* Login ID */}
                      <TableCell sx={{ fontWeight: 600, color: "#0f172a", fontSize: "13px", fontFamily: "monospace" }}>
                        {user.login_id || "—"}
                      </TableCell>

                      {/* Name */}
                      <TableCell sx={{ fontWeight: 600, color: "#1e293b", fontSize: "13px" }}>
                        {user.first_name} {user.last_name}
                      </TableCell>

                      {/* Email */}
                      <TableCell sx={{ color: "#64748b", fontSize: "13px" }}>{user.email}</TableCell>

                      {/* Role */}
                      <TableCell>{getRoleBadge(user.role?.name)}</TableCell>

                      {/* School — blank for superadmin */}
                      <TableCell sx={{ color: "#475569", fontSize: "13px" }}>
                        {superAdmin ? (
                          <Typography variant="body2" sx={{ color: "#cbd5e1", fontStyle: "italic", fontSize: "13px" }}>—</Typography>
                        ) : (
                          user.school?.name || "—"
                        )}
                      </TableCell>

                      {/* Status — hidden for superadmin */}
                      <TableCell>
                        {superAdmin ? (
                          <Typography variant="body2" sx={{ color: "#cbd5e1", fontStyle: "italic", fontSize: "13px" }}>—</Typography>
                        ) : (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Switch
                              size="small"
                              checked={user.is_active !== false}
                              onChange={() => handleStatusToggle(user.id, user.is_active !== false)}
                              color="primary"
                            />
                            <Typography
                              variant="caption"
                              sx={{ color: user.is_active !== false ? "#16a34a" : "#94a3b8", fontWeight: 600 }}
                            >
                              {user.is_active !== false ? "Active" : "Inactive"}
                            </Typography>
                          </Box>
                        )}
                      </TableCell>

                      {/* Joined */}
                      <TableCell sx={{ color: "#64748b", fontSize: "13px" }}>
                        {formatDate(user.created_at)}
                      </TableCell>

                      {/* Actions: Edit + Delete */}
                      <TableCell align="center">
                        <Box sx={{ display: "flex", justifyContent: "center", gap: 0.5 }}>
                          <Tooltip title="Edit user">
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(user)}
                              sx={{ color: "#2563eb", "&:hover": { backgroundColor: "#eff6ff" } }}
                            >
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {!superAdmin && (
                            <Tooltip title="Delete user">
                              <IconButton
                                size="small"
                                onClick={() => handleOpenDelete(user)}
                                sx={{ color: "#ef4444", "&:hover": { backgroundColor: "#fef2f2" } }}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* ── Add User Dialog ── */}
      <Dialog open={addUserOpen} onClose={() => setAddUserOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: "#1e1b4b" }}>Add New User</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
            <TextField
              label="First Name *"
              fullWidth
              size="small"
              value={newUser.first_name}
              onChange={(e) => setNewUser({ ...newUser, first_name: e.target.value })}
            />
            <TextField
              label="Last Name"
              fullWidth
              size="small"
              value={newUser.last_name}
              onChange={(e) => setNewUser({ ...newUser, last_name: e.target.value })}
            />
          </Box>
          <TextField
            label="Email *"
            type="email"
            fullWidth
            size="small"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Password *"
            type={showNewPwd ? "text" : "password"}
            fullWidth
            size="small"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            sx={{ mb: 2 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setShowNewPwd((v) => !v)} edge="end">
                    {showNewPwd ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ display: "flex", gap: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Role *</InputLabel>
              <Select
                value={newUser.role_name}
                label="Role *"
                onChange={(e) => setNewUser({ ...newUser, role_name: e.target.value })}
              >
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="teacher">Teacher</MenuItem>
                <MenuItem value="admin">School Admin</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>School</InputLabel>
              <Select
                value={newUser.school_id}
                label="School"
                onChange={(e) => setNewUser({ ...newUser, school_id: e.target.value })}
              >
                <MenuItem value="">None / Global</MenuItem>
                {schools.map((school) => (
                  <MenuItem key={school.id} value={school.id}>{school.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAddUserOpen(false)} sx={{ textTransform: "none" }}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateUser}
            sx={{ textTransform: "none", backgroundColor: "#2563eb", fontWeight: 600 }}
          >
            Create User
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Edit User Dialog ── */}
      <Dialog open={editUserOpen} onClose={() => setEditUserOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: "#1e1b4b" }}>Edit User</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
            <TextField
              label="First Name *"
              fullWidth
              size="small"
              value={editUser.first_name}
              onChange={(e) => setEditUser({ ...editUser, first_name: e.target.value })}
            />
            <TextField
              label="Last Name"
              fullWidth
              size="small"
              value={editUser.last_name}
              onChange={(e) => setEditUser({ ...editUser, last_name: e.target.value })}
            />
          </Box>
          <TextField
            label="Email *"
            type="email"
            fullWidth
            size="small"
            value={editUser.email}
            onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            label="New Password (leave blank to keep current)"
            type={showEditPwd ? "text" : "password"}
            fullWidth
            size="small"
            value={editUser.password}
            onChange={(e) => setEditUser({ ...editUser, password: e.target.value })}
            sx={{ mb: 2 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setShowEditPwd((v) => !v)} edge="end">
                    {showEditPwd ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Role</InputLabel>
              <Select
                value={editUser.role_name}
                label="Role"
                onChange={(e) => setEditUser({ ...editUser, role_name: e.target.value })}
              >
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="teacher">Teacher</MenuItem>
                <MenuItem value="admin">School Admin</MenuItem>
                <MenuItem value="superadmin">Super Admin</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>School</InputLabel>
              <Select
                value={editUser.school_id}
                label="School"
                onChange={(e) => setEditUser({ ...editUser, school_id: e.target.value })}
              >
                <MenuItem value="">None / Global</MenuItem>
                {schools.map((school) => (
                  <MenuItem key={school.id} value={school.id}>{school.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          {/* Status toggle — only show for non-superadmin */}
          {editUser.role_name !== "superadmin" && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Switch
                checked={editUser.is_active}
                onChange={(e) => setEditUser({ ...editUser, is_active: e.target.checked })}
                color="primary"
                size="small"
              />
              <Typography variant="body2" sx={{ color: editUser.is_active ? "#16a34a" : "#94a3b8", fontWeight: 600 }}>
                {editUser.is_active ? "Active" : "Inactive"}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditUserOpen(false)} sx={{ textTransform: "none" }} disabled={editSaving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveEdit}
            disabled={editSaving}
            sx={{ textTransform: "none", backgroundColor: "#2563eb", fontWeight: 600 }}
          >
            {editSaving ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Delete User Confirmation Dialog ── */}
      <Dialog
        open={deleteUserOpen}
        onClose={() => !isDeleting && setDeleteUserOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#b91c1c" }}>
          Delete User
        </DialogTitle>
        <DialogContent dividers>
          <DialogContentText sx={{ color: "#334155", fontSize: "14px" }}>
            Are you sure you want to delete{" "}
            <strong>
              {deletingUser?.first_name} {deletingUser?.last_name}
            </strong>{" "}
            ({deletingUser?.email})?
          </DialogContentText>
          <Typography
            variant="body2"
            sx={{ color: "#64748b", mt: 1.5, fontSize: "12px" }}
          >
            This will permanently remove the user account and revoke all access to PALIO.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setDeleteUserOpen(false)}
            sx={{ textTransform: "none" }}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            {isDeleting ? (
              <CircularProgress size={18} sx={{ color: "#fff" }} />
            ) : (
              "Delete User"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <BulkDeleteDialog
        open={bulkDeleteOpen}
        what={`${checkedUsers.length} user${checkedUsers.length === 1 ? "" : "s"}`}
        warning="Their accounts, class and batch places, answers and analytics will be permanently deleted. This cannot be undone."
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={handleDeleteCheckedUsers}
      />

      {/* Toast */}
      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast({ ...toast, open: false })}>
        <Alert severity={toast.severity} onClose={() => setToast({ ...toast, open: false })}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default UserManagementPage;
