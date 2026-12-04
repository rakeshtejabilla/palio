import { useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { getCurrentUser } from '../../utils/getCurrentUser';
import {
  Box,
  Typography,
  List,
  ListItemIcon,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import styled from "./StudentDashBoardWrapper.module.css";
// import StudentDashBoardMgmnt from "./StudentDashBoardMgmnt";
// import DashBoardStudentCourseMgmnt from "./DashBoardStudentCourseMgmnt";
// import DashBoardStudentReportMgmnt from "./DashBoardStudentReportMgmnt";
// import CoursePage from "../../Pages/coursesPage/CoursePage";
import AnalyticsIcon from '@mui/icons-material/Analytics';
import PalioStudentDashBoard from "./PalioStudentDashBoard";
import { MenuBookOutlined } from "@mui/icons-material";
import StudentAnalytics from "../analytics/StudentAnalytics";

const StudentDashBoardWrapper = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const scrollToBottom = () => {
    // const data = await axios
  };

  useEffect(() => {
    scrollToBottom();
  }, []);

  const menuItems = [
    {
      label: "My Subjects",
      icon: (
        <MenuBookOutlined fontSize="small" />
        // <svg
        //   width="18"
        //   height="21"
        //   viewBox="0 0 18 21"
        //   fill="none"
        //   xmlns="http://www.w3.org/2000/svg"
        // >
        //   <path
        //     d="M17.3841 0H3.24129C2.39041 0.00026577 1.57384 0.342477 0.968224 0.952606C0.362606 1.56273 0.016632 2.39173 0.00514286 3.26025L0 3.25369V17.6912C0.000170435 18.5687 0.341717 19.4102 0.949539 20.0307C1.55736 20.6512 2.3817 20.9998 3.24129 21H14.1699C14.8796 21 15.4286 20.412 15.4286 19.6875V5.90625C15.4286 5.544 15.1676 5.25 14.8127 5.25H3.24129C2.16257 5.25 1.28571 4.40869 1.28571 3.30881C1.28622 2.77952 1.49242 2.27205 1.85905 1.89778C2.22568 1.52351 2.72279 1.31302 3.24129 1.3125H16.7143V16.4062C16.7143 16.7685 17.0293 17.0625 17.3841 17.0625C17.739 17.0625 18 16.7685 18 16.4062V0.65625C18 0.294 17.739 0 17.3841 0ZM3.24129 6.5625H14.1441L14.1699 19.6875H3.24129C2.72279 19.687 2.22568 19.4765 1.85905 19.1022C1.49242 18.7279 1.28622 18.2205 1.28571 17.6912V5.92069C1.82571 6.32494 2.50071 6.5625 3.24129 6.5625Z"
        //     fill="black"
        //   />
        // </svg>
      ),
      id: "subjects",
    },
    // {
    //   label: "My Courses",
    //   icon: (
    //     <svg
    //       width="18"
    //       height="21"
    //       viewBox="0 0 18 21"
    //       fill="none"
    //       xmlns="http://www.w3.org/2000/svg"
    //     >
    //       <path
    //         d="M17.3841 0H3.24129C2.39041 0.00026577 1.57384 0.342477 0.968224 0.952606C0.362606 1.56273 0.016632 2.39173 0.00514286 3.26025L0 3.25369V17.6912C0.000170435 18.5687 0.341717 19.4102 0.949539 20.0307C1.55736 20.6512 2.3817 20.9998 3.24129 21H14.1699C14.8796 21 15.4286 20.412 15.4286 19.6875V5.90625C15.4286 5.544 15.1676 5.25 14.8127 5.25H3.24129C2.16257 5.25 1.28571 4.40869 1.28571 3.30881C1.28622 2.77952 1.49242 2.27205 1.85905 1.89778C2.22568 1.52351 2.72279 1.31302 3.24129 1.3125H16.7143V16.4062C16.7143 16.7685 17.0293 17.0625 17.3841 17.0625C17.739 17.0625 18 16.7685 18 16.4062V0.65625C18 0.294 17.739 0 17.3841 0ZM3.24129 6.5625H14.1441L14.1699 19.6875H3.24129C2.72279 19.687 2.22568 19.4765 1.85905 19.1022C1.49242 18.7279 1.28622 18.2205 1.28571 17.6912V5.92069C1.82571 6.32494 2.50071 6.5625 3.24129 6.5625Z"
    //         fill="black"
    //       />
    //     </svg>
    //   ),
    //   id: "my_courses",
    //   element: <StudentDashBoardMgmnt />,
    // },
    // {
    //   label: "Explore Subjects",
    //   icon: (
    //     <svg
    //       width="17"
    //       height="17"
    //       viewBox="0 0 17 17"
    //       fill="none"
    //       xmlns="http://www.w3.org/2000/svg"
    //     >
    //       <path
    //         d="M9.27273 2.31818V5.40909C9.27273 6.68989 10.3101 7.72727 11.5909 7.72727H14.6818C15.9626 7.72727 17 6.68989 17 5.40909V2.31818C17 1.03739 15.9626 0 14.6818 0H11.5909C10.3101 0 9.27273 1.03739 9.27273 2.31818ZM10.8182 2.31818C10.8182 1.89125 11.164 1.54545 11.5909 1.54545H14.6818C15.1087 1.54545 15.4545 1.89125 15.4545 2.31818V5.40909C15.4545 5.83602 15.1087 6.18182 14.6818 6.18182H11.5909C11.164 6.18182 10.8182 5.83602 10.8182 5.40909V2.31818ZM0 2.31818V14.6818C0 15.9626 1.03739 17 2.31818 17H5.40909C6.68989 17 7.72727 15.9626 7.72727 14.6818V2.31818C7.72727 1.03739 6.68989 0 5.40909 0H2.31818C1.03739 0 0 1.03739 0 2.31818ZM1.54545 2.31818C1.54545 1.89125 1.89125 1.54545 2.31818 1.54545H5.40909C5.83602 1.54545 6.18182 1.89125 6.18182 2.31818V14.6818C6.18182 15.1087 5.83602 15.4545 5.40909 15.4545H2.31818C1.89125 15.4545 1.54545 15.1087 1.54545 14.6818V2.31818ZM9.27273 11.5909V14.6818C9.27273 15.9626 10.3101 17 11.5909 17H14.6818C15.9626 17 17 15.9626 17 14.6818V11.5909C17 10.3101 15.9626 9.27273 14.6818 9.27273H11.5909C10.3101 9.27273 9.27273 10.3101 9.27273 11.5909ZM10.8182 11.5909C10.8182 11.164 11.164 10.8182 11.5909 10.8182H14.6818C15.1087 10.8182 15.4545 11.164 15.4545 11.5909V14.6818C15.4545 15.1087 15.1087 15.4545 14.6818 15.4545H11.5909C11.164 15.4545 10.8182 15.1087 10.8182 14.6818V11.5909Z"
    //         fill="black"
    //       />
    //     </svg>
    //   ),
    //   id: "explore_courses",
    //   // element: <DashBoardStudentCourseMgmnt />,
    // },
    // {
    //   label: "My Reports",
    //   icon: (
    //     <svg
    //       width="16"
    //       height="23"
    //       viewBox="0 0 16 23"
    //       fill="none"
    //       xmlns="http://www.w3.org/2000/svg"
    //     >
    //       <path
    //         d="M5.633 6H3.45086C3.33128 6 3.2166 6.05225 3.13205 6.14525C3.0475 6.23826 3 6.3644 3 6.49593V8.89125C3 9.02278 3.0475 9.14892 3.13205 9.24192C3.2166 9.33493 3.33128 9.38718 3.45086 9.38718H5.633C5.75258 9.38718 5.86725 9.33493 5.95181 9.24192C6.03636 9.14892 6.08386 9.02278 6.08386 8.89125V6.49593C6.08386 6.3644 6.03636 6.23826 5.95181 6.14525C5.86725 6.05225 5.75258 6 5.633 6ZM5.18215 8.39532H3.90171V6.99185H5.18215V8.39532ZM5.633 11.3114H3.45086C3.33128 11.3114 3.2166 11.3636 3.13205 11.4566C3.0475 11.5496 3 11.6758 3 11.8073V14.2026C3 14.3341 3.0475 14.4603 3.13205 14.5533C3.2166 14.6463 3.33128 14.6985 3.45086 14.6985H5.633C5.75258 14.6985 5.86725 14.6463 5.95181 14.5533C6.03636 14.4603 6.08386 14.3341 6.08386 14.2026V11.8073C6.08386 11.6758 6.03636 11.5496 5.95181 11.4566C5.86725 11.3636 5.75258 11.3114 5.633 11.3114ZM5.18215 13.7067H3.90171V12.3032H5.18215V13.7067ZM5.633 16.6227H3.45086C3.33128 16.6227 3.2166 16.675 3.13205 16.768C3.0475 16.861 3 16.9871 3 17.1187V19.5041C3 19.6356 3.0475 19.7617 3.13205 19.8547C3.2166 19.9478 3.33128 20 3.45086 20H5.633C5.75258 20 5.86725 19.9478 5.95181 19.8547C6.03636 19.7617 6.08386 19.6356 6.08386 19.5041V17.1187C6.08386 16.9871 6.03636 16.861 5.95181 16.768C5.86725 16.675 5.75258 16.6227 5.633 16.6227ZM5.18215 19.0181H3.90171V17.6146H5.18215V19.0181ZM7.35978 7.19518C7.24021 7.19518 7.12553 7.24743 7.04098 7.34044C6.95643 7.43344 6.90893 7.55958 6.90893 7.69111C6.90893 7.82264 6.95643 7.94878 7.04098 8.04178C7.12553 8.13479 7.24021 8.18704 7.35978 8.18704H12.5491C12.6687 8.18704 12.7834 8.13479 12.8679 8.04178C12.9525 7.94878 13 7.82264 13 7.69111C13 7.55958 12.9525 7.43344 12.8679 7.34044C12.7834 7.24743 12.6687 7.19518 12.5491 7.19518H7.35978ZM12.5491 12.5066H7.35978C7.24021 12.5066 7.12553 12.5588 7.04098 12.6518C6.95643 12.7448 6.90893 12.871 6.90893 13.0025C6.90893 13.134 6.95643 13.2601 7.04098 13.3532C7.12553 13.4462 7.24021 13.4984 7.35978 13.4984H12.5491C12.6687 13.4984 12.7834 13.4462 12.8679 13.3532C12.9525 13.2601 13 13.134 13 13.0025C13 12.871 12.9525 12.7448 12.8679 12.6518C12.7834 12.5588 12.6687 12.5066 12.5491 12.5066ZM12.5491 17.8229H7.35978C7.24021 17.8229 7.12553 17.8751 7.04098 17.9681C6.95643 18.0611 6.90893 18.1873 6.90893 18.3188C6.90893 18.4503 6.95643 18.5765 7.04098 18.6695C7.12553 18.7625 7.24021 18.8147 7.35978 18.8147H12.5491C12.6687 18.8147 12.7834 18.7625 12.8679 18.6695C12.9525 18.5765 13 18.4503 13 18.3188C13 18.1873 12.9525 18.0611 12.8679 17.9681C12.7834 17.8751 12.6687 17.8229 12.5491 17.8229Z"
    //         fill="black"
    //       />
    //       <path
    //         d="M9.5635 0H6.4365C6.30569 0 6.18024 0.0504835 6.08774 0.140345C5.99524 0.230206 5.94328 0.352084 5.94328 0.479167V2.08917H5.04069C4.70224 2.08953 4.37497 2.20687 4.11743 2.4202C3.85989 2.63353 3.68889 2.92893 3.63502 3.25354H0.493218C0.362409 3.25354 0.236957 3.30403 0.14446 3.39389C0.051964 3.48375 0 3.60563 0 3.73271V22.5208C0 22.6479 0.051964 22.7698 0.14446 22.8597C0.236957 22.9495 0.362409 23 0.493218 23H15.5068C15.6376 23 15.763 22.9495 15.8555 22.8597C15.948 22.7698 16 22.6479 16 22.5208V3.73271C16 3.60563 15.948 3.48375 15.8555 3.39389C15.763 3.30403 15.6376 3.25354 15.5068 3.25354H12.3699C12.314 2.92895 12.1418 2.63401 11.8836 2.42092C11.6255 2.20783 11.2981 2.09031 10.9593 2.08917H10.0567V0.479167C10.0567 0.352084 10.0048 0.230206 9.91226 0.140345C9.81976 0.0504835 9.69431 0 9.5635 0ZM14.9889 22.0417H0.986436V4.21187H3.61036V4.69104C3.61036 4.81812 3.66232 4.94 3.75482 5.02986C3.84731 5.11972 3.97277 5.17021 4.10358 5.17021H11.8964C12.0272 5.17021 12.1527 5.11972 12.2452 5.02986C12.3377 4.94 12.3896 4.81812 12.3896 4.69104V4.21187H15.0136L14.9889 22.0417ZM10.9593 3.0475C11.018 3.0475 11.0761 3.05881 11.1303 3.08078C11.1845 3.10275 11.2337 3.13495 11.2749 3.1755C11.3162 3.21605 11.3488 3.26416 11.3708 3.31704C11.3929 3.36991 11.4039 3.42651 11.4032 3.48354V4.23104H4.59679V3.48354C4.59614 3.42651 4.60714 3.36991 4.62916 3.31704C4.65117 3.26416 4.68377 3.21605 4.72505 3.1755C4.76634 3.13495 4.81549 3.10275 4.86967 3.08078C4.92385 3.05881 4.98198 3.0475 5.04069 3.0475H6.4365C6.56731 3.0475 6.69276 2.99702 6.78526 2.90716C6.87775 2.81729 6.92972 2.69542 6.92972 2.56833V0.958333H9.07028V2.56833C9.07028 2.69542 9.12225 2.81729 9.21474 2.90716C9.30724 2.99702 9.43269 3.0475 9.5635 3.0475H10.9593Z"
    //         fill="black"
    //       />
    //     </svg>
    //   ),
    //   id: "my_reports",
    //   element: <DashBoardStudentReportMgmnt />,
    // },
    {
      label: "Analytics",
      icon: (<AnalyticsIcon/>),
      id: "analytics",
    }
  ];

  // Get active tab from URL
  const getActiveTab = () => {
    const pathSegments = location.pathname.split('/');
    const rolePath = pathSegments[1]; // admin, teacher, student
    
    // For nested routes like /student/Analytics/user/123, we want to match 'Analytics'
    if (pathSegments.length > 2) {
      const tabPath = pathSegments[2]; // my_subjects, Analytics, etc.
      const foundTab = menuItems.find(item => item.id === tabPath);
      if (foundTab) return foundTab;
    }
    
    return menuItems[0]; // Default to first tab
  };

  const selectedTabItem = getActiveTab();

  const handleListItemClick = (item) => {
    if (item.id === 'analytics') {
      // Navigate directly to user-specific analytics page
      const currentUser = getCurrentUser();
      const userId = currentUser.id || currentUser.sub || currentUser.userId;
      navigate(`/student/analytics/user/${userId}`);
    } else {
      navigate(`/student/${item.id}`);
    }
  };

  return (
    <div className={styled.dashboard_main_conatiner}>
      <Box
        sx={{
          // width: { xs: "100%", sm: "100%", md: "98%", lg: "98%", xl: "98%" },
          display:{xs:"", sm: "", md:"grid"} ,
          width: "100%",
          gridTemplateColumns: {
            xs: "1fr",
            md: "1fr 5fr",
            lg: "240px 1fr",
          },
          // gap: "20px",
        }}
      >
        <Box
          className={styled.dashboard_menu_conatiner}
          sx={{
            display: "flex",
            flexDirection: "column",
            borderRight: "1px solid #eee",
          }}
        >
          {/* <Typography
            variant="h6"
            color="textDisabled"
            className={styled.main_menu_heading}
          >
            Main Menu
          </Typography> */}
          <Box>
            <List
              component="nav"
              className={styled.dashboard_main_menu_container}
            >
              {menuItems.map((item) => (
                <ListItemButton
                  key={item.label}
                  selected={selectedTabItem.id === item.id}
                  onClick={() => handleListItemClick(item)}
                  sx={{ borderRadius: "10px" }}
                >
                  <ListItemIcon
                    sx={{
                      fontSize: "22px",
                      minWidth: "30px",
                      "& path": {
                        fill:
                          item.id === selectedTabItem.id
                            ? "#4a90e2 !important"
                            : "black !important",
                      },
                      display: { xs: "none", sm: "flex", md: "flex" },
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText>
                    <Typography
                      fontSize="12px"
                      sx={{ fontWeight: "500" }}
                      color={item.id === selectedTabItem.id ? "primary" : ""}
                    >
                      {item.label}
                    </Typography>
                  </ListItemText>
                </ListItemButton>
              ))}
            </List>
          </Box>
        </Box>
        <Box
          sx={{
            // paddingTop: "10px",
            // backgroundColor:"blue",
            // height: {xs: "100vh" , sm: "100vh",md:"auto"},
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            overflowY: "auto",
            // backgroundColor:"#e0e0e0",
            // width:"100%"
          }}
        >
          {/* <div>
            <Typography variant="h5" sx={{ fontWeight: "500" }}>
              {selectedTabItem.label}
            </Typography>
            <Typography variant="body2">Last update: </Typography>
          </div> */}
          <Outlet />
        </Box>
      </Box>
    </div>
  );
};

export default StudentDashBoardWrapper;
