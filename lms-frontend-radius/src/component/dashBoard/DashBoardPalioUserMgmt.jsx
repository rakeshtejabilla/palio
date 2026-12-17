import React, { useEffect, useState } from "react";
import styled from "./DashBoardPalioUserMgmnt.module.css";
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
  CircularProgress,
  OutlinedInput,
  ListItemText,
  Checkbox,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import PalioUserMgmntTable from "../tableComponent/PalioUserMgmntTable";
import ViewOnlyInfo from "../cloudComponents/ViewOnlyInfo";
import { useSchoolStatus } from "../../hooks/useSchoolStatus";
// import UserMangementTable from "../tableComponent/UserMangementTable";
import {
  createUser,
  getAllUsers,
} from "../../service/services/userManagmentApi";
import { getAllCourseApi } from "../../service/services/moduleApi";
import { roleLocalUsersApi } from "../../service/services/localUserApi";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { xs: "95%", sm: "70%", md: "55%", lg: "500px" },
  bgcolor: "background.paper",
  boxShadow: 24,
  borderRadius: "20px",
  p: 4,
};

const DashBoardPalioUserMgmnt = () => {
  const { viewOnly, showViewOnlyInfo } = useSchoolStatus();
  const [selectedTab, setSelectedTabItem] = useState("Student");
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredData, setFilteredData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [open, setOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");

  const [totalStudents, setTotalStudents] = useState(0);
  const [totalTeachers, setTotalTeachers] = useState(0);

  const [errors, setErrors] = useState({});

  const [personName, setPersonName] = React.useState([]);
  const [getAllCourseData, setGetAllCourseData] = useState([]);
  const [courseIds, setCourseIds] = useState([]);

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

  const handleSelectCourseChange = (event) => {
    const {
      target: { value },
    } = event;
    setPersonName(typeof value === "string" ? value.split(",") : value);

    const selectedCourseTitles =
      typeof value === "string" ? value.split(",") : value;

    const updatedCourseIds = names
      .filter((course) => selectedCourseTitles.includes(course.course_title))
      .map((course) => JSON.stringify(course.course_id));

    setCourseIds(updatedCourseIds);
  };

  const handleOpen = async () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhoneNumber("");
    setPassword("");
    setRole("");
    setPersonName([]);
    setErrors({});
    let response;
    try {
      response = await getAllCourseApi();
    } catch (error) {
      throw error;
    }
    setGetAllCourseData(response.data.getAllCourse);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setErrors({});
  };

  const names = getAllCourseData;

  const handleChange = (event) => {
    setRole(event.target.value);
  };

  const validateInputs = () => {
    const newErrors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!firstName) newErrors.firstName = "First name is required.";
    if (!lastName) newErrors.lastName = "Last name is required.";

    if (!email) {
      newErrors.email = "Email is required.";
    } else if (!emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    // if (phoneNumber) {
    //   newErrors.phoneNumber = "Phone number is required.";
    // } else if (!phoneRegex.test(phoneNumber)) {
    //   newErrors.phoneNumber = "Please enter a valid 10-digit phone number.";
    // }

    if (phoneNumber && !phoneRegex.test(phoneNumber)) {
      newErrors.phoneNumber = "Please enter a valid 10-digit phone number.";
    }

    if (!password) newErrors.password = "Password is required.";
    if (!role) newErrors.role = "Role is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // const validateInputs = () => {
  //   const newErrors = {};
  //   if (!firstName) newErrors.firstName = "First name is required.";
  //   if (!lastName) newErrors.lastName = "Last name is required.";
  //   if (!email) newErrors.email = "Email is required.";
  //   if (!password) newErrors.password = "Password is required.";
  //   if (!role) newErrors.role = "Role is required.";

  //   setErrors(newErrors);
  //   return Object.keys(newErrors).length === 0;
  // };

  // const handleCreateUser = async () => {
  //   if (validateInputs()) {
  //     let payload = {
  //       email_id: email,
  //       phone_number: phoneNumber,
  //       first_name: firstName,
  //       last_name: lastName,
  //       role: role,
  //       password: password,
  //       profile_pic: "",
  //       is_active: true,
  //       course_ids: courseIds,
  //     };

  //     createUser(payload)
  //       .then(() => {
  //         fetchUsersByRole(selectedTab);
  //         setFirstName("");
  //         setLastName("");
  //         setEmail("");
  //         setPhoneNumber("");
  //         setPassword("");
  //         setRole("");
  //         setPersonName([]);
  //         setErrors({});
  //         handleClose();
  //       })
  //       .catch((err) => {
  //         console.error("Error creating user:", err);
  //       });
  //   }
  // };

  const handleCreateUser = async () => {
    if (validateInputs()) {
      const payload = {
        email_id: email,
        phone_number: phoneNumber,
        first_name: firstName,
        last_name: lastName,
        role: role,
        password: password,
        profile_pic: "",
        is_active: true,
        course_ids: courseIds,
      };

      try {
        const response = await createUser(payload);

        const errors = response?.errors;
        const isDuplicateEmail = errors?.some(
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

        fetchUsersByRole(selectedTab);
        setFirstName("");
        setLastName("");
        setEmail("");
        setPhoneNumber("");
        setPassword("");
        setRole("");
        setPersonName([]);
        setErrors({});
        handleClose();
      } catch (err) {
        console.error("Network/server error:", err);
      }
    }
  };

  // const handleTabSelected = (data) => {
  //   setSelectedTabItem(data);
  //   fetchUsersByRole(data);
  // };

  const fetchUsersByRole = async (role) => {
    setLoading(true);
    await roleLocalUsersApi(role).then((res) => {
      if (res.data) {
        const allUsers = res.data.localUsers;
        setUserData(allUsers);

        const studentCount = allUsers.filter(
          (user) => user.role.name === "student"
        ).length;
        const teacherCount = allUsers.filter(
          (user) => user.role.name === "teacher"
        ).length;

        setTotalStudents(studentCount);
        setTotalTeachers(teacherCount);
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchUsersByRole("Student");
  }, []);

  useEffect(() => {
    if (userData) {
      const filtered =
        selectedTab === "Admin"
          ? userData
              .filter((user) => user.role.name === "admin")
              .sort((a, b) =>
                a.first_name.localeCompare(b.first_name, undefined, {
                  sensitivity: "base",
                })
              )
          : selectedTab === "Teacher"
            ? userData
                .filter((user) => user.role.name === "teacher")
                .sort((a, b) =>
                  a.first_name.localeCompare(b.first_name, undefined, {
                    sensitivity: "base",
                  })
                )
            : selectedTab === "Student"
              ? userData
                  .filter((user) => user.role.name === "student")
                  .sort((a, b) =>
                    a.first_name.localeCompare(b.first_name, undefined, {
                      sensitivity: "base",
                    })
                  )
              : userData;

      setFilteredData(filtered);
    }
  }, [selectedTab, userData]);

  // const handleSearch = (query) => {
  //   setSearchQuery(query);

  //   const filteredData = userData.filter((user) => {
  //     return (
  //       user.first_name.toLowerCase().includes(query.toLowerCase()) ||
  //       user.last_name.toLowerCase().includes(query.toLowerCase()) ||
  //       user.email_id.toLowerCase().includes(query.toLowerCase()) ||
  //       user.phone_number.includes(query)
  //     );
  //   });
  //   setFilteredData(filteredData);
  // };

  const handleSearch = (query) => {
    setSearchQuery(query);

    if (query.trim() === "") {
      const sortedData = userData
        .filter(
          (user) => user.role.name.toLowerCase() === selectedTab.toLowerCase()
        )
        .sort((a, b) =>
          a.first_name.localeCompare(b.first_name, undefined, {
            sensitivity: "base",
          })
        );

      setFilteredData(sortedData);
    } else {
      const filtered = userData.filter((user) => {
        return (
          user.first_name.toLowerCase().includes(query.toLowerCase()) ||
          user.last_name.toLowerCase().includes(query.toLowerCase()) ||
          user.email.toLowerCase().includes(query.toLowerCase()) ||
          user.login_id?.toLowerCase().includes(query.toLowerCase()) ||
          user.phone_number?.includes(query)
        );
      });

      setFilteredData(filtered);
    }
  };

  return (
    <div className={styled.dashboard_user_mgmnt_conatiner}>
      <Box id="user_management" className={styled.dashboard_header_container}>
        <Typography fontSize="26px" sx={{ fontWeight: "600" }}>
          Student Management
        </Typography>
        {/* <div className={styled.dashboard_button_group}>
          <Button
            variant="contained"
            color="primary"
            onClick={handleOpen}
            style={{ textTransform: "none", borderRadius:"4px" }}
          >
            {" "}
            <AddIcon />
            Add Users
          </Button>
          <Button variant="outlined" style={{ textTransform: "none" }}>
            {" "}
            <FileUploadOutlinedIcon />
            Upload
          </Button>
        </div> */}
      </Box>
      {showViewOnlyInfo && <ViewOnlyInfo />}
      <div className={styled.dashboard_filter_container}>
        <div className={styled.dashboard_filter_group}>
          {/* {["Student"].map((tab) => (
            <div
              key={tab}
              className={styled.dashboard_filter_name}
              onClick={() => handleTabSelected(tab)}
              style={{
                borderBottom: selectedTab === tab ? "3px solid #4a90e2" : "",
                backgroundColor: selectedTab === tab ? "#4a90e2" : "",
                color: selectedTab === tab ? "#ffffff" : "",
              }}
            >
              <Typography
                variant="body1"
                fontWeight={selectedTab === tab ? "600" : ""}
              >
                {tab}
              </Typography>
            </div>
          ))} */}
        </div>
        <div className={styled.dashboard_filter_name_info}>
          {/* <Box>
            <Typography variant="body2" color="#919191" fontWeight="500">
              Total Teachers:{" "}
              <span style={{ color: "#000000", fontWeight: "600" }}>
                {totalTeachers}
              </span>
            </Typography>
          </Box> */}
          <Box paddingRight="5px">
            <Typography fontSize="15px" color="#000" fontWeight="600">
              Total Students:{" "}
              <span style={{ color: "#000000", fontWeight: "500" }}>
                {totalStudents}
              </span>
            </Typography>
          </Box>
        </div>
      </div>
      <div className={styled.search_container}>
        <div className={styled.search_container_field}>
          <TextField
            type="text"
            placeholder="Search User with Name, Login ID, Email or Number"
            autoComplete="off"
            sx={{ width: "100%" }}
            onChange={(e) => handleSearch(e.target.value)}
            slotProps={{
              input: {
                endAdornment: (
                  <div>
                    <SearchIcon />
                  </div>
                ),
              },
            }}
          ></TextField>
        </div>
        {/* <div>
          <Button variant="outlined" style={{ textTransform: "none" }}>
            Apply Filter
          </Button>
        </div> */}
      </div>
      {loading ? (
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
        <PalioUserMgmntTable
          userData={filteredData}
          setUserData={setUserData}
          fetchDataByRole={fetchUsersByRole}
          selectedRole="Student"
          viewOnly={viewOnly}
        />
      )}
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
            Create User
          </Typography>
          <Stack direction={"column"} gap={3}>
            <Stack direction={"row"} gap={2}>
              <TextField
                fullWidth
                label="First Name*"
                value={firstName}
                error={!!errors.firstName}
                helperText={errors.firstName}
                variant="outlined"
                autoComplete="off"
                onChange={(e) => setFirstName(e.target.value)}
              />
              <TextField
                fullWidth
                label="Last Name*"
                value={lastName}
                variant="outlined"
                error={!!errors.lastName}
                helperText={errors.lastName}
                autoComplete="off"
                onChange={(e) => setLastName(e.target.value)}
              />
            </Stack>
            <Stack width={"100%"} direction={"row"} gap={2}>
              <TextField
                fullWidth
                label="Email*"
                value={email}
                variant="outlined"
                error={!!errors.email}
                helperText={errors.email}
                autoComplete="off"
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                fullWidth
                label="Password*"
                value={password}
                error={!!errors.password}
                helperText={errors.password}
                variant="outlined"
                autoComplete="off"
                onChange={(e) => setPassword(e.target.value)}
              />
            </Stack>
            <Stack direction={"row"} gap={2}>
              <TextField
                fullWidth
                label="Phone Number"
                type="tel"
                autoComplete="off"
                onChange={(e) => setPhoneNumber(e.target.value)}
                value={phoneNumber}
                variant="outlined"
                error={!!errors.phoneNumber}
                helperText={errors.phoneNumber}
              />
              <FormControl sx={{ width: "50%" }} size="medium">
                <InputLabel id="demo-simple-select-label">Role</InputLabel>
                <Select
                  fullWidth
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  value={role}
                  error={!!errors.role}
                  label="Role"
                  onChange={handleChange}
                >
                  <MenuItem value={"SUPER_ADMIN"}>Super Admin</MenuItem>
                  <MenuItem value={"ADMIN"}>Admin</MenuItem>
                  <MenuItem value={"TEACHER"}>Teacher</MenuItem>
                  <MenuItem value={"STUDENT"}>Student</MenuItem>
                </Select>
                {errors.role && (
                  <Typography variant="body2" color="error">
                    {errors.role}
                  </Typography>
                )}
              </FormControl>
            </Stack>
            <div>
              <FormControl sx={{ width: "100%" }}>
                <InputLabel id="demo-multiple-checkbox-label">
                  Assign Course to Student
                </InputLabel>
                <Select
                  labelId="demo-multiple-checkbox-label"
                  id="demo-multiple-checkbox"
                  multiple
                  disabled={role !== "STUDENT"}
                  value={personName}
                  onChange={handleSelectCourseChange}
                  input={<OutlinedInput label="Assign Course to Student" />}
                  renderValue={(selected) => selected.join(", ")}
                  MenuProps={MenuProps}
                >
                  {names.map((name) => (
                    <MenuItem
                      key={name.course_id}
                      value={name.course_title}
                      // onClick={() => handleSelectedCourses(name.course_id)}
                    >
                      <Checkbox
                        checked={personName.includes(name.course_title)}
                      />
                      <ListItemText primary={name.course_title} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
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
                onClick={handleCreateUser}
              >
                Create
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Modal>
    </div>
  );
};

export default DashBoardPalioUserMgmnt;
