// import { useState } from "react";
// import {
//   Box,
//   Button,
//   CircularProgress,
//   InputAdornment,
//   TextField,
//   Tooltip,
//   Typography,
//   FormControl,
//   MenuItem,
//   Select,
//   InputLabel,
// } from "@mui/material";
// import EmailIcon from "../../assets/Icons/EmailIcon";
// import LockIcon from "../../assets/Icons/LockIcon";
// import ProfileIcon from "../../assets/Icons/ProfileIcon";
// import PhoneIcon from "../../assets/Icons/PhoneIcon";
// import { Visibility, VisibilityOff } from "@mui/icons-material";
// // import { authService } from "../../services/AuthService/auth.service";
// import CachedIcon from "@mui/icons-material/Cached";
// import theme from "../../theme";
// import generateCaptcha from "../../utils/randomTextGenerator";
// import { createStudentAPI } from "../../service/services/loginApi";
// import { useNavigate } from "react-router-dom";

// const SignUpComponent = ({ handelSignUpLoginRoute }) => {
//   const navigate = useNavigate();

//   const [showPassword, setShowPassword] = useState(false);
//   const [submitted, setSubmitted] = useState(false);

//   const [userDetails, setUserDetails] = useState({
//     email: "",
//     phone: "",
//     first_name: "",
//     last_name: "",
//     password: "",
//   });

//   const [errorDetails, setErrorDetails] = useState({
//     email: false,
//     phone: false,
//     first_name: false,
//     last_name: false,
//     password: false,
//   });

//   const [isBtnLoading, setBtnloading] = useState(false);
//   const [captchaCode, setCaptchaCode] = useState(generateCaptcha());
//   const [userTypedCaptcha, setUserTypedCaptcha] = useState("");
//   const [captchaError, setCaptchError] = useState(false);

//   const userRolesList = [
//     {
//       label: "Admin",
//       value: "ADMIN",
//     },
//     {
//       label: "Teacher",
//       value: "TEACHER",
//     },
//     {
//       label: "Student",
//       value: "STUDENT",
//     },
//   ];

//   const [userRole, setUserRole] = useState(userRolesList[2].value);

//   // const handleChange = (event) => {
//   //   setUserRole(event.target.value);
//   // };

//   const handleRegenrateText = () => {
//     setCaptchaCode(generateCaptcha());
//     setUserTypedCaptcha("");
//   };

//   const validateCaptchaCode = () => {
//     if (userTypedCaptcha !== captchaCode) {
//       setCaptchError(true);
//     } else {
//       setCaptchError(false);
//     }
//     return userTypedCaptcha === captchaCode;
//   };

//   const handleTypedCaptcha = (event) => {
//     setUserTypedCaptcha(event.target.value);
//     if (submitted) {
//       validateCaptchaCode();
//     }
//   };

//   // const validateUserDetails = (key) => {
//   //   let isValid = true;
//   //   Object.entries(userDetails).forEach((item) => {
//   //     if (item[1] === "" && !key.length) {
//   //       setErrorDetails((prev) => ({
//   //         ...prev,
//   //         [item[0]]: true,
//   //       }));
//   //       isValid = false;
//   //     } else {
//   //       setErrorDetails((prev) => ({
//   //         ...prev,
//   //         [key ? key : item[0]]: false,
//   //       }));
//   //     }
//   //   });
//   //   return isValid;
//   // };

//   // const validateUserDetails = (key = "") => {
//   //   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   //   const phoneRegex = /^[6-9]\d{9}$/;
//   //   let isValid = true;
  
//   //   if (key) {
//   //     const value = userDetails[key];
  
//   //     if (!value) {
//   //       setErrorDetails((prev) => ({ ...prev, [key]: true }));
//   //       isValid = false;
//   //     } else if (key === "email" && !emailRegex.test(value)) {
//   //       setErrorDetails((prev) => ({ ...prev, email: true }));
//   //       isValid = false;
//   //     } else if (key === "phone" && !phoneRegex.test(value)) {
//   //       setErrorDetails((prev) => ({ ...prev, phone: true }));
//   //       isValid = false;
//   //     } else {
//   //       setErrorDetails((prev) => ({ ...prev, [key]: false }));
//   //     }
  
//   //     return isValid;
//   //   }
  
//   //   // Validate all fields (on submit)
//   //   Object.entries(userDetails).forEach(([field, value]) => {
//   //     if (!value) {
//   //       setErrorDetails((prev) => ({ ...prev, [field]: true }));
//   //       isValid = false;
//   //     } else if (field === "email" && !emailRegex.test(value)) {
//   //       setErrorDetails((prev) => ({ ...prev, email: true }));
//   //       isValid = false;
//   //     } else if (field === "phone" && !phoneRegex.test(value)) {
//   //       setErrorDetails((prev) => ({ ...prev, phone: true }));
//   //       isValid = false;
//   //     } else {
//   //       setErrorDetails((prev) => ({ ...prev, [field]: false }));
//   //     }
//   //   });
  
//   //   return isValid;
//   // };
  
