import { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Stack,
  IconButton,
  Typography,
  Menu,
  Box,
  Container,
  MenuItem,
  Tooltip,
  Button,
  Divider,
  Dialog,
  DialogActions,
  DialogTitle,
  DialogContent,
  TextField,
  Snackbar,
  Alert,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
// import logo from "../../assets/CC Logo2.png";
import logo from "../../assets/Radius-logo.png";
import styled from "./HeaderComponent.module.css";
// import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
// import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
// import PermIdentityIcon from "@mui/icons-material/PermIdentity";
import SettingsIcon from "@mui/icons-material/Settings";
import { useNavigate, useLocation } from "react-router-dom";
import Avatar from "@mui/material/Avatar";
// import PushPinIcon from "@mui/icons-material/PushPin";
// import NotificationAddIcon from "@mui/icons-material/NotificationAdd";
import PersonIcon from "@mui/icons-material/Person";
import { CloudDownloadIcon, CloudUploadIcon } from "lucide-react";
import {
  startPullSyncApi,
  startPushSyncApi,
  getSyncJobApi,
} from "../../service/services/localSyncJobsApi";
import { useNetworkStatus } from "../../context/NetworkStatusContext";
import { getCurrentUser } from "../../utils/getCurrentUser";

const settings = [
  {
    label: "My Dashboard",
    icon: <PersonIcon sx={{ marginRight: "5px" }} />,
    path: "/dashboard",
  },
  {
    label: "User Details",
    icon: <SettingsIcon sx={{ marginRight: "5px" }} />,
    path: "/User",
  },
];

function HeaderComponent({ selectedTab, hideTabs }) {
  const currentUser = getCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();
  const { isOnline } = useNetworkStatus();
  const [anchorElNav, setAnchorElNav] = useState(null);
  const [anchorElUser, setAnchorElUser] = useState(null);
  // const [cartCount, setCartCount] = useState(0);
  const [isLoginPage, setIsLoginPage] = useState(
    location.pathname === "/login" ? true : false
  );
  const [openNotificationDialog, setOpenNotificationDialog] = useState(false);
  // const [notificationName, setNotificationName] = useState("");
  const [notificationImage, setNotificationImage] = useState(null);
  const [notificationDescription, setNotificationDescription] = useState("");
  const [notificationDate, setNotificationDate] = useState("");
  const [endNotificationDate, setEndNotificationDate] = useState("");
  const [notificationDateError, setNotificationDateError] = useState("");
  const [endNotificationDateError, setEndNotificationDateError] = useState("");
  // const [notificationTime, setNotificationTime] = useState("");
  // const [endNotificationTime, setEndNotificationTime] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  // const [notificationData, setNotificationData] = useState({
  //   name: "",
  //   image: null,
  //   description: "",
  //   date: "",
  //   time: "",
  // });

  // useEffect(() => {
  //   // Retrieve items from localStorage
  //   const items = JSON.parse(localStorage.getItem("cartItems")) || [];
  //   setCartCount(items.length); // Update count with the length of the array
  // }, []);

  useEffect(() => {
    setIsLoginPage(location.pathname === "/login");
  }, [location.pathname]);

  // const handleOpenSignUpPage = () => {
  //   navigate("/signup");
  // };

  const handleOpenLoginPage = () => {
    navigate("/login");
  };

  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };
  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const menuItems = [
    // { label: "Home", path: "/" },
    // { label: "Bootcamp", path: "/bootcamp" },
    // { label: "Subjects", path: "/courses" },
    // { label: "Tech Build", path: "/tech-build" },
  ];

  const handleNavigation = (item) => {
    if (item.label === "Bootcamp") {
      window.open("https://bootcamps.cc/", "_blank");
    } else {
      navigate(item.path);
    }
  };

  const handleMyDashboard = () => {
    navigate("/student/dashboard");
  };

  const handleTeacherDashboard = () => {
    navigate("/teacher/dashboard");
  };

  const handleLogOut = () => {
    window.localStorage.clear();
    navigate("/login");
  };

  // const handleOpenCartPage = () => {
  //   if (cartCount === 0) {
  //     navigate("/empty-cart");
  //   } else {
  //     navigate("/cart");
  //   }
  // };

  const getUserName = currentUser.first_name;

  const getUserRole = currentUser.role;

  const goToHome = () => {
    // console.log(getUserRole)
    if (getUserRole === "admin") {
      navigate("/dashboard");
    } else if (getUserRole === "teacher") {
      navigate("/teacher/dashboard");
    } else if (getUserRole === "student") {
      navigate("/student/dashboard");
    }
  };

  // const handleNotificationDialogOpen = () => {
  //   setOpenNotificationDialog(true);
  //   setAnchorElUser(false);
  // };

  const handleNotificationDialogClose = () => {
    setOpenNotificationDialog(false);
  };

  const handleImageChange = (event) => {
    setNotificationImage(event.target.files[0]);
  };

  const handleNotificationDateChange = (e) => {
    const selectedDate = e.target.value;
    if (selectedDate < today) {
      setNotificationDateError("Please select today or a future date.");
    } else {
      setNotificationDateError("");
    }
    setNotificationDate(selectedDate);
  };

  const handleEndNotificationDateChange = (e) => {
    const selectedDate = e.target.value;
    if (selectedDate < today) {
      setEndNotificationDateError("Please select today or a future date.");
    } else {
      setEndNotificationDateError("");
    }
    setEndNotificationDate(selectedDate);
  };

  const handleNotificationSubmit = () => {
    // Do something with the input values like API call or store them.
    if (
      (notificationDescription || notificationImage) &&
      notificationDate &&
      endNotificationDate
    ) {
      const notificationData = {
        description: notificationDescription,
        startDate: notificationDate,
        endDate: endNotificationDate,
      };

      const existingNotifications =
        JSON.parse(localStorage.getItem("pushNotifications")) || [];

      // Add the new notification to the existing ones.
      existingNotifications.push(notificationData);

      // Save the updated list of notifications back to localStorage.
      localStorage.setItem(
        "pushNotifications",
        JSON.stringify(existingNotifications)
      );

      setSnackbarOpen(true);
      setOpenNotificationDialog(false);
      setNotificationDescription("");
      setNotificationImage(null);
      setNotificationDate("");
      setEndNotificationDate("");
    } else {
      alert("Please fill the description or upload the field correctly.");
    }
  };

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "warning",
  });

  const [isIconBtnLoading, setIconBtnLoading] = useState(false);

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  const handleCloudPullAPI = async () => {
    try {
      setIconBtnLoading(true);
      const res = await startPullSyncApi([
        "SCHOOLS",
        "CURRICULUM",
        "BATCHES",
        "USERS",
        "USER_BATCH_ENROLLMENTS",
        "USER_CLASS_ENROLLMENTS",
        "USER_QUESTION_STATS",
        "USER_DEEP_TOPIC_SUMMARY",
      ]);

      if (res?.errors && res.errors.length > 0) {
        throw new Error(res.errors[0].message);
      }

      const jobId = res?.data?.pullDataFromCloud?.id;
      setToast({
        open: true,
        message: "Syncing latest curriculum and data from cloud... Please wait.",
        severity: "info",
      });

      // Poll job status until complete or failed
      let isDone = false;
      let attempts = 0;
      while (!isDone && attempts < 25) {
        await new Promise((r) => setTimeout(r, 1000));
        attempts++;
        try {
          if (jobId) {
            const statusRes = await getSyncJobApi(jobId);
            const job = statusRes?.data?.getSyncJob;
            if (job?.status === "COMPLETED") {
              isDone = true;
              setToast({
                open: true,
                message: "Curriculum and data synced successfully! Refreshing view...",
                severity: "success",
              });
              setTimeout(() => {
                window.location.reload();
              }, 1200);
              break;
            } else if (job?.status === "FAILED") {
              isDone = true;
              setToast({
                open: true,
                message: `Sync failed: ${job?.error_message || "Unknown error"}`,
                severity: "error",
              });
              break;
            }
          }
        } catch (e) {
          console.error("Polling error:", e);
        }
      }
    } catch (error) {
      console.error("Error during cloud pull:", error);
      setToast({
        open: true,
        message: `${error?.message || error}`,
        severity: "warning",
      });
    } finally {
      setIconBtnLoading(false);
    }
  };

  const handleCloudPushAPI = async () => {
    try {
      setIconBtnLoading(true);
      const res = await startPushSyncApi([
        "BATCHES",
        "USERS",
        "USER_BATCH_ENROLLMENTS",
        "USER_CLASS_ENROLLMENTS",
        "USER_QUESTION_STATS",
      ]);

      if (res?.errors && res.errors.length > 0) {
        throw new Error(res.errors[0].message);
      }

      const jobId = res?.data?.pushDataToCloud?.id;
      setToast({
        open: true,
        message: "Pushing data to cloud... Please wait.",
        severity: "info",
      });

      // Poll job status until complete or failed
      let isDone = false;
      let attempts = 0;
      while (!isDone && attempts < 25) {
        await new Promise((r) => setTimeout(r, 1000));
        attempts++;
        try {
          if (jobId) {
            const statusRes = await getSyncJobApi(jobId);
            const job = statusRes?.data?.getSyncJob;
            if (job?.status === "COMPLETED") {
              isDone = true;
              // The job is marked COMPLETED even when entities failed; their
              // errors are collected in error_message.
              setToast(
                job?.error_message
                  ? {
                      open: true,
                      message: `Push finished with errors: ${job.error_message}`,
                      severity: "error",
                    }
                  : {
                      open: true,
                      message: "Data pushed to cloud successfully!",
                      severity: "success",
                    }
              );
              break;
            } else if (job?.status === "FAILED") {
              isDone = true;
              setToast({
                open: true,
                message: `Push failed: ${job?.error_message || "Unknown error"}`,
                severity: "error",
              });
              break;
            }
          }
        } catch (e) {
          console.error("Polling error:", e);
        }
      }
    } catch (error) {
      console.error("Error during cloud push:", error);
      setToast({
        open: true,
        message: `${error?.message || error}`,
        severity: "warning",
      });
    } finally {
      setIconBtnLoading(false);
    }
  };

  // const notification = localStorage.getItem("pushNotifications");
  // const startDate = JSON.parse(notification)[0].startDate;
  // const date = new Date(2025, 1, 7, 23, 59);
  // console.log(date);

  // const handleDialogOpen = () => {
  //   setDialogOpen(true);
  // };

  // const handleDialogClose = () => {
  //   setDialogOpen(false);
  // };

  // const handleFormSubmit = () => {
  //   if (
  //     notificationData.name &&
  //     notificationData.image &&
  //     notificationData.description &&
  //     notificationData.date &&
  //     notificationData.time
  //   ) {
  //     console.log("Notification data:", notificationData);
  //     setDialogOpen(false);
  //   } else {
  //     alert("Please fill all the fields correctly.");
  //   }
  // };

  // const handleImageChange = (event) => {
  //   const { name, value } = event.target;
  //   setNotificationData((prevData) => ({
  //     ...prevData,
  //     [name]: value,
  //   }));
  // };

  return (
    <div
      style={{
        display: "grid",
        placeItems: "center",
        // borderBottom:"1px solid #ddd",
        // padding: "30px 15px 30px 15px",
      }}
    >
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          // borderRadius: "35px",
          background: "white",
          // width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
          justifyContent: "space-between",
          borderBottom: "1px solid #ddd",
        }}
      >
        <Container style={{ maxWidth: "100%" }}>
          <Toolbar
            disableGutters
            sx={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <div
              className={styled.header_logo_comp_container}
              onClick={goToHome}
            // onClick={() => navigate("/login")}
            >
              <img src={logo} alt="img" style={{ width: "80px" }}></img>
            </div>
            {!hideTabs && (
              <Box
                sx={{
                  flexGrow: 1,
                  display: { xs: "none", sm: "none", md: "flex" },
                  justifyContent: "center",
                  alignSelf: "center",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent={"space-between"}
                  alignItems={"center"}
                  gap={2}
                // className={styled.header_menu_box}
                >
                  {menuItems.map((item, index) => (
                    <div
                      key={index}
                      className={styled.header_menu_item}
                      style={{
                        borderBottom:
                          item.label === selectedTab ? "2px solid" : "",
                        // backgroundColor:
                        //   item.label === selectedTab ? "#4a90e2" : "#F6F6F6",
                        fontWeight: item.label === selectedTab ? "700" : "300",
                        color:
                          item.label === selectedTab ? "#4a90e2" : "#000000",
                      }}
                      onClick={() => handleNavigation(item)}
                    >
                      {item.label}
                    </div>
                  ))}
                </Stack>
              </Box>
            )}

            <Box
              sx={{
                flexGrow: 0,
                display: "none",
                // display: { xs: "flex", sm: "flex", md: "none" },
              }}
            >
              {!isLoginPage && (
                <IconButton
                  size="large"
                  aria-label="account of current user"
                  aria-controls="menu-appbar"
                  aria-haspopup="true"
                  onClick={handleOpenNavMenu}
                  // color="inherit"
                  color="#000000"
                >
                  <MenuIcon />
                </IconButton>
              )}
              <Menu
                id="menu-appbar"
                anchorEl={anchorElNav}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "left",
                }}
                keepMounted
                transformOrigin={{
                  vertical: "top",
                  horizontal: "left",
                }}
                open={Boolean(anchorElNav)}
                onClose={handleCloseNavMenu}
                sx={{
                  display: {
                    xs: "block",
                    md: "none",
                  },
                }}
                slotProps={{
                  paper: {
                    sx: {
                      width: "200px",
                    },
                  },
                }}
              >
                {window.localStorage.getItem("token") ? (
                  <div style={{ padding: "10px" }}>
                    <Typography color="primary">{getUserName}</Typography>
                    {/* <Divider sx={{ paddingY: "5px" }}></Divider> */}
                  </div>
                ) : (
                  ""
                )}

                {/* {menuItems.map((item, index) => (
                  <MenuItem key={index} onClick={handleCloseNavMenu}>
                    <Typography
                      sx={{ textAlign: "center" }}
                      color={item.label === selectedTab ? "primary" : ""}
                      onClick={() => handleNavigation(item)}
                    >
                      {item.label}
                    </Typography>
                  </MenuItem>
                ))} */}
                {currentUser.role === "admin" &&
                  settings.map((setting) => (
                    <MenuItem
                      key={setting.label}
                      onClick={handleCloseUserMenu}
                      sx={{
                        background:
                          location.pathname === setting.path ? "#CCCCCC" : "",
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{ display: "flex", justifyContent: "start" }}
                        onClick={() => handleNavigation(setting)}
                        color={
                          location.pathname === setting.path ? "primary" : ""
                        }
                      >
                        {/* {setting.icon} */}
                        {setting.label}
                      </Typography>
                    </MenuItem>
                  ))}
                {/* {window.localStorage.getItem("role") === "admin" && (
                  <Box sx={{ marginRight: "0px" }}>
                    <IconButton
                      size="large"
                      onClick={handleNotificationDialogOpen}
                      color="black"
                      sx={{ borderRadius: "0", padding: "6px 16px" }}
                    >
                      <Typography color="#000000">
                        Push Notifications
                      </Typography>
                    </IconButton>
                  </Box>
                )} */}
                {!window.localStorage.getItem("token") ? (
                  <div style={{ padding: "10px" }}>
                    <Button
                      variant="contained"
                      size="small"
                      color="primary"
                      onClick={() => navigate("/login")}
                    >
                      Login
                    </Button>
                  </div>
                ) : (
                  <div style={{ padding: "10px" }}>
                    {/* <Divider sx={{ marginBottom: "8px" }}></Divider> */}
                    <Tooltip title="Logout">
                      <Typography
                        component="div"
                        sx={{
                          cursor: "pointer",
                          // textTransform: "lowercase",
                          // "&:first-letter": {
                          //   textTransform: "uppercase",
                          // },
                          display: "flex",
                          justifyContent: "start",
                          alignItems: "center",
                        }}
                        color="primary"
                        onClick={() => handleLogOut()}
                      >
                        <LogoutOutlinedIcon sx={{ marginX: "5px" }} /> Logout
                      </Typography>
                    </Tooltip>
                  </div>
                )}
              </Menu>
            </Box>
            <Box
              sx={{
                flexGrow: 0,
                display: "flex",
                // display: { xs: "none", sm: "none", md: "flex" },
              }}
            >
              {/* login button */}
              {!window.localStorage.getItem("token") ? (
                <div className={styled.header_loginButtons_group}>
                  {isLoginPage ? (
                    ""
                  ) : (
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleOpenLoginPage}
                    >
                      Login
                    </Button>
                  )}
                  {/* <Button
                    variant="contained"
                    color="primary"
                    onClick={() => navigate("/signup")}
                  >
                    Login
                  </Button> */}
                </div>
              ) : (
                <div>
                  {!isLoginPage &&
                    (getUserRole === "teacher" ||
                      getUserRole === "admin" ||
                      getUserRole === "student") && (
                      <Box
                        sx={{ display: "flex", gap: 1, alignItems: "center" }}
                      >
                        {(getUserRole === "teacher" ||
                          getUserRole === "admin") && (
                            <>
                              <Tooltip title="Pull Data from Cloud">
                                <IconButton
                                  onClick={handleCloudPullAPI}
                                  type="icon"
                                  color="primary"
                                  disabled={isIconBtnLoading || !isOnline}
                                >
                                  <CloudDownloadIcon
                                    style={{ fontSize: "32px" }}
                                  />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Push Data to Cloud">
                                <IconButton
                                  onClick={handleCloudPushAPI}
                                  type="icon"
                                  color="primary"
                                  disabled={isIconBtnLoading || !isOnline}
                                >
                                  <CloudUploadIcon style={{ fontSize: "32px" }} />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}

                        <Box
                          display="flex"
                          flexDirection="column"
                          justifyContent="center"
                          alignItems="flex-end"
                          paddingRight="12px"
                        >
                          <Typography
                            color="#000"
                            fontSize="12px"
                            fontWeight="500"
                          >
                            {getUserName}
                          </Typography>
                          <Typography
                            color="#000"
                            fontSize="12px"
                            fontWeight="300"
                            textTransform="capitalize"
                          >
                            {getUserRole}
                          </Typography>
                        </Box>
                        <Typography
                          variant="h6"
                          component="div"
                          onClick={handleOpenUserMenu}
                          sx={{ display: "flex", alignItems: "center" }}
                        >
                          <Stack
                            direction="row"
                            spacing={2}
                            sx={{ cursor: "pointer" }}
                          >
                            <Avatar
                              alt={getUserName}
                              src="/"
                              style={{ backgroundColor: "#4a90e2" }}
                            />
                          </Stack>
                          {/* <Typography variant="h6" component="span" color="primary">
                      {getUserName}
                    </Typography> */}
                          {/* {anchorElUser ? (
                      <KeyboardArrowUpIcon color="black" />
                    ) : (
                      <KeyboardArrowDownIcon />
                    )} */}
                        </Typography>
                      </Box>
                    )}

                  <Menu
                    sx={{ mt: "45px" }}
                    id="menu-appbar"
                    anchorEl={anchorElUser}
                    anchorOrigin={{
                      vertical: "top",
                      horizontal: "right",
                    }}
                    keepMounted
                    transformOrigin={{
                      vertical: "top",
                      horizontal: "right",
                    }}
                    slotProps={{
                      paper: {
                        sx: {
                          minWidth: "190px",
                          borderRadius: "8px",
                          padding: "6px",
                        },
                      },
                    }}
                    open={Boolean(anchorElUser)}
                    onClose={handleCloseUserMenu}
                  >
                    {currentUser.role === "admin" && (
                      <div style={{ padding: "10px" }}>
                        <Typography color="primary" fontWeight="500">
                          {getUserName}
                        </Typography>
                        <Divider sx={{ paddingY: "5px" }}></Divider>
                      </div>
                    )}

                    {currentUser.role === "admin" &&
                      settings.map((setting) => (
                        <MenuItem
                          key={setting.label}
                          onClick={handleCloseUserMenu}
                          sx={{
                            background:
                              location.pathname === setting.path
                                ? "#CCCCCC"
                                : "",
                          }}
                        >
                          <Typography
                            variant="subtitle1"
                            component="div"
                            fontWeight="500"
                            sx={{ display: "flex", justifyContent: "start" }}
                            onClick={() => handleNavigation(setting)}
                            color={
                              location.pathname === setting.path
                                ? "primary"
                                : ""
                            }
                          >
                            {setting.icon} {setting.label}
                          </Typography>
                        </MenuItem>
                      ))}
                    {/* {window.localStorage.getItem("role") === "admin" && (
                      <Box sx={{ marginRight: "0px" }}>
                        <IconButton
                          size="large"
                          onClick={handleNotificationDialogOpen}
                          color="black"
                          sx={{ borderRadius: "0", padding: "6px 16px" }}
                        >
                          <NotificationAddIcon
                            sx={{ marginRight: "6px", color: "#212121" }}
                          />{" "}
                          <Typography color="#000000" fontWeight="500">
                            Push Notifications
                          </Typography>
                        </IconButton>
                      </Box>
                    )} */}
                    <Box sx={{ paddingX: "5px" }}>
                      {currentUser.role === "student" && (
                        <div>
                          {/* <Typography
                            fontSize="14px"
                            fontWeight="600"
                            color="dark"
                          >
                            {getUserName}
                          </Typography> */}
                          {/* <Divider sx={{ marginY: "5px" }}></Divider> */}
                          <Box
                            sx={{
                              "&:hover": {
                                background: "#f7f7f7",
                              },
                              padding: "5px",
                            }}
                          >
                            <Tooltip>
                              <Typography
                                sx={{
                                  cursor: "pointer",
                                  textTransform: "none",
                                  "&:first-letter": {
                                    textTransform: "uppercase",
                                  },
                                  display: "flex",
                                  justifyContent: "start",
                                  alignItems: "center",
                                  fontWeight: "500",
                                }}
                                color="dark"
                                onClick={() => handleMyDashboard()}
                              >
                                <Box
                                  sx={{
                                    marginX: "5px",
                                    marginTop: "5px",
                                    marginRight: "10px",
                                    paddingLeft: "3px",
                                  }}
                                >
                                  <svg
                                    width="17"
                                    height="19"
                                    viewBox="0 0 17 19"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="8.49993"
                                      cy="4.71429"
                                      r="3.96429"
                                      stroke="black"
                                      strokeWidth="1.5"
                                    />
                                    <path
                                      d="M15.7858 18C15.7858 14.6863 12.5239 12 8.50007 12C4.47628 12 1.21436 14.6863 1.21436 18"
                                      stroke="black"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                </Box>{" "}
                                My Dashboard
                              </Typography>
                            </Tooltip>
                          </Box>
                          <Box
                            sx={{
                              "&:hover": {
                                background: "#f7f7f7",
                              },
                              padding: "8px",
                            }}
                          >
                            <Tooltip>
                              <Typography
                                sx={{
                                  cursor: "pointer",
                                  textTransform: "none",
                                  "&:first-letter": {
                                    textTransform: "uppercase",
                                  },
                                  display: "flex",
                                  justifyContent: "start",
                                  alignItems: "center",
                                  fontWeight: "500",
                                }}
                                color="dark"
                                onClick={() =>
                                  navigate("/student/user-details")
                                }
                              >
                                <Box
                                  sx={{
                                    marginX: "5px",
                                    marginTop: "5px",
                                    marginRight: "10px",
                                  }}
                                >
                                  <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M2.20228 14.7077C2.02655 14.7297 1.85083 14.6416 1.76297 14.4875L2.20228 14.7077ZM2.20228 14.7077C2.35604 14.6856 2.46586 14.6856 2.57569 14.6856M2.20228 14.7077L2.57569 14.6856M2.57569 14.6856C4.0913 14.6856 5.32137 15.9183 5.32137 17.4151M2.57569 14.6856L5.32137 17.4151M5.32137 17.4151C5.32137 17.5252 5.32137 17.6573 5.2994 17.7893L5.32137 17.4151ZM18.6246 11.8742L18.6197 11.8677L18.6138 11.862C18.1072 11.3755 17.8318 10.6975 17.8318 9.99708C17.8318 9.29787 18.1064 8.6407 18.6153 8.13066C18.6837 8.06213 18.7513 8.00839 18.8363 7.94081C18.8537 7.92704 18.8717 7.9127 18.8906 7.89754C19.0846 7.75706 19.1316 7.51292 19.0809 7.30942L19.0809 7.30942L19.0803 7.30709C18.9022 6.66013 18.6354 6.03681 18.3251 5.4593L18.3251 5.45929L18.3239 5.4571C18.2161 5.26798 18.0012 5.16024 17.7853 5.18727L17.7835 5.18752C17.6373 5.20846 17.5334 5.20852 17.4243 5.20852C15.9636 5.20852 14.7786 4.0203 14.7786 2.57903C14.7786 2.46801 14.7788 2.34395 14.7992 2.22124L14.7993 2.22125L14.7998 2.21721C14.8268 2.00118 14.7195 1.78594 14.5306 1.67781L14.5307 1.67778L14.5284 1.67658C13.9521 1.36561 13.3301 1.09828 12.6845 0.919795L12.6845 0.919767L12.6821 0.919178C12.4696 0.865935 12.2324 0.944322 12.0977 1.10633L12.0977 1.10631L12.0964 1.10788C12.0073 1.21947 11.9239 1.3238 11.8629 1.38505C11.3535 1.87385 10.6974 2.14885 10 2.14885C9.301 2.14885 8.62379 1.87277 8.13783 1.38578C8.06944 1.31726 8.01582 1.2495 7.94838 1.16432C7.93464 1.14695 7.92032 1.12886 7.90519 1.10989C7.765 0.915552 7.5212 0.86824 7.31788 0.919178L7.31785 0.919026L7.31249 0.920692C6.671 1.1202 6.0497 1.36462 5.47157 1.67658L5.47155 1.67656L5.46936 1.67781C5.28054 1.78594 5.17322 2.00118 5.20017 2.21721L5.20016 2.21721L5.2004 2.21894C5.22131 2.36559 5.22137 2.46968 5.22137 2.57903C5.22137 4.04179 4.03693 5.20852 2.57569 5.20852C2.4649 5.20852 2.34115 5.20832 2.21875 5.18788L2.21877 5.1878L2.21471 5.18729C1.9988 5.16024 1.78394 5.26798 1.6761 5.4571L1.67607 5.45708L1.67488 5.4593C1.36457 6.03681 1.09782 6.66013 0.919732 7.30709L0.919704 7.30708L0.91912 7.30942C0.868152 7.51373 0.915819 7.759 1.1117 7.89921L1.11167 7.89925L1.11435 7.90104C1.23736 7.98323 1.31936 8.06522 1.38467 8.13066L1.3854 8.13139C2.42137 9.14837 2.42243 10.8235 1.38467 11.8635C1.31629 11.932 1.24869 11.9858 1.16369 12.0533C1.14636 12.0671 1.12831 12.0815 1.10938 12.0966C0.915443 12.2371 0.868354 12.4812 0.91912 12.6847L0.918968 12.6848L0.920622 12.6901C1.1197 13.3329 1.36359 13.9555 1.67488 14.5349L1.67485 14.5349L1.6761 14.5371C1.78394 14.7262 1.9988 14.8339 2.21471 14.8069L2.21471 14.8069L2.21645 14.8066C2.36274 14.7857 2.46657 14.7856 2.57569 14.7856C4.0364 14.7856 5.22137 15.9739 5.22137 17.4151C5.22137 17.5262 5.22117 17.6502 5.20076 17.7729L5.20068 17.7729L5.20017 17.777C5.17322 17.993 5.28054 18.2082 5.46936 18.3164L5.47157 18.3176C6.04787 18.6286 6.66991 18.8959 7.31553 19.0744L7.31788 19.075C7.5212 19.1259 7.765 19.0786 7.90518 18.8843C7.99365 18.7735 8.07648 18.67 8.13707 18.6091C8.64643 18.1203 9.30256 17.8453 10 17.8453C10.699 17.8453 11.3762 18.1214 11.8622 18.6084C11.9306 18.6769 11.9842 18.7447 12.0516 18.8299C12.0659 18.8479 12.0807 18.8666 12.0964 18.8863C12.2018 19.0182 12.3615 19.1 12.526 19.1L12.5309 19.1C12.5709 19.1001 12.6319 19.1001 12.6944 19.0713C13.3335 18.8722 13.9524 18.6284 14.5284 18.3176L14.5284 18.3176L14.5306 18.3164C14.7195 18.2082 14.8268 17.993 14.7998 17.777L14.7996 17.7752C14.7787 17.6286 14.7786 17.5245 14.7786 17.4151C14.7786 15.9524 15.9631 14.7856 17.4243 14.7856C17.5351 14.7856 17.6588 14.7858 17.7812 14.8063L17.7812 14.8064L17.7853 14.8069C18.0012 14.8339 18.2161 14.7262 18.3239 14.5371L18.3251 14.5349C18.6354 13.9574 18.9022 13.334 19.0803 12.6871L19.0809 12.6847C19.1316 12.4812 19.0845 12.2371 18.8906 12.0966C18.8601 12.0722 18.8245 12.0457 18.7922 12.0216C18.7697 12.0047 18.7488 11.9891 18.7323 11.9763C18.6847 11.9393 18.6494 11.9073 18.6246 11.8742ZM2.09789 7.35159L2.09734 7.35104L2.01012 7.26363C2.12914 6.93157 2.26567 6.59936 2.41973 6.26699H2.55372C4.60761 6.26699 6.27802 4.59353 6.27802 2.55702V2.42093C6.59137 2.26702 6.92246 2.13045 7.27137 2.01129L7.35926 2.09937C8.05894 2.80054 8.98499 3.18531 9.97803 3.18531C10.9711 3.18531 11.8971 2.80054 12.5968 2.09937L12.6839 2.01213C13.0151 2.13138 13.3465 2.26815 13.6781 2.42249V2.55702C13.6781 4.61594 15.3489 6.26699 17.4023 6.26699H17.5379C17.6915 6.58111 17.8279 6.91302 17.9468 7.2628L17.8587 7.35104C17.1591 8.0522 16.7752 8.98012 16.7752 9.97507C16.7752 10.97 17.1591 11.8979 17.8587 12.5991L17.9475 12.6881C17.8285 13.0564 17.692 13.3901 17.5379 13.7052H17.4023C15.3485 13.7052 13.6781 15.3786 13.6781 17.4151V17.5512C13.3647 17.7051 13.0336 17.8417 12.6847 17.9609L12.5968 17.8728C11.8971 17.1716 10.9711 16.7868 9.97803 16.7868C8.98499 16.7868 8.05894 17.1716 7.35926 17.8728L7.27221 17.96C6.94097 17.8408 6.60957 17.704 6.27802 17.5497V17.4151C6.27802 15.3562 4.60721 13.7052 2.55372 13.7052H2.41817C2.26453 13.391 2.12822 13.0591 2.00928 12.7094L2.09734 12.6211C3.54238 11.173 3.5416 8.82097 2.09789 7.35159ZM10 4.65822C7.0671 4.65822 4.67223 7.05848 4.67223 9.99708C4.67223 12.9357 7.0671 15.3359 10 15.3359C12.9329 15.3359 15.3278 12.9357 15.3278 9.99708C15.3278 7.05848 12.9329 4.65822 10 4.65822ZM10 14.2555C7.6612 14.2555 5.75085 12.3414 5.75085 9.99708C5.75085 7.6528 7.6612 5.7387 10 5.7387C12.3388 5.7387 14.2492 7.6528 14.2492 9.99708C14.2492 12.3414 12.3388 14.2555 10 14.2555Z"
                                      fill="black"
                                      stroke="black"
                                      strokeWidth="0.2"
                                    />
                                  </svg>
                                </Box>{" "}
                                User Details
                              </Typography>
                            </Tooltip>
                          </Box>
                        </div>
                      )}
                      {currentUser.role === "teacher" && (
                        <div>
                          {/* <Typography
                            fontSize="14px"
                            fontWeight="600"
                            color="dark"
                          >
                            {getUserName}
                          </Typography>
                          <Divider sx={{ marginY: "5px" }}></Divider> */}
                          <Box
                            sx={{
                              "&:hover": {
                                background: "#f7f7f7",
                              },
                              padding: "5px",
                            }}
                          >
                            <Tooltip>
                              <Typography
                                sx={{
                                  cursor: "pointer",
                                  textTransform: "none",
                                  "&:first-letter": {
                                    textTransform: "uppercase",
                                  },
                                  display: "flex",
                                  justifyContent: "start",
                                  alignItems: "center",
                                  fontWeight: "500",
                                }}
                                color="dark"
                                onClick={() => handleTeacherDashboard()}
                              >
                                <Box
                                  sx={{
                                    marginX: "5px",
                                    marginTop: "5px",
                                    marginRight: "10px",
                                    paddingLeft: "3px",
                                  }}
                                >
                                  <svg
                                    width="17"
                                    height="19"
                                    viewBox="0 0 17 19"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="8.49993"
                                      cy="4.71429"
                                      r="3.96429"
                                      stroke="black"
                                      strokeWidth="1.5"
                                    />
                                    <path
                                      d="M15.7858 18C15.7858 14.6863 12.5239 12 8.50007 12C4.47628 12 1.21436 14.6863 1.21436 18"
                                      stroke="black"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                </Box>{" "}
                                My Dashboard
                              </Typography>
                            </Tooltip>
                          </Box>
                          <Box
                            sx={{
                              "&:hover": {
                                background: "#f7f7f7",
                              },
                              padding: "10px",
                            }}
                          >
                            <Tooltip>
                              <Typography
                                sx={{
                                  cursor: "pointer",
                                  textTransform: "none",
                                  "&:first-letter": {
                                    textTransform: "uppercase",
                                  },
                                  display: "flex",
                                  justifyContent: "start",
                                  alignItems: "center",
                                  fontWeight: "500",
                                }}
                                color="dark"
                                onClick={() =>
                                  navigate("/teacher/user-details")
                                }
                              >
                                <Box
                                  sx={{
                                    marginX: "5px",
                                    marginTop: "5px",
                                    marginRight: "10px",
                                  }}
                                >
                                  <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M2.20228 14.7077C2.02655 14.7297 1.85083 14.6416 1.76297 14.4875L2.20228 14.7077ZM2.20228 14.7077C2.35604 14.6856 2.46586 14.6856 2.57569 14.6856M2.20228 14.7077L2.57569 14.6856M2.57569 14.6856C4.0913 14.6856 5.32137 15.9183 5.32137 17.4151M2.57569 14.6856L5.32137 17.4151M5.32137 17.4151C5.32137 17.5252 5.32137 17.6573 5.2994 17.7893L5.32137 17.4151ZM18.6246 11.8742L18.6197 11.8677L18.6138 11.862C18.1072 11.3755 17.8318 10.6975 17.8318 9.99708C17.8318 9.29787 18.1064 8.6407 18.6153 8.13066C18.6837 8.06213 18.7513 8.00839 18.8363 7.94081C18.8537 7.92704 18.8717 7.9127 18.8906 7.89754C19.0846 7.75706 19.1316 7.51292 19.0809 7.30942L19.0809 7.30942L19.0803 7.30709C18.9022 6.66013 18.6354 6.03681 18.3251 5.4593L18.3251 5.45929L18.3239 5.4571C18.2161 5.26798 18.0012 5.16024 17.7853 5.18727L17.7835 5.18752C17.6373 5.20846 17.5334 5.20852 17.4243 5.20852C15.9636 5.20852 14.7786 4.0203 14.7786 2.57903C14.7786 2.46801 14.7788 2.34395 14.7992 2.22124L14.7993 2.22125L14.7998 2.21721C14.8268 2.00118 14.7195 1.78594 14.5306 1.67781L14.5307 1.67778L14.5284 1.67658C13.9521 1.36561 13.3301 1.09828 12.6845 0.919795L12.6845 0.919767L12.6821 0.919178C12.4696 0.865935 12.2324 0.944322 12.0977 1.10633L12.0977 1.10631L12.0964 1.10788C12.0073 1.21947 11.9239 1.3238 11.8629 1.38505C11.3535 1.87385 10.6974 2.14885 10 2.14885C9.301 2.14885 8.62379 1.87277 8.13783 1.38578C8.06944 1.31726 8.01582 1.2495 7.94838 1.16432C7.93464 1.14695 7.92032 1.12886 7.90519 1.10989C7.765 0.915552 7.5212 0.86824 7.31788 0.919178L7.31785 0.919026L7.31249 0.920692C6.671 1.1202 6.0497 1.36462 5.47157 1.67658L5.47155 1.67656L5.46936 1.67781C5.28054 1.78594 5.17322 2.00118 5.20017 2.21721L5.20016 2.21721L5.2004 2.21894C5.22131 2.36559 5.22137 2.46968 5.22137 2.57903C5.22137 4.04179 4.03693 5.20852 2.57569 5.20852C2.4649 5.20852 2.34115 5.20832 2.21875 5.18788L2.21877 5.1878L2.21471 5.18729C1.9988 5.16024 1.78394 5.26798 1.6761 5.4571L1.67607 5.45708L1.67488 5.4593C1.36457 6.03681 1.09782 6.66013 0.919732 7.30709L0.919704 7.30708L0.91912 7.30942C0.868152 7.51373 0.915819 7.759 1.1117 7.89921L1.11167 7.89925L1.11435 7.90104C1.23736 7.98323 1.31936 8.06522 1.38467 8.13066L1.3854 8.13139C2.42137 9.14837 2.42243 10.8235 1.38467 11.8635C1.31629 11.932 1.24869 11.9858 1.16369 12.0533C1.14636 12.0671 1.12831 12.0815 1.10938 12.0966C0.915443 12.2371 0.868354 12.4812 0.91912 12.6847L0.918968 12.6848L0.920622 12.6901C1.1197 13.3329 1.36359 13.9555 1.67488 14.5349L1.67485 14.5349L1.6761 14.5371C1.78394 14.7262 1.9988 14.8339 2.21471 14.8069L2.21471 14.8069L2.21645 14.8066C2.36274 14.7857 2.46657 14.7856 2.57569 14.7856C4.0364 14.7856 5.22137 15.9739 5.22137 17.4151C5.22137 17.5262 5.22117 17.6502 5.20076 17.7729L5.20068 17.7729L5.20017 17.777C5.17322 17.993 5.28054 18.2082 5.46936 18.3164L5.47157 18.3176C6.04787 18.6286 6.66991 18.8959 7.31553 19.0744L7.31788 19.075C7.5212 19.1259 7.765 19.0786 7.90518 18.8843C7.99365 18.7735 8.07648 18.67 8.13707 18.6091C8.64643 18.1203 9.30256 17.8453 10 17.8453C10.699 17.8453 11.3762 18.1214 11.8622 18.6084C11.9306 18.6769 11.9842 18.7447 12.0516 18.8299C12.0659 18.8479 12.0807 18.8666 12.0964 18.8863C12.2018 19.0182 12.3615 19.1 12.526 19.1L12.5309 19.1C12.5709 19.1001 12.6319 19.1001 12.6944 19.0713C13.3335 18.8722 13.9524 18.6284 14.5284 18.3176L14.5284 18.3176L14.5306 18.3164C14.7195 18.2082 14.8268 17.993 14.7998 17.777L14.7996 17.7752C14.7787 17.6286 14.7786 17.5245 14.7786 17.4151C14.7786 15.9524 15.9631 14.7856 17.4243 14.7856C17.5351 14.7856 17.6588 14.7858 17.7812 14.8063L17.7812 14.8064L17.7853 14.8069C18.0012 14.8339 18.2161 14.7262 18.3239 14.5371L18.3251 14.5349C18.6354 13.9574 18.9022 13.334 19.0803 12.6871L19.0809 12.6847C19.1316 12.4812 19.0845 12.2371 18.8906 12.0966C18.8601 12.0722 18.8245 12.0457 18.7922 12.0216C18.7697 12.0047 18.7488 11.9891 18.7323 11.9763C18.6847 11.9393 18.6494 11.9073 18.6246 11.8742ZM2.09789 7.35159L2.09734 7.35104L2.01012 7.26363C2.12914 6.93157 2.26567 6.59936 2.41973 6.26699H2.55372C4.60761 6.26699 6.27802 4.59353 6.27802 2.55702V2.42093C6.59137 2.26702 6.92246 2.13045 7.27137 2.01129L7.35926 2.09937C8.05894 2.80054 8.98499 3.18531 9.97803 3.18531C10.9711 3.18531 11.8971 2.80054 12.5968 2.09937L12.6839 2.01213C13.0151 2.13138 13.3465 2.26815 13.6781 2.42249V2.55702C13.6781 4.61594 15.3489 6.26699 17.4023 6.26699H17.5379C17.6915 6.58111 17.8279 6.91302 17.9468 7.2628L17.8587 7.35104C17.1591 8.0522 16.7752 8.98012 16.7752 9.97507C16.7752 10.97 17.1591 11.8979 17.8587 12.5991L17.9475 12.6881C17.8285 13.0564 17.692 13.3901 17.5379 13.7052H17.4023C15.3485 13.7052 13.6781 15.3786 13.6781 17.4151V17.5512C13.3647 17.7051 13.0336 17.8417 12.6847 17.9609L12.5968 17.8728C11.8971 17.1716 10.9711 16.7868 9.97803 16.7868C8.98499 16.7868 8.05894 17.1716 7.35926 17.8728L7.27221 17.96C6.94097 17.8408 6.60957 17.704 6.27802 17.5497V17.4151C6.27802 15.3562 4.60721 13.7052 2.55372 13.7052H2.41817C2.26453 13.391 2.12822 13.0591 2.00928 12.7094L2.09734 12.6211C3.54238 11.173 3.5416 8.82097 2.09789 7.35159ZM10 4.65822C7.0671 4.65822 4.67223 7.05848 4.67223 9.99708C4.67223 12.9357 7.0671 15.3359 10 15.3359C12.9329 15.3359 15.3278 12.9357 15.3278 9.99708C15.3278 7.05848 12.9329 4.65822 10 4.65822ZM10 14.2555C7.6612 14.2555 5.75085 12.3414 5.75085 9.99708C5.75085 7.6528 7.6612 5.7387 10 5.7387C12.3388 5.7387 14.2492 7.6528 14.2492 9.99708C14.2492 12.3414 12.3388 14.2555 10 14.2555Z"
                                      fill="black"
                                      stroke="black"
                                      strokeWidth="0.2"
                                    />
                                  </svg>
                                </Box>{" "}
                                User Details
                              </Typography>
                            </Tooltip>
                          </Box>
                        </div>
                      )}
                      <Divider sx={{ marginY: "5px" }}></Divider>
                      <Box
                        sx={{
                          "&:hover": {
                            background: "#f7f7f7",
                          },
                          padding: "10px",
                        }}
                      >
                        <Tooltip>
                          <Typography
                            sx={{
                              cursor: "pointer",
                              textTransform: "none",
                              fontWeight: "500",
                              "&:first-letter": {
                                textTransform: "uppercase",
                              },
                              display: "flex",
                              justifyContent: "start",
                              alignItems: "center",
                            }}
                            color="primary"
                            onClick={() => handleLogOut()}
                          >
                            <LogoutOutlinedIcon sx={{ marginX: "5px" }} />{" "}
                            Logout
                          </Typography>
                        </Tooltip>
                      </Box>
                    </Box>
                  </Menu>
                </div>
              )}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
      <Dialog
        open={openNotificationDialog}
        onClose={handleNotificationDialogClose}
        fullWidth
      >
        <DialogTitle>Send Push Notification</DialogTitle>
        <DialogContent sx={{ paddingBottom: "10px" }}>
          {/* <TextField
            label="Name"
            fullWidth
            variant="outlined"
            value={notificationName}
            onChange={(e) => setNotificationName(e.target.value)}
            margin="normal"
          /> */}
          <TextField
            label="Description"
            placeholder="Type the text for announcement bar..."
            autoComplete="off"
            fullWidth
            variant="outlined"
            value={notificationDescription}
            onChange={(e) => setNotificationDescription(e.target.value)}
            margin="normal"
          />
          <Box marginTop={1}>
            <Typography>Upload Image or GIF</Typography>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{
                cursor: "pointer",
                margin: "4px 0 10px 0",
                width: "100%",
                border: "1px solid #919191",
                borderRadius: "6px",
                padding: "4px",
              }}
            />
          </Box>
          <Box display="flex" gap={4}>
            <TextField
              type="date"
              label="From Date"
              required
              fullWidth
              variant="outlined"
              value={notificationDate}
              // onChange={(e) => setNotificationDate(e.target.value)}
              onChange={handleNotificationDateChange}
              margin="normal"
              error={!!notificationDateError}
              helperText={notificationDateError}
              slotProps={{
                input: {
                  // min: new Date().toISOString().split("T")[0],
                  min: today,
                },
                inputLabel: {
                  shrink: true,
                },
              }}
            />
            <TextField
              type="date"
              label="End Date"
              fullWidth
              required
              variant="outlined"
              value={endNotificationDate}
              // onChange={(e) => setEndNotificationDate(e.target.value)}
              onChange={handleEndNotificationDateChange}
              margin="normal"
              error={!!endNotificationDateError}
              helperText={endNotificationDateError}
              slotProps={{
                input: {
                  // min: new Date().toISOString().split("T")[1],
                  min: today,
                },
                inputLabel: {
                  shrink: true,
                },
              }}
            />
          </Box>
          {/* <Box display="flex" justifyContent="space-between">
            <TextField
              type="time"
              // label="Time"
              variant="outlined"
              value={notificationTime}
              onChange={(e) => setNotificationTime(e.target.value)}
              margin="normal"
              slotProps={{
                input: {
                  min: new Date().toTimeString().split(" ")[0],
                },
              }}
            />
            <TextField
              type="time"
              // label="Time"
              variant="outlined"
              value={endNotificationTime}
              onChange={(e) => setEndNotificationTime(e.target.value)}
              margin="normal"
              slotProps={{
                input: {
                  min: new Date().toTimeString().split(" ")[0],
                },
              }}
            />
          </Box> */}
        </DialogContent>
        <DialogActions>
          <Box margin="0 10px 5px 0" gap={2} display="flex">
            <Box>
              <Button
                onClick={handleNotificationDialogClose}
                variant="outlined"
              >
                Cancel
              </Button>
            </Box>
            <Box>
              <Button
                onClick={handleNotificationSubmit}
                variant="contained"
                disabled={
                  notificationDateError ||
                  !notificationDate ||
                  !endNotificationDate ||
                  endNotificationDateError
                }
              >
                Submit
              </Button>
            </Box>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Snackbar for success */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
      // anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="success"
          variant="filled"
        >
          { }
        </Alert>
      </Snackbar>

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
    </div>
  );
}
export default HeaderComponent;
