import React from "react";
import HeaderComponent from "../../component/header/HeaderComponent";
// import FooterComponent from "../../component/footer/FooterComponent";
import StudentDashBoardWrapper from "../../component/dashBoard/StudentDashBoardWrapper";
import { Outlet, useLocation } from 'react-router-dom';

const StudentDashBoardPage = () => {
  const location = useLocation();
  // Show dashboard wrapper for main dashboard routes, but not for radiusLearning
  const showDashboardWrapper = location.pathname.startsWith('/student') && 
    !location.pathname.includes('radiusLearning');

  return (
    <>
      <HeaderComponent selectedTab={""} hideTabs={true} />
      {showDashboardWrapper ? <StudentDashBoardWrapper /> : <Outlet />}
      {/* <Box sx={{minHeight:"70vh"}}>
      </Box> */}
      {/* <FooterComponent /> */}
    </>
  );
};

export default StudentDashBoardPage;