//   const validateUserDetails = (key = "") => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     const phoneRegex = /^[6-9]\d{9}$/;
//     let isValid = true;
  
//     if (key) {
//       const value = userDetails[key];
  
//       if (!value) {
//         setErrorDetails((prev) => ({ ...prev, [key]: true }));
//         isValid = false;
//       } else if (key === "email" && !emailRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, email: true }));
//         isValid = false;
//       } else if (key === "phone" && !phoneRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, phone: true }));
//         isValid = false;
//       } else {
//         setErrorDetails((prev) => ({ ...prev, [key]: false }));
//       }
  
//       return isValid;
//     }
  
//     // Validate all fields (on submit)
//     Object.entries(userDetails).forEach(([field, value]) => {
//       if (!value) {
//         setErrorDetails((prev) => ({ ...prev, [field]: true }));
//         isValid = false;
//       } else if (field === "email" && !emailRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, email: true }));
//         isValid = false;
//       } else if (field === "phone" && !phoneRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, phone: true }));
//         isValid = false;
//       } else {
//         setErrorDetails((prev) => ({ ...prev, [field]: false }));
//       }
//     });
  
//     return isValid;
//   };

//   const handleTextField = (event, key) => {
//     setUserDetails((prev) => ({
//       ...prev,
//       [key]: event.target.value,
//     }));
//     // validateUserDetails(key);
//     if (submitted) {
//       validateUserDetails(key);
//     }
//   };

//   const handleCreateAccount = async () => {
//     try {
//       if (validateUserDetails("") && validateCaptchaCode()) {
//         setBtnloading(true);

//         const { data } = await createStudentAPI({
//           email: userDetails.email,
//           phone: userDetails.phone,
//           firstName: userDetails.first_name,
//           lastName: userDetails.last_name,
//           password: userDetails.password,
//           userRole: userRole,
//           status: true,
//         });

//         if (
//           data?.createStudent?.access_token &&
//           data?.createStudent?.userData?.user_id
//         ) {
//           window.localStorage.setItem("token", data.createStudent.access_token);
//           window.localStorage.setItem(
//             "phoneNumber",
//             data.createStudent.userData.phone_number
//           );
//           window.localStorage.setItem(
//             "userName",
//             `${data.createStudent.userData?.first_name} ${data.createStudent.userData.last_name}`
//           );
//           window.localStorage.setItem(
//             "studentId",
//             data.createStudent.userData.user_id
//           );

//           window.localStorage.setItem(
//             "is_active",
//             data.createStudent.userData.is_active
//           );
//           window.localStorage.setItem(
//             "role",
//             data.createStudent.userData.role.role_name
//           );
//           setUserDetails({
//             email: "",
//             phone: "",
//             first_name: "",
//             last_name: "",
//             password: "",
//             role: "user",
//           });
//           navigate("/");
//         }
//       }
//     } catch (e) {
//       throw e;
//     } finally {
//       setBtnloading(false);
//     }
//   };
//   return (
//     <form id="signUp">
//       <Box
//         sx={{
//           padding: { xs: "0px", sm: "0px", md: "10px" },
//           display: "flex",
//           flexDirection: "column",
//           gap: "30px",
//           width: { xs: "100%", sm: "100%", md: "400px", lg: "500px" },
//         }}
//       >
//         <TextField
//           id="emailId"
//           label="Email Id*"
//           type="email"
//           error={errorDetails.email}
//           helperText={
//             errorDetails.email
//               ? !userDetails.email
//                 ? "Email is required"
//                 : "Enter a valid email"
//               : ""
//           }
//           fullWidth
//           slotProps={{
//             input: {
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <EmailIcon />
//                 </InputAdornment>
//               ),
//             },
//           }}
//           variant="outlined"
//           size="medium"
//           autoComplete="username"
//           // error={errorDetails.email}
//           // helperText={errorDetails.email ? "Email required" : ""}
//           value={userDetails.email}
//           onChange={(event) => handleTextField(event, "email")}
//         />

//         <TextField
//           id="mobileNo"
//           label="Mobile No*"
//           type="tel"
//           error={errorDetails.phone}
//           helperText={
//             errorDetails.phone
//               ? !userDetails.phone
//                 ? "Phone number is required"
//                 : "Enter a valid 10-digit phone number"
//               : ""
//           }
//           fullWidth
//           slotProps={{
//             input: {
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <PhoneIcon />
//                 </InputAdornment>
//               ),
//             },
//           }}
//           variant="outlined"
//           size="medium"
//           autoComplete="tel"
//           // error={errorDetails.phone}
//           // helperText={errorDetails.phone ? "Mobile no required" : ""}
//           value={userDetails.phone}
//           onChange={(event) => handleTextField(event, "phone")}
//         />

