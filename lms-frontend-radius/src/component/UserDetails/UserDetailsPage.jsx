import React, { useEffect, useState } from "react";
import HeaderComponent from "../header/HeaderComponent";
import FooterComponent from "../footer/FooterComponent";
import style from "./UserDetails.module.css";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import {
  Alert,
  Box,
  Snackbar,
  TextField,
  Typography,
  Button,
  Avatar,
  Switch,
  Tabs,
  Tab,
  IconButton,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import {
  getMyAccountApi,
  updateMyAccountApi,
} from "../../service/services/loginApi";
import { getCurrentUser } from "../../utils/getCurrentUser";
import { useSchoolStatus } from "../../hooks/useSchoolStatus";
import ViewOnlyInfo from "../cloudComponents/ViewOnlyInfo";

const FIELD_LABELS = {
  firstName: "First Name",
  lastName: "Last Name",
  email: "Email",
  mobileNumber: "Mobile Number",
};

const UserDetailsPage = () => {
  const currentUser = getCurrentUser();

  const [image, setImage] = useState(null);
  const [selectedTab, setSelectedTab] = useState(0);
  const [userDetails, setUserDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobileNumber: "",
  });

  const [editMode, setEditMode] = useState({
    firstName: false,
    lastName: false,
    mobileNumber: false,
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  // Saving before that could remove a phone number that was not shown yet
  const [loaded, setLoaded] = useState(false);
  const { viewOnly, showViewOnlyInfo } = useSchoolStatus();
  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [passwordErrors, setPasswordErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const emailId = currentUser.email;
  const firstName = currentUser.first_name;
  const lastName = currentUser.last_name;

  useEffect(() => {
    setUserDetails({
      firstName: firstName,
      lastName: lastName,
      email: emailId,
      mobileNumber: "",
    });
    window.scrollTo(0, 0);

    getMyAccountApi()
      .then((account) => {
        if (!account) throw new Error("No account returned");
        setUserDetails({
          firstName: account.first_name,
          lastName: account.last_name,
          email: account.email,
          mobileNumber: account.phone_number || "",
        });
        setLoaded(true);
      })
      .catch((error) => {
        console.error("Error loading user details:", error);
        setMessage({ severity: "error", text: "Could not load your details" });
      });
  }, []);

  const handleTogglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleCurrentPassword = (e) => {
    setCurrentPassword(e.target.value);
  };

  const handleNewPassword = (e) => {
    setNewPassword(e.target.value);
  };

  const handlConfirmPassword = (e) => {
    setConfirmPassword(e.target.value);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageDelete = () => {
    setImage(null);
  };

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
    const sectionId = ["basic-details", "password", "email-notifications"][
      newValue
    ];
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };
  const toggleEditMode = (field) => {
    setEditMode((prev) => ({ ...prev, [field]: !prev[field] }));
  };
  const handleInputChange = (field, value) => {
    setUserDetails((prev) => ({ ...prev, [field]: value }));
  };

  // const handleFormSubmit = (e) => {
  //   e.preventDefault();
  //   if (newPassword === confirmPassword) {
  //     // console.log(currentPassword, confirmPassword, "Passwords are Same");
  //     setError("");
  //   } else {
  //     setError("Passwords do not match");
  //   }
  // };

  const save = async (input, successText) => {
    setSaving(true);
    try {
      await updateMyAccountApi(input);
      setMessage({ severity: "success", text: successText });
      return true;
    } catch (error) {
      setMessage({ severity: "error", text: error.message });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const errors = {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    };

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    let isValid = true;

    if (!currentPassword) {
      errors.currentPassword = "Enter the password";
      isValid = false;
    }

    if (!newPassword) {
      errors.newPassword = "Enter the password";
      isValid = false;
    } else if (!passwordRegex.test(newPassword)) {
      errors.newPassword =
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character";
      isValid = false;
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Enter the password";
      isValid = false;
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setPasswordErrors(errors);

    if (!isValid) return;

    const saved = await save(
      { current_password: currentPassword, new_password: newPassword },
      "Password changed"
    );
    if (saved) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleSaveDetailsButton = async () => {
    if (!userDetails.firstName?.trim()) {
      setMessage({ severity: "error", text: "First name is required" });
      return;
    }
    const phoneNumber = userDetails.mobileNumber.trim();
    if (phoneNumber && !/^[6-9]\d{9}$/.test(phoneNumber)) {
      setMessage({
        severity: "error",
        text: "Please enter a valid 10-digit phone number",
      });
      return;
    }
    const saved = await save(
      {
        first_name: userDetails.firstName,
        last_name: userDetails.lastName || "",
        phone_number: phoneNumber,
      },
      "Details saved"
    );
    if (saved) {
      setEditMode({ firstName: false, lastName: false, mobileNumber: false });
    }
  };

  return (
    <>
      <div>
        <HeaderComponent selectedTab={""} hideTabs={false} />
      </div>
      <Box
        sx={{
          maxWidth: "1600px",
          width: "100%",
          margin: "0 auto",
          padding: { xs: "10px", sm: "20px" },
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            paddingLeft: { xs: "10px", sm: "60px" },
            gap: "10px",
          }}
        >
          <Typography
            variant="h4"
            fontWeight="500"
            sx={{ fontSize: { xs: "1.5rem", sm: "2rem" } }}
          >
            Account Settings
          </Typography>

          {/* <Typography sx={{ fontSize: { xs: "0.875rem", sm: "1rem" } }}>
            Last update 3:55pm 21 Sept 2024
          </Typography> */}
        </div>

        {showViewOnlyInfo && <ViewOnlyInfo />}

        <Tabs
          value={selectedTab}
          onChange={handleTabChange}
          centered
          style={{
            marginBottom: "20px",
            display: "flex",
            justifyContent: "space-around",
            gap: { xs: "10px", sm: "50px" },
          }}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="Basic Details" />
          <Tab label="Reset Password" />
          {/* <Tab label="Email Notifications" /> */}
        </Tabs>

        <div id="basic-details" className={style.maincontainer}>
          <div className={style.BasicDetails}>
            <Typography
              variant="h4"
              fontWeight="500"
              style={{
                textAlign: "left",
                marginBottom: "10px",
                marginLeft: "20px",
              }}
            >
              Basic Details
            </Typography>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                padding: { xs: "0 20px", sm: "0 400px" },
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "20px",
                  marginBottom: "20px",
                }}
              >
                <div className={style.imageContainer}>
                  <Avatar
                    src={image}
                    alt="Profile"
                    sx={{ width: 150, height: 150, margin: "0 auto" }}
                  />
                </div>
                <div>
                  <input
                    accept="image/*"
                    type="file"
                    id="upload-image"
                    style={{ display: "none" }}
                    onChange={handleImageUpload}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    marginTop: "20px",
                  }}
                >
                  <label htmlFor="upload-image">
                    <Button
                      variant="contained"
                      component="span"
                      startIcon={<CloudUploadIcon />}
                    >
                      Upload
                    </Button>
                  </label>
                  {image && (
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<DeleteIcon />}
                      onClick={handleImageDelete}
                      style={{ marginLeft: "10px" }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
              <div className={style.PasswordAlignment}>
                {Object.entries(userDetails).map(([key, value]) => (
                  <div
                    key={key}
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      gap: "10px",
                      marginBottom: "20px",
                      width: "100%",
                      maxWidth: "800px",
                    }}
                  >
                    <TextField
                      variant="outlined"
                      fullWidth
                      value={value}
                      onChange={(e) => handleInputChange(key, e.target.value)}
                      disabled={!editMode[key]}
                      label={FIELD_LABELS[key]}
                    />
                    {/* The email cannot be changed here */}
                    <IconButton
                      onClick={() => toggleEditMode(key)}
                      disabled={viewOnly || !(key in editMode)}
                      aria-label={`Edit ${FIELD_LABELS[key]}`}
                    >
                      {editMode[key] ? <SaveIcon /> : <EditIcon />}
                    </IconButton>
                  </div>
                ))}
              </div>

              <Button
                variant="contained"
                color="primary"
                onClick={() => handleSaveDetailsButton()}
                disabled={saving || viewOnly || !loaded}
                sx={{
                  width: "100%",
                  height: "50px",
                  fontSize: "1rem",
                  marginTop: "20px",
                  maxWidth: "800px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center", // Centers items vertically
                  alignItems: "center", // Centers items horizontally
                  gap: "10px",
                  margin: "0 auto",
                }}
              >
                Save
              </Button>
            </div>
          </div>
        </div>

        <div id="password" className={style.maincontainer}>
          <div className={style.BasicDetails}>
            <Typography
              variant="h4"
              fontWeight="500"
              style={{
                marginBottom: "10px",
                marginLeft: "20px",
              }}
            >
              Reset Password
            </Typography>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "30px",
                padding: { xs: "0 20px", sm: "0 400px" },
                width: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: "100%",
                  maxWidth: "800px",
                  gap: "10px",
                  margin: "0 auto",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "left",
                    alignItems: "flex-start",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{ textAlign: "left", marginBottom: "5px" }}
                  >
                    Current Password
                  </Typography>
                </div>
                <TextField
                  sx={{ width: "100%" }}
                  variant="outlined"
                  autoComplete="off"
                  placeholder="Enter Current Password"
                  type={showPasswords.currentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={handleCurrentPassword}
                  error={!!passwordErrors.currentPassword}
                  helperText={passwordErrors.currentPassword}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <IconButton
                          onClick={() =>
                            handleTogglePasswordVisibility("currentPassword")
                          }
                        >
                          {showPasswords.currentPassword ? (
                            <Visibility />
                          ) : (
                            <VisibilityOff />
                          )}
                        </IconButton>
                      ),
                    },
                  }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: "100%",
                  maxWidth: "800px",
                  gap: "10px",
                  margin: "0 auto",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "left",
                    alignItems: "flex-start",
                  }}
                >
                  <Typography variant="h6">New Password</Typography>
                </div>

                <TextField
                  sx={{ width: "100%" }}
                  variant="outlined"
                  placeholder="Enter New Password"
                  type={showPasswords.newPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={handleNewPassword}
                  error={!!passwordErrors.newPassword}
                  helperText={passwordErrors.newPassword}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <IconButton
                          onClick={() =>
                            handleTogglePasswordVisibility("newPassword")
                          }
                        >
                          {showPasswords.newPassword ? (
                            <Visibility />
                          ) : (
                            <VisibilityOff />
                          )}
                        </IconButton>
                      ),
                    },
                  }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: "100%",
                  maxWidth: "800px",
                  gap: "10px",
                  margin: "0 auto",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "left",
                    alignItems: "flex-start",
                  }}
                >
                  <Typography variant="h6">Confirm Password</Typography>
                </div>
                <TextField
                  sx={{ width: "100%" }}
                  variant="outlined"
                  placeholder="Retype Password"
                  type={showPasswords.confirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={handlConfirmPassword}
                  error={!!passwordErrors.confirmPassword}
                  helperText={passwordErrors.confirmPassword}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <IconButton
                          onClick={() =>
                            handleTogglePasswordVisibility("confirmPassword")
                          }
                        >
                          {showPasswords.confirmPassword ? (
                            <Visibility />
                          ) : (
                            <VisibilityOff />
                          )}
                        </IconButton>
                      ),
                    },
                  }}
                />
              </div>

              <Button
                variant="contained"
                color="primary"
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center", // Centers items vertically
                  alignItems: "center", // Centers items horizontally
                  width: "100%",
                  maxWidth: "800px",
                  gap: "10px",
                  margin: "0 auto",
                  height: "50px",
                }}
                onClick={handleFormSubmit}
                disabled={saving || viewOnly}
              >
                <Typography variant="h6">Save</Typography>
              </Button>
            </div>
          </div>
        </div>
      </Box>
      <Snackbar
        open={!!message}
        autoHideDuration={5000}
        onClose={() => setMessage(null)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert severity={message?.severity} onClose={() => setMessage(null)}>
          {message?.text}
        </Alert>
      </Snackbar>
      <FooterComponent />
    </>
  );
};

export default UserDetailsPage;
