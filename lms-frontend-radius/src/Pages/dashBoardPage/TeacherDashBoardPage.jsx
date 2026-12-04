import React from "react";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import TeacherDashBoardWrapper from "../../component/dashBoard/TeacherDashBoardWrapper";

const TeacherDashBoardPage = () => {
  return (
    <>
      <HeaderComponent selectedTab={""} hideTabs={true} />
      {/* <DashBoardWrapper /> */}
      <TeacherDashBoardWrapper />
      {/* <FooterComponent /> */}
    </>
  );
};

export default TeacherDashBoardPage;