//         <Box
//           sx={{
//             display: "grid",
//             gridTemplateColumns: { xs: "3fr", sm: "3fr", md: "3fr 3fr" },
//             gap: "20px",
//           }}
//         >
//           <TextField
//             id="firstName"
//             label="First Name*"
//             fullWidth
//             slotProps={{
//               input: {
//                 startAdornment: (
//                   <InputAdornment position="start">
//                     <ProfileIcon />
//                   </InputAdornment>
//                 ),
//               },
//             }}
//             variant="outlined"
//             size="medium"
//             error={errorDetails.first_name}
//             helperText={errorDetails.first_name ? "First name required" : ""}
//             value={userDetails.first_name}
//             onChange={(event) => handleTextField(event, "first_name")}
//           />
//           <TextField
//             id="lastName"
//             label="Last Name*"
//             fullWidth
//             slotProps={{
//               input: {
//                 startAdornment: (
//                   <InputAdornment position="start">
//                     <ProfileIcon />
//                   </InputAdornment>
//                 ),
//               },
//             }}
//             variant="outlined"
//             size="medium"
//             error={errorDetails.last_name}
//             helperText={errorDetails.last_name ? "Last name required" : ""}
//             value={userDetails.last_name}
//             onChange={(event) => handleTextField(event, "last_name")}
//           />
//         </Box>

//         {/* <FormControl fullWidth variant="outlined">
//           <InputLabel>Choose user role</InputLabel>
//           <Select
//             label="Choose user role"
//             value={userRole}
//             onChange={handleChange}
//           >
//             {userRolesList.map((item) => (
//               <MenuItem key={item.value} value={item.value}>
//                 {item.label}
//               </MenuItem>
//             ))}
//           </Select>
//         </FormControl> */}
//         <TextField
//           id="password"
//           label="Password*"
//           fullWidth
//           slotProps={{
//             input: {
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <LockIcon />
//                 </InputAdornment>
//               ),
//               endAdornment: (
//                 <InputAdornment
//                   position="end"
//                   onClick={() => setShowPassword((prev) => !prev)}
//                   sx={{ cursor: "pointer" }}
//                 >
//                   {showPassword ? <Visibility /> : <VisibilityOff />}
//                 </InputAdornment>
//               ),
//             },
//           }}
//           variant="outlined"
//           size="medium"
//           type={showPassword ? "text" : "password"}
//           autoComplete="new-password"
//           error={errorDetails.password}
//           helperText={errorDetails.password ? "Password required" : ""}
//           value={userDetails.password}
//           onChange={(event) => handleTextField(event, "password")}
//         />

//         <Box
//           sx={{
//             display: "grid",
//             gridTemplateColumns: "0.5fr 0.2fr 3fr",
//             gap: "10px",
//             placeItems: "center",
//             paddingY: "10px",
//           }}
//         >
//           <Typography
//             variant="h5"
//             sx={{
//               background: theme.palette.primary.main,
//               padding: "10px",
//               borderRadius: "10px",
//               userSelect: "none",
//               color: "white",
//             }}
//           >
//             {captchaCode}
//           </Typography>
//           <Tooltip title="refresh">
//             <CachedIcon
//               sx={{ cursor: "pointer" }}
//               onClick={handleRegenrateText}
//             />
//           </Tooltip>
//           <TextField
//             placeholder="Enter Captcha"
//             error={captchaError ? true : false}
//             helperText={captchaError ? "Incorrect captcha" : ""}
//             value={userTypedCaptcha}
//             onChange={handleTypedCaptcha}
//           ></TextField>
//         </Box>

//         <Button
//           variant="contained"
//           sx={{ marginX: "20px" }}
//           disabled={isBtnLoading}
//           onClick={handleCreateAccount}
//         >
//           {isBtnLoading ? (
//             <CircularProgress size="24px" />
//           ) : (
//             <Typography sx={{ textTransform: "none" }}>
//               Create Account
//             </Typography>
//           )}
//         </Button>

//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "baseline",
//           }}
//         >
//           Already have an account ?
//           <Button
//             variant="outlined"
//             sx={{ marginX: { xs: "5px", sm: "5px", md: "20px" } }}
//             onClick={() => handelSignUpLoginRoute(true)}
//           >
//             <Typography sx={{ textTransform: "none" }}>Login</Typography>
//           </Button>
//         </Box>
//       </Box>
//     </form>
//   );
// };

// export default SignUpComponent;

// import { useState } from "react";
// import {
//   Box,
//   Button,
//   CircularProgress,
//   InputAdornment,
//   TextField,
//   Tooltip,
//   Typography,
//   FormControl,
//   MenuItem,
//   Select,
//   InputLabel,
// } from "@mui/material";
// import EmailIcon from "../../assets/Icons/EmailIcon";
// import LockIcon from "../../assets/Icons/LockIcon";
// import ProfileIcon from "../../assets/Icons/ProfileIcon";
// import PhoneIcon from "../../assets/Icons/PhoneIcon";
// import { Visibility, VisibilityOff } from "@mui/icons-material";
// import CachedIcon from "@mui/icons-material/Cached";
// import theme from "../../theme";
// import generateCaptcha from "../../utils/randomTextGenerator";
// import { createStudentAPI } from "../../service/services/loginApi";
// import { useNavigate } from "react-router-dom";

// const SignUpComponent = ({ handelSignUpLoginRoute }) => {
//   const navigate = useNavigate();

