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
  OutlinedInput,
  Chip,
  ListItemText,
  Alert,
  Checkbox,
} from "@mui/material";
import { useState } from "react";
import {
  removeUser,
  getAllUsers,
  updateUser,
  updateUserPasswordApi,
  softDeleteUserApi,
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
import { getAllClassesApi } from "../../service/services/localClassesPalioManagementApi";
import { roleLocalUsersApi } from "../../service/services/localUserApi";
// import { updateUserPasswordApi } from "../../service/services/userManagmentApi";
import { assignClassToUserApi } from "../../service/services/localClassesPalioManagementApi";
import { getAllSubjectsApi } from "../../service/services/localSubjectsPalioManagementApi";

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
    width: 50,
    label: "Name",
    dataKey: "first_name",
  },
  {
    width: 35,
    label: "Role",
    dataKey: "role",
  },
  {
    width: 20,
    label: "Status",
    dataKey: "is_active",
    // numeric: true,
  },
  {
    width: 70,
    label: "Contact Details",
    dataKey: "phone_number",
  },
  {
    width: 20,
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
      sx={{ borderCollapse: "separate", tableLayout: "fixed" }}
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
}) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [openAssignCourse, setOpenAssignCourse] = useState(false);
  const [firstName, setFirstName] = useState();
  const [lastName, setLastName] = useState();
  const [email, setEmail] = useState();
  const [phoneNumber, setPhoneNumber] = useState();
  const [role, setRole] = useState("");
  const [userId, setUserId] = useState(null);
  const [errors, setErrors] = useState({});
  const [userStatus, setUserStatus] = useState();

  const [openReset, setOpenReset] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const [personName, setPersonName] = useState([]);
  const [getAllCourseData, setGetAllCourseData] = useState([]);
  const [courseIds, setCourseIds] = useState([]);
  const [selectedTab, setSelectedTab] = useState("Student");

  const [classesData, setClassesData] = useState([]);
  const [assignClassId, setAssignClassId] = useState("");
  const [assignClassName, setAssignClassName] = useState("");

  const theme = useTheme();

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

  // const handleCourseDelete = (chipToDelete) => () => {
  //   setPersonName((prevState) =>
  //     prevState.filter((name) => name !== chipToDelete)
  //   );
  // };

  // const handleCourseDelete = (chipToDelete) => () => {
  //   // Find the course being deleted
  //   // const courseToDelete = getAllCourseData.find(
  //   //   (course) => course.course_title === chipToDelete
  //   // );

  //   const courseToDelete = classesData.find(
  //     (eachClass) => eachClass.name === chipToDelete
  //   );

  //   if (courseToDelete) {
  //     // Remove from both personName (titles) and courseIds (IDs)
  //     setPersonName((prev) => prev.filter((name) => name !== chipToDelete));
  //     setCourseIds((prev) =>
  //       prev.filter((id) => id !== courseToDelete.class_id)
  //     );
  //   }
  // };

  const handleCourseDelete = (chipToDelete) => () => {
    if (role === "STUDENT") {
      // For STUDENT (single selection), just clear the selection
      setPersonName("");
      setCourseIds([]);
      setAssignClassId("");
    } else {
      // For TEACHER (multiple selection)
      setPersonName((prev) => {
        // Ensure prev is always treated as an array
        const prevArray = Array.isArray(prev) ? prev : [prev].filter(Boolean);
        return prevArray.filter((name) => name !== chipToDelete);
      });

      // Find and remove the corresponding class ID
      const classToDelete = classesData.find(
        (eachClass) => eachClass.name === chipToDelete
      );
      if (classToDelete) {
        setCourseIds((prev) =>
          prev.filter((id) => id !== classToDelete.class_id)
        );
      }
    }
  };

  // const handleSelectCourseChange = (event) => {
  //   const {
  //     target: { value },
  //   } = event;
  //   setPersonName(
  //     // On autofill we get a stringified value.
  //     typeof value === "string" ? value.split(",") : value
  //   );

  //   const selectedCourseTitles =
  //     typeof value === "string" ? value.split(",") : value;

  //   const updatedCourseIds = names
  //     .filter((course) => selectedCourseTitles.includes(course.course_title))
  //     .map((course) => JSON.stringify(course.course_id));

  //   setCourseIds(updatedCourseIds);
  // };

  // const handleSelectCourseChange = (event) => {
  //   const {
  //     target: { value },
  //   } = event;

  //   // Always use the latest value from the select component
  //   const selectedCourseTitles =
  //     typeof value === "string" ? value.split(",") : value;

  //   setPersonName(selectedCourseTitles);

  //   // Map selected course titles back to course IDs
  //   const updatedCourseIds = getAllCourseData
  //     .filter((course) => selectedCourseTitles.includes(course.course_title))
  //     .map((course) => course.course_id);

  //   setCourseIds(updatedCourseIds);
  // };

  const handleSelectCourseChange = (event) => {
    const { value } = event.target;

    if (role === "STUDENT") {
      // For single selection
      const selectedName = typeof value === "string" ? value : value[0];
      setPersonName(selectedName);

      const selectedClass = classes.find((c) => c.name === selectedName);
      const classId = selectedClass ? selectedClass.class_id : "";

      setAssignClassName(selectedName);
      setAssignClassId(classId);
      setCourseIds([classId]);
    } else {
      // For TEACHER - multiple selection
      const selectedNames =
        typeof value === "string" ? value.split(",") : value;
      setPersonName(selectedNames);

      const updatedCourseIds = classes
        .filter((eachClass) => selectedNames.includes(eachClass.name))
        .map((eachClass) => eachClass.class_id);

      setCourseIds(updatedCourseIds);
      setAssignClassId(updatedCourseIds);
    }
  };

  // const handleSelectCourseChange = (event) => {
  //   const {
  //     target: { value },
  //   } = event;

  //   let selectedNames;

  //   if (role === "STUDENT") {
  //     // For single selection
  //     // const selectedName = typeof value === "string" ? value.split(",") : value; // get first item if array
  //     const selectedName = typeof value === "string" ? value : value[0]; // get first item if array
  //     setPersonName(selectedName);

  //     const selectedClass = classes.find((c) => c.name === selectedName);
  //     const classId = selectedClass ? selectedClass.class_id : "";

  //     console.log(classId);

  //     setAssignClassId(classId); // store as a single number
  //     setCourseIds([classId]); // still keep courseIds as array for payload
  //   } else {
  //     // For TEACHER
  //     const selectedNames =
  //       typeof value === "string" ? value.split(",") : value;
  //     setPersonName(selectedNames);

  //     const updatedCourseIds = classes
  //       .filter((eachClass) => selectedNames.includes(eachClass.name))
  //       .map((eachClass) => eachClass.class_id);

  //     setCourseIds(updatedCourseIds);
  //     setAssignClassId(updatedCourseIds); // for teachers, this can remain an array
  //   }
  // };

  const fetchUsersByRole = (role) => {
    setLoading(true);
    getAllUsers(role).then((res) => {
      if (res.data) {
        const allUsers = res.data.findAllUsers;
        setUserData(allUsers);
      }
      setLoading(false);
    });
  };

  const handleActiveBtn = async (row, popupState) => {
    popupState.close();
    let response;
    try {
      response = await updateUserActiveApi(row.user_id);
    } catch (error) {
      throw error;
    }
    fetchUsersByRole(row.role.role_name.toLowerCase());
  };

  const handleInactiveBtn = async (row, popupState) => {
    popupState.close();
    let response;
    try {
      response = await updateUserInactiveApi(row.user_id);
    } catch (error) {
      throw error;
    }
    fetchUsersByRole(row.role.role_name.toLowerCase());
  };

  // const handleOpen = async (row, popupState) => {
  //   setUserId(row.user_id);
  //   setEmail(row.email_id);
  //   setFirstName(row.first_name);
  //   setLastName(row.last_name);
  //   setPhoneNumber(row.phone_number);
  //   setRole(row.role.role_name.toUpperCase());
  //   setCourseIds("");
  //   setErrors({});
  //   let response;
  //   try {
  //     response = await getAllCourseApi();
  //   } catch (error) {
  //     throw error;
  //   }
  //   setGetAllCourseData(response.data.getAllCourse);
  //   if (
  //     response.data.getAllCourse.filter(
  //       (course_title) => course_title === "new"
  //     )
  //   ) {
  //   }
  //   setOpen(true);
  //   popupState.close();
  // };

  const handleOpen = async (row, popupState) => {
    setUserId(row.user_id);
    setEmail(row.email_id);
    setFirstName(row.first_name);
    setLastName(row.last_name);
    setPhoneNumber(row.phone_number);
    setRole(row.role.role_name.toUpperCase());
    setErrors({});

    // Reset course selections
    setPersonName([]);
    setCourseIds([]);

    let response;
    try {
      response = await getAllCourseApi();
    } catch (error) {
      throw error;
    }
    setGetAllCourseData(response.data.getAllCourse);

    // Set the initially assigned courses for this user
    if (row.courses && row.courses.length > 0) {
      const currentCourseIds = row.courses.map((course) => course.course_id);
      setCourseIds(currentCourseIds);

      // Map course IDs to course titles for display
      const currentCourseTitles = response.data.getAllCourse
        .filter((course) => currentCourseIds.includes(course.course_id))
        .map((course) => course.course_title);

      setPersonName(currentCourseTitles);
    }

    setOpen(true);
    popupState.close();
  };

  const handleAssignCourse = async (row, popupState) => {
    console.log("assign");
    setUserId(row.id);
    setEmail(row.email);
    setFirstName(row.first_name);
    setLastName(row.last_name);
    setPhoneNumber(row.phone_number);
    setRole(row.role.name.toUpperCase());
    setErrors({});

    // Reset course selections
    setPersonName([]);
    setCourseIds([]);

    let response;
    let response2;
    try {
      // response = await getAllCourseApi();
      response2 = await getAllSubjectsApi();
      console.log(response2);
    } catch (error) {
      throw error;
    }
    // setGetAllCourseData(response.data.getAllCourse);
    setClassesData(response2?.data?.getAllSubjects);

    // Set the initially assigned courses for this user
    if (row.courses && row.courses.length > 0) {
      const currentCourseIds = row.courses.map((course) => course.course_id);
      setCourseIds(currentCourseIds);

      // Map course IDs to course titles for display
      const currentCourseTitles = response.data.getAllCourse
        .filter((course) => currentCourseIds.includes(course.course_id))
        .map((course) => course.course_title);

      setPersonName(currentCourseTitles);
    }

    setOpenAssignCourse(true);
    popupState.close();
    // console.log(row, "assign");
  };

  function getStyles(name, personName, theme) {
    return {
      fontWeight: personName.includes(name)
        ? theme.typography.fontWeightMedium
        : theme.typography.fontWeightRegular,
    };
  }

  // let courseAssignedUsers = userData.filter(
  //   (eachUser) => eachUser.courses.length >= 1
  // );
  // console.log(courseAssignedUsers);

  let currentCourses = getAllCourseData.filter(
    (eachCourse) => eachCourse.course_title !== ""
  );
  const names = currentCourses;
  currentCourses = currentCourses.map((eachCourse) => eachCourse.course_title);

  const classes = classesData;

  // const handleEditUser = () => {
  //   const payload = {
  //     firstName,
  //     lastName,
  //     email,
  //     phoneNumber,
  //     role,
  //     userId,
  //     courseIds,
  //   };

  //   const updatedUserData = userData.map((user) =>
  //     user.email_id === email ? { ...user, ...payload } : user
  //   );

  //   setUserData(updatedUserData);

  //   updateUser(payload).then(() => {
  //     // console.log("User updated successfully");
  //     fetchUsersByRole(role.toLowerCase());
  //     handleClose();
  //   });
  // };

  // const handleEditUser = async () => {
  //   if (!userId) {
  //     setError("User ID is missing.");
  //     return;
  //   }

  //   // Email Validation
  //   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  //   if (!email || !emailRegex.test(email)) {
  //     setErrors((prev) => ({
  //       ...prev,
  //       email: "Please enter a valid email address.",
  //     }));
  //     return;
  //   }

  //   // Optional Phone Number Validation (if provided)
  //   const phoneRegex = /^[6-9]\d{9}$/; // Example: Indian format
  //   if (phoneNumber && !phoneRegex.test(phoneNumber)) {
  //     setErrors((prev) => ({
  //       ...prev,
  //       phoneNumber: "Please enter a valid 10-digit phone number.",
  //     }));
  //     return;
  //   }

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

      fetchUsersByRole(role.toLowerCase());
      setErrors({});
      handleClose();
    } catch (err) {
      console.error("Error updating user:", err);
    }
  };

  const handleUserAssignCourse = async () => {
    console.log("assign class");
    // if (!userId) {
    //   setError("User ID is missing.");
    //   return;
    // }

    setErrors({});

    const newErrors = {};

    if (!firstName.trim()) newErrors.firstName = "First name is required.";
    if (!lastName.trim()) newErrors.lastName = "Last name is required.";

    // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // if (!email || !emailRegex.test(email)) {
    //   newErrors.email = "Please enter a valid email address.";
    // }

    // const phoneRegex = /^[6-9]\d{9}$/;
    // if (phoneNumber && !phoneRegex.test(phoneNumber)) {
    //   newErrors.phoneNumber = "Please enter a valid 10-digit phone number.";
    // }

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
      courseIds: JSON.stringify(courseIds) || [],
    };

    let response;

    try {
      console.log(payload.courseIds);
      // console.log(assignClassId);
      // console.log(userId);
      // const response = await updateUserAssignCourseApi(payload);
      // const response = await

      // const isDuplicateEmail = response?.errors?.some(
      //   (error) =>
      //     error.code === "23505" && error.message?.includes("duplicate")
      // );

      // if (isDuplicateEmail) {
      //   setErrors((prev) => ({
      //     ...prev,
      //     email: "Email already exists.",
      //   }));
      //   return;
      // }

      // console.log(userId, assignClassId);
      // response = await assignClassToUserApi(userId, assignClassId);

      response = await assignClassToUserApi(userId, assignClassId, subjectId);

      fetchUsersByRole(role.toLowerCase());
      setErrors({});
      hanldeCloseAssignCourse();
    } catch (err) {
      console.error("Error updating user:", err);
    } finally {
      // console.log(
      //   response?.data?.assignClassSubjectTopicSubtopicDeeperTopicToUser
      // );
      if (
        response?.data?.assignClassSubjectTopicSubtopicDeeperTopicToUser ===
        `User ${userId} assigned to: ${assignClassName}`
      ) {
        setToast({
          open: true,
          message: `${firstName} ${lastName} is assigned to ${assignClassName}`,
          severity: "success",
        });
      } else {
        setToast({
          open: true,
          message: `Cannot assign ${assignClassName} to ${firstName}`,
          severity: "error",
        });
      }
      setAssignClassId("");
      setAssignClassName("");
    }
  };

  const handelDelete = async (row, popupState) => {
    popupState.close();
    let response;
    let userId;
    try {
      if (
        row.role.role_name === "teacher" ||
        row.role.role_name === "student"
      ) {
        response = await softDeleteUserApi(row.user_id);
      } else {
        response = await removeUser(row.user_id);
      }
    } catch (error) {
      throw error;
    } finally {
      fetchUsersByRole(row.role.role_name);
      fetchDataByRole(row.role.role_name.toLowerCase());
      return response;
    }
    //   // removeUser(row.user_id).then(() => fetchUsersByRole(row.role.role_name));
    // console.log(row);
    // console.log("User deleted");
  };

  const handleClose = () => {
    setOpen(false);
    setErrors({});
  };
  const hanldeCloseAssignCourse = () => {
    setOpenAssignCourse(false);
  };

  const handleChange = (event) => {
    setRole(event.target.value);
  };

  const handleOpenReset = (row, popupState) => {
    setUserId(row.user_id);
    setNewPassword("");
    setConfirmPassword("");
    setCourseIds("");
    setOpenReset(true);
    popupState.close();
  };

  const handleCloseReset = () => setOpenReset(false);

  const passwordValidationRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,}$/;

  const handleResetPassword = () => {
    let payload;
    if (!passwordValidationRegex.test(newPassword)) {
      setError(
        "Password must be at least 8 characters long, include at least one uppercase letter, one lowercase letter, and one special character."
      );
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

    updateUserPasswordApi(payload).then(() => {
      handleCloseReset();
      setUserId(null);
      fetchUsersByRole(role.toLowerCase());
      // handleClose();
    });
  };

  function fixedHeaderContent() {
    return (
      <TableRow>
        {columns.map((column) => (
          <TableCell
            key={column.dataKey}
            variant="head"
            align={["Actions"].includes(column.label) ? "center" : "left"}
            style={{ width: column.width }}
            sx={{
              backgroundColor: "#ECECEC",
              color: "#00000",
              fontWeight: "600",
            }}
          >
            {column.label}
          </TableCell>
        ))}
      </TableRow>
    );
  }
  function rowContent(_index, row) {
    return (
      <React.Fragment>
        {columns.map((column) =>
          column.dataKey === "" ? (
            <>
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
                                onClick={
                                  () => handleAssignCourse(row, popupState)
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
                                onClick={() =>
                                  handleAssignCourse(row, popupState)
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
                              {/* <Divider></Divider> */}
                              {/* <Button
                                onClick={() => handelDelete(row, popupState)}
                                // onClick={() => console.log("Delete user")}
                                sx={{ cursor: "pointer", width: "160px" }}
                              >
                                <Box
                                  display="flex"
                                  justifyContent="flex-start"
                                  alignItems="center"
                                  width="170px"
                                >
                                  <DeleteOutlineIcon
                                    titleAccess="Delete"
                                    sx={{
                                      "& path": {
                                        fill: "#4a90e2 !important",
                                      },
                                      marginRight: "4px",
                                      fontSize: "20px",
                                    }}
                                  />
                                  <Typography textTransform="none">
                                    Delete
                                  </Typography>
                                </Box>
                              </Button> */}
                            </Box>
                          </div>
                        </Popover>
                      </>
                    )}
                  </PopupState>
                </div>
              </TableCell>
            </>
          ) : column.dataKey === "role" ? (
            <>
              <TableCell
                className="wrapTextInBox"
                key={column.dataKey}
                align={"left"}
                style={{ fontWeight: "500" }}
              >
                {row[column.dataKey].name}
              </TableCell>
            </>
          ) : column.dataKey === "is_active" ? (
            <>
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
                      width: "100px",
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
                      width: "100px",
                    }}
                    color="#fff"
                  >
                    In Active
                  </Typography>
                )}
              </TableCell>
            </>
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
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                  {/* <Typography fontSize="15px" fontWeight="500">
                    +91 {row[column.dataKey]}
                  </Typography> */}
                  <Typography fontSize="14px" fontWeight="400">
                    {row.email}
                  </Typography>
                </Box>
              )}
            </TableCell>
          )
        )}
      </React.Fragment>
    );
  }

  return (
    <>
      <Paper style={{ height: "100%", width: "100%" }}>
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
            {/* <div>
              <FormControl sx={{ width: "100%" }}>
                <InputLabel id="demo-multiple-checkbox-label">
                  Assign Course
                </InputLabel>
                <Select
                  labelId="demo-multiple-checkbox-label"
                  id="demo-multiple-checkbox"
                  multiple
                  value={personName}
                  disabled={role !== "STUDENT"}
                  onChange={handleSelectCourseChange} // You can keep this if you need further handling for value change.
                  input={<OutlinedInput label="Assign Course" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip
                          key={value}
                          label={value}
                          onMouseDown={(event) => {
                            event.stopPropagation();
                          }}
                          onDelete={handleCourseDelete(value)} // Call handleCourseDelete with the value
                        />
                      ))}
                    </Box>
                  )}
                  MenuProps={MenuProps}
                >
                  {names.map((name) => (
                    <MenuItem
                      key={name.course_id}
                      value={name.course_title}
                      style={getStyles(name.course_title, personName, theme)}
                    >
                      {name.course_title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div> */}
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
      <Modal
        open={openAssignCourse}
        onClose={hanldeCloseAssignCourse}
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
            Assign {role === "STUDENT" && "Class"}
            {role === "TEACHER" && "Subject"}
          </Typography>
          <Stack direction={"column"} gap={3}>
            <Stack direction={"column"} gap={2}>
              {/* <Typography>
                First Name: {firstName || ""}
              </Typography>
              <Typography>Last Name: {lastName || ""}</Typography> */}
              <TextField
                fullWidth
                label="First Name"
                value={firstName}
                disabled
                // error={!!errors.firstName}
                // helperText={errors.firstName}
                variant="outlined"
                // onChange={(e) => setFirstName(e.target.value)}
              />
              <TextField
                fullWidth
                label="Last Name"
                value={lastName}
                disabled
                // error={!!errors.lastName}
                // helperText={errors.lastName}
                variant="outlined"
                // onChange={(e) => setLastName(e.target.value)}
              />
            </Stack>
            <Stack width={"100%"}>
              <TextField
                // required
                disabled
                // error={!!errors.email}
                // helperText={errors.email}
                label="Email"
                value={email}
                variant="outlined"
                // onChange={(e) => setEmail(e.target.value)}
              />
            </Stack>
            {/* <Stack direction={"row"} gap={2}>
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
            </Stack> */}
            <div>
              <FormControl sx={{ width: "100%" }}>
                <InputLabel id="demo-multiple-checkbox-label">
                  Assign {role === "STUDENT" && "class"}
                  {role === "TEACHER" && "subject"}
                </InputLabel>
                <Select
                  // labelId="demo-multiple-checkbox-label"
                  // id="demo-multiple-checkbox"
                  // multiple
                  multiple={role === "TEACHER"} // allow multiple for TEACHER only
                  // value={personName}
                  value={role === "TEACHER" ? personName : personName || ""}
                  disabled={role !== "STUDENT" && role !== "TEACHER"}
                  onChange={handleSelectCourseChange} // You can keep this if you need further handling for value change.
                  // input={<OutlinedInput label="Assign Subject" />}
                  input={
                    <OutlinedInput
                      label={
                        role === "STUDENT"
                          ? "Assign class"
                          : role === "TEACHER"
                            ? "Assign subject"
                            : ""
                      }
                    />
                  }
                  // renderValue={(selected) =>
                  //   Array.isArray(selected) ? selected.join(", ") : selected
                  // }
                  renderValue={(selected) => {
                    // Handle both array (multiple) and string (single) selection
                    const values = Array.isArray(selected)
                      ? selected
                      : [selected].filter(Boolean);
                    return (
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                        {values.map((value) => (
                          <Chip
                            key={value}
                            label={value}
                            onMouseDown={(event) => {
                              event.stopPropagation();
                            }}
                            onDelete={handleCourseDelete(value)}
                          />
                        ))}
                      </Box>
                    );
                  }}
                  // renderValue={(selected) => (
                  //   <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  //     {selected.map((value) => (
                  //       <Chip
                  //         key={value}
                  //         label={value}
                  //         onMouseDown={(event) => {
                  //           event.stopPropagation();
                  //         }}
                  //         onDelete={handleCourseDelete(value)} // Call handleCourseDelete with the value
                  //       />
                  //     ))}
                  //   </Box>
                  // )}
                  MenuProps={MenuProps}
                >
                  {classes.map((eachClass) => (
                    <MenuItem key={eachClass.subject_id} value={eachClass.name}>
                      {role === "TEACHER" ? (
                        <>
                          <Checkbox
                            checked={personName.includes(eachClass.name)}
                          />
                          <ListItemText
                            primary={`${eachClass.class_id}-${eachClass.name}`}
                          />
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
                  {/* {classes.map((eachClass) => (
                    <MenuItem
                      key={eachClass.class_id}
                      value={eachClass.name}
                      style={getStyles(eachClass.name, personName, theme)}
                    >
                      {eachClass.name}
                    </MenuItem>
                  ))} */}
                </Select>
              </FormControl>
            </div>
            <Stack
              direction={"row"}
              gap={2}
              width={"100%"}
              display="flex"
              justifyContent="center"
            >
              <Button
                color="primary"
                sx={{
                  width: "120px",
                  textTransform: "none",
                  borderRadius: "8px",
                  fontWeight: "500",
                }}
                variant="outlined"
                onClick={hanldeCloseAssignCourse}
              >
                Cancel
              </Button>
              <Button
                color="primary"
                sx={{
                  width: "120px",
                  textTransform: "none",
                  borderRadius: "8px",
                  fontWeight: "500",
                }}
                variant="contained"
                onClick={handleUserAssignCourse}
              >
                Assign
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Modal>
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
