import React from "react";
import styled from "./FooterComponent.module.css";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import footerImg from "../../assets/cclogogr2.png";
import { Typography, Box, IconButton, Button } from "@mui/material";
import { Facebook } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

function FooterComponent() {
  const navigate = useNavigate();

  const handleHomeButton = () => {
    navigate("/");
    window.scrollTo(0, 0);
  };

  const handleCoursesButton = () => {
    navigate("/courses");
  };

  const handleBootcampButton = () => {
    // navigate("/bootcamp");
    // console.log("click");
    window.open("https://bootcamps.cc/", "_blank");
  };

  return (
    <div className={styled.footer_main_container}>
      <Box
        className={styled.footer_container}
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
        }}
      >
        <div className={styled.footer_body1}>
          <Box
            sx={{
              display: "flex",
              flexWrap:{xs:"wrap", md:"nowrap"},
              gap: {
                xs: "20px",
                sm: "20px",
                md: "80px",
                lg: "90px",
                xl: "90px",
              },
            }}
          >
            <div className={styled.footer_all}>
              <div><Typography fontWeight="600">All</Typography></div>
              <div className={styled.footer_all_content}>
                {/* <div>Home</div> */}
                <Button
                  sx={{
                    padding: "0px",
                    display: "flex",
                    justifyContent: "flex-start",
                    width: "1px",
                  }}
                  onClick={() => handleHomeButton()}
                >
                  <Typography color="#fff" textTransform="none" fontWeight="300">
                    Home
                  </Typography>
                </Button>
                <Button
                  sx={{
                    padding: "0px",
                    display: "flex",
                    justifyContent: "flex-start",
                    width: "1px",
                  }}
                  onClick={() => handleCoursesButton()}
                >
                  <Typography color="#fff" textTransform="none" fontWeight="300">
                    Courses
                  </Typography>
                </Button>
                {/* <Button
                  sx={{
                    padding: "0px",
                    display: "flex",
                    justifyContent: "flex-start",
                    width: "1px",
                  }}
                  onClick={() => handleBootcampButton()}
                >
                  <Typography color="#fff" textTransform="none" fontWeight="300">
                    Bootcamp
                  </Typography>
                </Button> */}
                {/* <Button
                  sx={{
                    padding: "0px",
                    display: "flex",
                    justifyContent: "flex-start",
                    width:"1px",
                  }}
                  onClick={() => handleCareersButton()}
                >
                  <Typography
                    color="#fff"
                    textTransform="none"
                  >
                    Careers
                  </Typography>
                </Button>
                <Button
                  sx={{
                    padding: "0px",
                    display: "flex",
                    justifyContent: "flex-start",
                    width:"1px",
                  }}
                  onClick={() => handleServicesButton()}
                >
                  <Typography
                    color="#fff"
                    textTransform="none"
                  >
                    Services
                  </Typography>
                </Button> */}
                {/* <div>Course</div>
                <div>RoadMap</div>
                <div>Careers</div>
                <div>services</div> */}
              </div>
            </div>
            <div className={styled.footer_all}>
              <div><Typography fontWeight="500">
                Radius (Corporate Office-1)
                </Typography> 
                </div>
              <div className={styled.footer_all_content}>
                <div>
                  <div>
                    Plot No 37, Mithra Hills, Hyder Nagar, Hyderabad, Telangana
                    500072
                  </div>
                </div>
              </div>
            </div>
            <div className={styled.footer_all}>
              <div><Typography fontWeight="600">Contact Us</Typography></div>
              <div className={styled.footer_all_content}>
                <div>
                  <p>+91 88866 10365</p>
                  <p>hello@radiusedutech.com</p>
                </div>
                {/* <div>Home</div>
                            <div>Home</div>
                            <div>Home</div>
                            <div>Home</div> */}
              </div>
            </div>
          </Box>
          {/* <div className={styled.foorter_getIntouch}>Get In Touch</div> */}
        </div>
        {/* <div className={styled.footer_socialmedia}>
          <div>Follow :</div>
          <div className={styled.icons}>
            <IconButton
              href="https://www.linkedin.com/company/commonscollective/"
              target="_blank"
              style={{ color: "lightgray" }}
            >
              <LinkedInIcon />
            </IconButton>
            <IconButton
              href="https://www.instagram.com/commons_collective?utm_source=qr&igsh=MXY4dndqbDAxZnhiOA=="
              target="_blank"
              style={{ color: "lightgray" }}
            >
              <InstagramIcon />
            </IconButton>
            <IconButton
              href="https://www.facebook.com/share/14vZLRp6gT/"
              target="_blank"
              style={{ color: "lightgray" }}
            >
              <Facebook />
            </IconButton>
          </div>
        </div> */}
        <div className={styled.footer_log0}>
          {/* <img style={{ width: "100%" }} src={footerImg} alt="logo"></img> */}
        </div>
        <div className={styled.footer_copyrights}>
          <Typography variant="body2">
            copyright@2024 Radius
          </Typography>
          <Typography variant="body2">Version :0.0.1</Typography>
        </div>
      </Box>
    </div>
  );
}

export default FooterComponent;