//   const [showPassword, setShowPassword] = useState(false);
//   const [submitted, setSubmitted] = useState(false); // Track if form has been submitted

//   const [userDetails, setUserDetails] = useState({
//     email: "",
//     phone: "",
//     first_name: "",
//     last_name: "",
//     password: "",
//   });

//   const [errorDetails, setErrorDetails] = useState({
//     email: false,
//     phone: false,
//     first_name: false,
//     last_name: false,
//     password: false,
//   });

//   const [isBtnLoading, setBtnloading] = useState(false);
//   const [captchaCode, setCaptchaCode] = useState(generateCaptcha());
//   const [userTypedCaptcha, setUserTypedCaptcha] = useState("");
//   const [captchaError, setCaptchError] = useState(false);

//   const userRolesList = [
//     {
//       label: "Admin",
//       value: "ADMIN",
//     },
//     {
//       label: "Teacher",
//       value: "TEACHER",
//     },
//     {
//       label: "Student",
//       value: "STUDENT",
//     },
//   ];

//   const [userRole, setUserRole] = useState(userRolesList[2].value);

//   const handleRegenrateText = () => {
//     setCaptchaCode(generateCaptcha());
//     setUserTypedCaptcha("");
//   };

//   const validateCaptchaCode = () => {
//     if (userTypedCaptcha !== captchaCode) {
//       setCaptchError(true);
//     } else {
//       setCaptchError(false);
//     }
//     return userTypedCaptcha === captchaCode;
//   };

//   const handleTypedCaptcha = (event) => {
//     setUserTypedCaptcha(event.target.value);
//     if (submitted) {
//       validateCaptchaCode();
//     }
//   };

//   const validateUserDetails = (key = "") => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     const phoneRegex = /^[6-9]\d{9}$/;
//     let isValid = true;

//     if (key) {
//       const value = userDetails[key];

//       if (!value) {
//         setErrorDetails((prev) => ({ ...prev, [key]: true }));
//         isValid = false;
//       } else if (key === "email" && !emailRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, email: true }));
//         isValid = false;
//       } else if (key === "phone" && !phoneRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, phone: true }));
//         isValid = false;
//       } else {
//         setErrorDetails((prev) => ({ ...prev, [key]: false }));
//       }

//       return isValid;
//     }

//     // Validate all fields (on submit)
//     Object.entries(userDetails).forEach(([field, value]) => {
//       if (!value) {
//         setErrorDetails((prev) => ({ ...prev, [field]: true }));
//         isValid = false;
//       } else if (field === "email" && !emailRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, email: true }));
//         isValid = false;
//       } else if (field === "phone" && !phoneRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, phone: true }));
//         isValid = false;
//       } else {
//         setErrorDetails((prev) => ({ ...prev, [field]: false }));
//       }
//     });

//     return isValid;
//   };

//   const handleTextField = (event, key) => {
//     setUserDetails((prev) => ({
//       ...prev,
//       [key]: event.target.value,
//     }));

//     // Only validate if form has been submitted
//     if (submitted) {
//       validateUserDetails(key);
//     }
//   };

//   const handleCreateAccount = async () => {
//     setSubmitted(true);
//     try {
//       if (validateUserDetails("") && validateCaptchaCode()) {
//         setBtnloading(true);

//         const { data, errors } = await createStudentAPI({
//           email: userDetails.email,
//           phone: userDetails.phone,
//           firstName: userDetails.first_name,
//           lastName: userDetails.last_name,
//           password: userDetails.password,
//           userRole: userRole,
//           status: true,
//         });

//         if (errors && errors.length > 0) {
//           const emailExists = errors.some((e) =>
//             // e.message.toLowerCase().includes("email")
//             e.code.includes("23505")
//           );
//           if (emailExists) {
//             setErrorDetails((prev) => ({ ...prev, email: true }));
//             return;
//           }
//         }

//         if (
//           data?.createStudent?.access_token &&
//           data?.createStudent?.userData?.user_id
//         ) {
//           window.localStorage.setItem("token", data.createStudent.access_token);
//           window.localStorage.setItem(
//             "phoneNumber",
//             data.createStudent.userData.phone_number
//           );
//           window.localStorage.setItem(
//             "userName",
//             `${data.createStudent.userData?.first_name} ${data.createStudent.userData.last_name}`
//           );
//           window.localStorage.setItem(
//             "studentId",
//             data.createStudent.userData.user_id
//           );

//           window.localStorage.setItem(
//             "is_active",
//             data.createStudent.userData.is_active
//           );
//           window.localStorage.setItem(
//             "role",
//             data.createStudent.userData.role.role_name
//           );
//           setUserDetails({
//             email: "",
//             phone: "",
//             first_name: "",
//             last_name: "",
//             password: "",
//             role: "user",
//           });
//           navigate("/");
//         }
//       }
//     } catch (e) {
//       throw e;
//     } finally {
//       setBtnloading(false);
//     }
//   };

