import React from "react";
import styled from "./HomePageMyTeam.module.css";
import { Grid2, Typography, Box } from "@mui/material";
import profile from "../../assets/Rectangle 37.png";
import bargavi from "../../assets/Bhargavi.jpeg";
import Rajesh from "../../assets/Rajesh.jpg";
import Revathipati from "../../assets/Revathipati.jpg";
import VijayPatro from "../../assets/VijayPatro.jpg";

function HomePageMyTeam() {
  const img = [
    { img: bargavi, name: "B. Bhargavi", position: "Artificial Intelligence" },
    { img: Rajesh, name: "Rajesh", position: "3D Printing Technology" },
    {
      img: Revathipati,
      name: "Revathipati",
      position: " Embedded Systems & IoT",
    },
    {
      img: VijayPatro,
      name: "VijayPatro",
      position: "Robotics",
    },
  ];
  return (
    <div className={styled.myteam_main_conatiner}>
      <Box
        className={styled.myteam_conatiner}
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
        }}
      >
        <div className={styled.myTeam_Heading}>
          <Typography variant="h6">Meet Our Team of Experts</Typography>
        </div>
        <Grid2
          container
          spacing={2}
          sx={{
            display: "flex",
            flexWrap: {
              xs: "nowrap",
              sm: "nowrap",
              md: "wrap",
              lg: "wrap",
              xl: "wrap",
            },
            justifyContent: "space-between",
            overflowX: { xs: "auto", sm: "auto" },
          }}
        >
          {img.map((data) => {
            return (
              <Grid2
                size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                key={data.name}
                sx={{
                  width: {
                    xs: "85%",
                    sm: "85%",
                    md: "24%",
                    lg: "22%",
                    xl: "22%",
                  },
                  flexShrink: 0,
                }}
              >
                <Box>
                  <img
                    style={{
                      borderRadius: "40px",
                      width: "100%",
                      height: "100%",
                    }}
                    // src={data.img}
                    alt="img"
                  ></img>
                </Box>
                {/* <Typography variant="subtitle1">{data.name}</Typography>
                <Typography variant="caption">{data.position}</Typography> */}
              </Grid2>
            );
          })}
        </Grid2>
      </Box>
    </div>
  );
}

export default HomePageMyTeam;
