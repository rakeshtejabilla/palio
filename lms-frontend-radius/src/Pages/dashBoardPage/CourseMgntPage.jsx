import React from "react";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import CourseMgntWrapper from '../../component/courseMgnt/CourseMgntWrapper'

const CourseMgntPage = () => {
  return (
    <>
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <CourseMgntWrapper />
      <FooterComponent />
    </>
  );
};

export default CourseMgntPage;