//   return (
//     <form id="signUp">
//       <Box
//         sx={{
//           padding: { xs: "0px", sm: "0px", md: "10px" },
//           display: "flex",
//           flexDirection: "column",
//           gap: "30px",
//           width: { xs: "100%", sm: "100%", md: "400px", lg: "500px" },
//         }}
//       >
//         <TextField
//           id="emailId"
//           label="Email Id*"
//           type="email"
//           error={submitted && errorDetails.email}
//           helperText={
//             submitted && errorDetails.email
//               ? !userDetails.email
//                 ? "Email is required"
//                 : "Enter a already exists or is invalid"
//               : ""
//           }
//           fullWidth
//           slotProps={{
//             input: {
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <EmailIcon />
//                 </InputAdornment>
//               ),
//             },
//           }}
//           variant="outlined"
//           size="medium"
//           autoComplete="username"
//           value={userDetails.email}
//           onChange={(event) => handleTextField(event, "email")}
//         />

//         <TextField
//           id="mobileNo"
//           label="Mobile No*"
//           type="tel"
//           error={submitted && errorDetails.phone}
//           helperText={
//             submitted && errorDetails.phone
//               ? !userDetails.phone
//                 ? "Phone number is required"
//                 : "Enter a valid 10-digit phone number"
//               : ""
//           }
//           fullWidth
//           slotProps={{
//             input: {
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <PhoneIcon />
//                 </InputAdornment>
//               ),
//             },
//           }}
//           variant="outlined"
//           size="medium"
//           autoComplete="tel"
//           value={userDetails.phone}
//           onChange={(event) => handleTextField(event, "phone")}
//         />

//         <Box
//           sx={{
//             display: "grid",
//             gridTemplateColumns: { xs: "3fr", sm: "3fr", md: "3fr 3fr" },
//             gap: "20px",
//           }}
//         >
//           <TextField
//             id="firstName"
//             label="First Name*"
//             fullWidth
//             error={submitted && errorDetails.first_name}
//             helperText={
//               submitted && errorDetails.first_name ? "First name required" : ""
//             }
//             slotProps={{
//               input: {
//                 startAdornment: (
//                   <InputAdornment position="start">
//                     <ProfileIcon />
//                   </InputAdornment>
//                 ),
//               },
//             }}
//             variant="outlined"
//             size="medium"
//             value={userDetails.first_name}
//             onChange={(event) => handleTextField(event, "first_name")}
//           />
//           <TextField
//             id="lastName"
//             label="Last Name*"
//             fullWidth
//             error={submitted && errorDetails.last_name}
//             helperText={
//               submitted && errorDetails.last_name ? "Last name required" : ""
//             }
//             slotProps={{
//               input: {
//                 startAdornment: (
//                   <InputAdornment position="start">
//                     <ProfileIcon />
//                   </InputAdornment>
//                 ),
//               },
//             }}
//             variant="outlined"
//             size="medium"
//             value={userDetails.last_name}
//             onChange={(event) => handleTextField(event, "last_name")}
//           />
//         </Box>

//         <TextField
//           id="password"
//           label="Password*"
//           fullWidth
//           error={submitted && errorDetails.password}
//           helperText={
//             submitted && errorDetails.password ? "Password required" : ""
//           }
//           slotProps={{
//             input: {
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <LockIcon />
//                 </InputAdornment>
//               ),
//               endAdornment: (
//                 <InputAdornment
//                   position="end"
//                   onClick={() => setShowPassword((prev) => !prev)}
//                   sx={{ cursor: "pointer" }}
//                 >
//                   {showPassword ? <Visibility /> : <VisibilityOff />}
//                 </InputAdornment>
//               ),
//             },
//           }}
//           variant="outlined"
//           size="medium"
//           type={showPassword ? "text" : "password"}
//           autoComplete="new-password"
//           value={userDetails.password}
//           onChange={(event) => handleTextField(event, "password")}
//         />

//         <Box
//           sx={{
//             display: "grid",
//             gridTemplateColumns: "0.5fr 0.2fr 3fr",
//             gap: "10px",
//             placeItems: "center",
//             paddingY: "10px",
//           }}
//         >
//           <Typography
//             variant="h5"
//             sx={{
//               background: theme.palette.primary.main,
//               padding: "10px",
//               borderRadius: "10px",
//               userSelect: "none",
//               color: "white",
//             }}
//           >
//             {captchaCode}
//           </Typography>
//           <Tooltip title="refresh">
//             <CachedIcon
//               sx={{ cursor: "pointer" }}
//               onClick={handleRegenrateText}
//             />
//           </Tooltip>
//           <TextField
//             placeholder="Enter Captcha"
//             error={submitted && captchaError}
//             helperText={submitted && captchaError ? "Incorrect captcha" : ""}
//             value={userTypedCaptcha}
//             onChange={handleTypedCaptcha}
//           ></TextField>
//         </Box>

//         <Button
//           variant="contained"
//           sx={{ marginX: "20px" }}
//           disabled={isBtnLoading}
//           onClick={handleCreateAccount}
//         >
//           {isBtnLoading ? (
//             <CircularProgress size="24px" />
//           ) : (
//             <Typography sx={{ textTransform: "none" }}>
//               Create Account
//             </Typography>
//           )}
//         </Button>

