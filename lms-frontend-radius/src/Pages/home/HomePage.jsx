import React, { useState, useEffect } from "react";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import HomePageIntro from "./HomePageIntro";
import HomePageDetail from "./HomePageDetail";
import AllCourses from "../coursesPage/AllCourses";
import { getAllCourseApi } from "../../service/services/moduleApi";
import HomePageMyTeam from "./HomePageMyTeam";
import { Box, Typography } from "@mui/material";
import styled from "./HomePage.module.css";
// import WelcomePageBanner from '../../assets/imgs/WelcomePageBanner.jpg';

function HomePage() {
  const [allCourse, setAllCourse] = useState();
  const [isLoading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false); // change true to show pop up

  const getAllCoursesData = async () => {
    try {
      setLoading(true);
      const { data } = await getAllCourseApi(true);
      if (data?.getAllCourse) {
        setAllCourse(data.getAllCourse);
        setLoading(false);
      }
    } catch (e) {
      throw e;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // const popupShown = localStorage.getItem("popupShown");

    // if (!popupShown) {
    //   setShowPopup(true);
    //   localStorage.setItem("popupShown", "true");
    // }

    getAllCoursesData();
  }, []);

  const handleClosePopup = () => {
    setShowPopup(false);
  };

  return (
    <>
      <div>
        {
          window.localStorage.getItem("role") === "admin" ? "" : ""
          // <Box display="flex" justifyContent="center">
          //   <Box width="100%" sx={{ backgroundColor: "#4a90e2" }}>
          //     {/* <marquee
          //       direction="left"
          //       // style={{backgroundColor:"rgb(255 114 31)", color:"#ffffff"}}
          //       // behavior="alternate"
          //       // style={{ border: "black 2px solid" }}
          //       // style="border:black 2px solid"
          //     >
          //       <Typography
          //         paddingTop="3px"
          //         paddingBottom={0}
          //         color="#ffffff"
          //         fontWeight="600"
          //         fontFamily=""
          //       >
          //         This is a moving advertising text! Don't miss our amazing
          //         offers.
          //         &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          //         This is a moving advertising text! Don't miss our amazing
          //         offers
          //         &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          //         This is a moving advertising text! Don't miss our amazing
          //         offers
          //         &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          //         This is a moving advertising text! Don't miss our amazing
          //         offers
          //       </Typography>
          //     </marquee> */}
          //   </Box>
          // </Box>
        }
        <Box>
          <HeaderComponent
            selectedTab={"Home"}
            // position={"login"}
            hideTabs={false}
          ></HeaderComponent>
        </Box>
        <HomePageIntro />
        <HomePageDetail />
        <AllCourses
          id="allCourses"
          title={"All Subjects"}
          allCourse={allCourse}
          loading={isLoading}
          screen="home"
        />
        {/* <HomePageMyTeam /> */}
        <FooterComponent />
        {/* {window.localStorage.getItem("role") === "admin"
          ? ""
          : showPopup && (
              <div className={styled.popup}>
                <div className={styled.popup_content}>
                  <span className={styled.close} onClick={handleClosePopup}>
                    &times;
                  </span>
                  <Box padding={2}>
                    <img
                      src="https://media.giphy.com/media/xUPGGDNsLvqsBOhuU0/giphy.gif?cid=790b7611x0pistz1bfl2j4xwsev8lx33f8nuv92ortjhgy5k&ep=v1_gifs_search&rid=giphy.gif&ct=g" // You can replace this with any image or GIF
                      alt="Advertising"
                    />
                  </Box>
                </div>
              </div>
            )} */}
      </div>
    </>
  );
}

export default HomePage;
