import React from "react";
import styled from "./HomePageIntro.module.css";
import { Button, Typography, Box } from "@mui/material";
import imgOne from "../../assets/img1.png";
import imgTwo from "../../assets/img2.png";
import imgThree from "../../assets/img3.png";

function HomePageIntro() {
  return (
    <div className={styled.homepage_intro_main_container}>
      <Box
        className={styled.homepage_intro_container}
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
        }}
      >
        <div className={styled.homepage_title_box}>
          <Typography variant="h3">
            Where Future Meets
            <br />
            <Typography variant="h3" color="primary" component="span">
              Innovation
            </Typography>
          </Typography>
          {/* <div className={styled.homepage_KnowMoreButton}>
            <Button variant="contained">Know More </Button>
          </div> */}
        </div>
        <Box
          className={styled.homepageintro_phots}
          sx={
            {
              // width: { xs: "20%", sm: "30%", md: "55%", lg: "55%", xl: "65%" },
            }
          }
        >
          <Box className={styled.hide_img}>
            <img
              src={imgTwo}
              alt="photo"
              style={{ width: "100%", height: "100%" }}
            />
          </Box>
          <Box>
            <img
              src={imgOne}
              alt="photo"
              // style={{ width: "100%", height: "100%" }}
              className={styled.block_img}
            />
          </Box>
          <Box className={styled.hide_img}>
            <img
              src={imgThree}
              alt="photo"
              style={{ width: "100%", height: "100%" }}
            />
          </Box>
        </Box>
      </Box>
    </div>
  );
}

export default HomePageIntro;