//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "baseline",
//           }}
//         >
//           Already have an account ?
//           <Button
//             variant="outlined"
//             sx={{ marginX: { xs: "5px", sm: "5px", md: "20px" } }}
//             onClick={() => handelSignUpLoginRoute(true)}
//           >
//             <Typography sx={{ textTransform: "none" }}>Login</Typography>
//           </Button>
//         </Box>
//       </Box>
//     </form>
//   );
// };

// export default SignUpComponent;

// import { useState, useEffect, useRef } from "react";
// import {
//   Box,
//   Button,
//   CircularProgress,
//   InputAdornment,
//   TextField,
//   Tooltip,
//   Typography,
// } from "@mui/material";
// import EmailIcon from "../../assets/Icons/EmailIcon";
// import LockIcon from "../../assets/Icons/LockIcon";
// import ProfileIcon from "../../assets/Icons/ProfileIcon";
// import PhoneIcon from "../../assets/Icons/PhoneIcon";
// import { Visibility, VisibilityOff } from "@mui/icons-material";
// import CachedIcon from "@mui/icons-material/Cached";
// import theme from "../../theme";
// import generateCaptcha from "../../utils/randomTextGenerator";
// import { createStudentAPI } from "../../service/services/loginApi";
// import { useNavigate } from "react-router-dom";

// const SignUpComponent = ({ handelSignUpLoginRoute }) => {
//   const navigate = useNavigate();
//   const [showPassword, setShowPassword] = useState(false);
//   const [submitted, setSubmitted] = useState(false);
//   const [otpSent, setOtpSent] = useState(false);
//   const [otpVerified, setOtpVerified] = useState(false);
//   const [otp, setOtp] = useState("");
//   const [userEnteredOtp, setUserEnteredOtp] = useState("");
//   const [otpError, setOtpError] = useState(false);
//   const [timer, setTimer] = useState(20);
//   const timerRef = useRef(null);

//   const [userDetails, setUserDetails] = useState({
//     email: "",
//     phone: "",
//     first_name: "",
//     last_name: "",
//     password: "",
//   });

//   const [errorDetails, setErrorDetails] = useState({
//     email: false,
//     phone: false,
//     first_name: false,
//     last_name: false,
//     password: false,
//   });

//   const [isBtnLoading, setBtnloading] = useState(false);
//   const [captchaCode, setCaptchaCode] = useState(generateCaptcha());
//   const [userTypedCaptcha, setUserTypedCaptcha] = useState("");
//   const [captchaError, setCaptchError] = useState(false);

//   // Generate a random 6-digit OTP
//   const generateOTP = () => {
//     return Math.floor(100000 + Math.random() * 900000).toString();
//   };

//   // Send OTP (mock implementation)
//   const sendOTP = () => {
//     if (!userDetails.email || errorDetails.email) return;
    
//     const newOtp = generateOTP();
//     setOtp(newOtp);
//     setOtpSent(true);
//     setOtpVerified(false);
//     setTimer(20);
    
//     // In a real app, you would call an API here to send the OTP to the email
//     console.log(`OTP sent to ${userDetails.email}: ${newOtp}`);
    
//     // Start the timer
//     timerRef.current = setInterval(() => {
//       setTimer((prev) => {
//         if (prev <= 1) {
//           clearInterval(timerRef.current);
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);
//   };

//   // Verify OTP
//   const verifyOTP = () => {
//     if (userEnteredOtp === otp) {
//       setOtpVerified(true);
//       setOtpError(false);
//       return true;
//     } else {
//       setOtpError(true);
//       return false;
//     }
//   };

//   // Resend OTP
//   const resendOTP = () => {
//     clearInterval(timerRef.current);
//     sendOTP();
//   };

//   // Clean up timer on unmount
//   useEffect(() => {
//     return () => {
//       if (timerRef.current) clearInterval(timerRef.current);
//     };
//   }, []);

//   const handleRegenrateText = () => {
//     setCaptchaCode(generateCaptcha());
//     setUserTypedCaptcha("");
//   };

//   const validateCaptchaCode = () => {
//     if (userTypedCaptcha !== captchaCode) {
//       setCaptchError(true);
//     } else {
//       setCaptchError(false);
//     }
//     return userTypedCaptcha === captchaCode;
//   };

//   const handleTypedCaptcha = (event) => {
//     setUserTypedCaptcha(event.target.value);
//     if (submitted) {
//       validateCaptchaCode();
//     }
//   };

//   const validateUserDetails = (key = "") => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     const phoneRegex = /^[6-9]\d{9}$/;
//     let isValid = true;

//     if (key) {
//       const value = userDetails[key];

//       if (!value) {
//         setErrorDetails((prev) => ({ ...prev, [key]: true }));
//         isValid = false;
//       } else if (key === "email" && !emailRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, email: true }));
//         isValid = false;
//       } else if (key === "phone" && !phoneRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, phone: true }));
//         isValid = false;
//       } else {
//         setErrorDetails((prev) => ({ ...prev, [key]: false }));
//       }

