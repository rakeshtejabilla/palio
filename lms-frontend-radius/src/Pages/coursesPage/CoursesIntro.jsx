import React from "react";
import styled from "./CoursesIntro.module.css";
import { Button, Typography, Box } from "@mui/material";
import imgOne from "../../assets/img1.png";
import imgTwo from "../../assets/img2.png";
import imgThree from "../../assets/img3.png";

function CoursesIntro() {
  return (
    <div className={styled.coursePage_intro_main_container}>
      <Box
        className={styled.coursePage_intro_container}
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
        }}
      >
        <div className={styled.coursePage_title_box}>
          <Typography variant="h3">
            Welcome to your <br/>
            <Typography variant="h3" component="span" color="primary">
              Advance Learning
            </Typography>{" "}
            Journey
          </Typography>
        </div>
        <Box
          className={styled.coursePageintro_phots}
          sx={{
            width: { xs: "20%", sm: "30%", md: "55%", lg: "55%", xl: "65%" },
          }}
        >
          <img
            src={imgTwo}
            alt="photo"
            style={{ width: "100%", height: "100%" }}
          />
          <img
            src={imgOne}
            alt="photo"
            style={{ width: "100%", height: "100%" }}
          />
          <img
            src={imgThree}
            alt="photo"
            style={{ width: "100%", height: "100%" }}
          />
        </Box>
      </Box>
    </div>
  );
}

export default CoursesIntro;
