import React from "react";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import DashBoardWrapper from "../../component/dashBoard/DashBoardWrapper";

const AdminDashBoardPage = () => {
  return (
    <>
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <DashBoardWrapper />
      {/* <FooterComponent /> */}
    </>
  );
};

export default AdminDashBoardPage;