//       return isValid;
//     }

//     Object.entries(userDetails).forEach(([field, value]) => {
//       if (!value) {
//         setErrorDetails((prev) => ({ ...prev, [field]: true }));
//         isValid = false;
//       } else if (field === "email" && !emailRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, email: true }));
//         isValid = false;
//       } else if (field === "phone" && !phoneRegex.test(value)) {
//         setErrorDetails((prev) => ({ ...prev, phone: true }));
//         isValid = false;
//       } else {
//         setErrorDetails((prev) => ({ ...prev, [field]: false }));
//       }
//     });

//     return isValid;
//   };

//   const handleTextField = (event, key) => {
//     setUserDetails((prev) => ({
//       ...prev,
//       [key]: event.target.value,
//     }));

//     if (submitted) {
//       validateUserDetails(key);
//     }
    
//     // Reset OTP verification if email changes
//     if (key === "email" && otpSent) {
//       setOtpSent(false);
//       setOtpVerified(false);
//       clearInterval(timerRef.current);
//     }
//   };

//   const handleCreateAccount = async () => {
//     setSubmitted(true);
//     try {
//       if (validateUserDetails("") && validateCaptchaCode()) {
//         if (!otpVerified) {
//           // If OTP not verified, show error and return
//           setOtpError(true);
//           return;
//         }

//         setBtnloading(true);

//         const { data, errors } = await createStudentAPI({
//           email: userDetails.email,
//           phone: userDetails.phone,
//           firstName: userDetails.first_name,
//           lastName: userDetails.last_name,
//           password: userDetails.password,
//           userRole: "STUDENT",
//           status: true,
//         });

//         if (errors && errors.length > 0) {
//           const emailExists = errors.some((e) => e.code.includes("23505"));
//           if (emailExists) {
//             setErrorDetails((prev) => ({ ...prev, email: true }));
//             return;
//           }
//         }

//         if (
//           data?.createStudent?.access_token &&
//           data?.createStudent?.userData?.user_id
//         ) {
//           window.localStorage.setItem("token", data.createStudent.access_token);
//           window.localStorage.setItem(
//             "phoneNumber",
//             data.createStudent.userData.phone_number
//           );
//           window.localStorage.setItem(
//             "userName",
//             `${data.createStudent.userData?.first_name} ${data.createStudent.userData.last_name}`
//           );
//           window.localStorage.setItem(
//             "studentId",
//             data.createStudent.userData.user_id
//           );

//           window.localStorage.setItem(
//             "is_active",
//             data.createStudent.userData.is_active
//           );
//           window.localStorage.setItem(
//             "role",
//             data.createStudent.userData.role.role_name
//           );
//           setUserDetails({
//             email: "",
//             phone: "",
//             first_name: "",
//             last_name: "",
//             password: "",
//           });
//           navigate("/");
//         }
//       }
//     } catch (e) {
//       throw e;
//     } finally {
//       setBtnloading(false);
//     }
//   };

//   return (
//     <form id="signUp">
//       <Box
//         sx={{
//           padding: { xs: "0px", sm: "0px", md: "10px" },
//           display: "flex",
//           flexDirection: "column",
//           gap: "30px",
//           width: { xs: "100%", sm: "100%", md: "400px", lg: "500px" },
//         }}
//       >
//         <Box>
//           <TextField
//             id="emailId"
//             label="Email Id*"
//             type="email"
//             error={submitted && errorDetails.email}
//             helperText={
//               submitted && errorDetails.email
//                 ? !userDetails.email
//                   ? "Email is required"
//                   : "Email already exists or is invalid"
//                 : ""
//             }
//             fullWidth
//             slotProps={{
//               input: {
//                 startAdornment: (
//                   <InputAdornment position="start">
//                     <EmailIcon />
//                   </InputAdornment>
//                 ),
//               },
//             }}
//             variant="outlined"
//             size="medium"
//             autoComplete="username"
//             value={userDetails.email}
//             onChange={(event) => handleTextField(event, "email")}
//           />
//           {!otpSent && userDetails.email && !errorDetails.email && (
//             <Button
//               variant="outlined"
//               sx={{ mt: 1 }}
//               onClick={sendOTP}
//               disabled={!userDetails.email || errorDetails.email}
//             >
//               Send OTP
//             </Button>
//           )}
//         </Box>

//         {otpSent && (
//           <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
//             <TextField
//               label="Enter OTP"
//               value={userEnteredOtp}
//               onChange={(e) => setUserEnteredOtp(e.target.value)}
//               error={otpError}
//               helperText={otpError ? "Invalid OTP" : ""}
//             />
//             <Box sx={{ display: "flex", gap: 2 }}>
//               <Button
//                 variant="contained"
//                 onClick={() => {
//                   if (verifyOTP()) {
//                     setOtpVerified(true);
//                   }
//                 }}
//                 disabled={otpVerified}
//               >
//                 {otpVerified ? "Verified" : "Verify OTP"}
//               </Button>
//               <Button
//                 variant="outlined"
//                 onClick={resendOTP}
//                 disabled={timer > 0}
//               >
//                 Resend OTP {timer > 0 ? `(${timer}s)` : ""}
//               </Button>
//             </Box>
//           </Box>
//         )}

//         <TextField
//           id="mobileNo"
//           label="Mobile No*"
//           type="tel"
//           error={submitted && errorDetails.phone}
//           helperText={
//             submitted && errorDetails.phone
//               ? !userDetails.phone
//                 ? "Phone number is required"
//                 : "Enter a valid 10-digit phone number"
//               : ""
//           }
//           fullWidth
//           slotProps={{
//             input: {
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <PhoneIcon />
//                 </InputAdornment>
//               ),
//             },
//           }}
//           variant="outlined"
//           size="medium"
//           autoComplete="tel"
//           value={userDetails.phone}
//           onChange={(event) => handleTextField(event, "phone")}
//         />

//         <Box
//           sx={{
//             display: "grid",
//             gridTemplateColumns: { xs: "3fr", sm: "3fr", md: "3fr 3fr" },
//             gap: "20px",
//           }}
//         >
//           <TextField
//             id="firstName"
//             label="First Name*"
//             fullWidth
//             error={submitted && errorDetails.first_name}
//             helperText={
//               submitted && errorDetails.first_name ? "First name required" : ""
//             }
//             slotProps={{
//               input: {
//                 startAdornment: (
//                   <InputAdornment position="start">
//                     <ProfileIcon />
//                   </InputAdornment>
//                 ),
//               },
//             }}
//             variant="outlined"
//             size="medium"
//             value={userDetails.first_name}
//             onChange={(event) => handleTextField(event, "first_name")}
//           />
//           <TextField
//             id="lastName"
//             label="Last Name*"
//             fullWidth
//             error={submitted && errorDetails.last_name}
//             helperText={
//               submitted && errorDetails.last_name ? "Last name required" : ""
//             }
//             slotProps={{
//               input: {
//                 startAdornment: (
//                   <InputAdornment position="start">
//                     <ProfileIcon />
//                   </InputAdornment>
//                 ),
//               },
//             }}
//             variant="outlined"
//             size="medium"
//             value={userDetails.last_name}
//             onChange={(event) => handleTextField(event, "last_name")}
//           />
//         </Box>

//         <TextField
//           id="password"
//           label="Password*"
//           fullWidth
//           error={submitted && errorDetails.password}
//           helperText={
//             submitted && errorDetails.password ? "Password required" : ""
//           }
//           slotProps={{
//             input: {
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <LockIcon />
//                 </InputAdornment>
//               ),
//               endAdornment: (
//                 <InputAdornment
//                   position="end"
//                   onClick={() => setShowPassword((prev) => !prev)}
//                   sx={{ cursor: "pointer" }}
//                 >
//                   {showPassword ? <Visibility /> : <VisibilityOff />}
//                 </InputAdornment>
//               ),
//             },
//           }}
//           variant="outlined"
//           size="medium"
//           type={showPassword ? "text" : "password"}
//           autoComplete="new-password"
//           value={userDetails.password}
//           onChange={(event) => handleTextField(event, "password")}
//         />

//         <Box
//           sx={{
//             display: "grid",
//             gridTemplateColumns: "0.5fr 0.2fr 3fr",
//             gap: "10px",
//             placeItems: "center",
//             paddingY: "10px",
//           }}
//         >
//           <Typography
//             variant="h5"
//             sx={{
//               background: theme.palette.primary.main,
//               padding: "10px",
//               borderRadius: "10px",
//               userSelect: "none",
//               color: "white",
//             }}
//           >
//             {captchaCode}
//           </Typography>
//           <Tooltip title="refresh">
//             <CachedIcon
//               sx={{ cursor: "pointer" }}
//               onClick={handleRegenrateText}
//             />
//           </Tooltip>
//           <TextField
//             placeholder="Enter Captcha"
//             error={submitted && captchaError}
//             helperText={submitted && captchaError ? "Incorrect captcha" : ""}
//             value={userTypedCaptcha}
//             onChange={handleTypedCaptcha}
//           ></TextField>
//         </Box>

//         <Button
//           variant="contained"
//           sx={{ marginX: "20px" }}
//           disabled={isBtnLoading || !otpVerified}
//           onClick={handleCreateAccount}
//         >
//           {isBtnLoading ? (
//             <CircularProgress size="24px" />
//           ) : (
//             <Typography sx={{ textTransform: "none" }}>
//               Create Account
//             </Typography>
//           )}
//         </Button>

//         <Box
//           sx={{
//             display: "flex",
//             justifyContent: "center",
//             alignItems: "baseline",
//           }}
//         >
//           Already have an account ?
//           <Button
//             variant="outlined"
//             sx={{ marginX: { xs: "5px", sm: "5px", md: "20px" } }}
//             onClick={() => handelSignUpLoginRoute(true)}
//           >
//             <Typography sx={{ textTransform: "none" }}>Login</Typography>
//           </Button>
//         </Box>
//       </Box>
//     </form>
//   );
// };

// export default SignUpComponent;