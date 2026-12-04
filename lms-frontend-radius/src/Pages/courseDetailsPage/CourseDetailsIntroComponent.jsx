import { Button, Stack, Typography } from "@mui/material";
import React from "react";
import logo from "../../assets/courseDetailimg.png";

function CourseDetailsIntroComponent({ courseData }) {
  return (
    <Stack direction={"row"} justifyContent={"center"} padding={"30px"}>
      <Stack
        direction={"column"}
        gap={3}
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
          padding: "30px 30px",
          backgroundColor: "white",
          borderRadius: "50px",
        }}
      >
        {/* data.course_image || logoImg */}
        <img
          src={courseData?.course_image || logo}
          alt="img"
          style={{ borderRadius: "12px" }}
          height="auto"
          width="100%"
        />
        <Stack
          // direction={"row"}
          direction={{
            xs: "column",
            sm: "column",
            md: "row",
          }}
          justifyContent={"space-between"}
          // alignItems={"center"}
          // gap={8}
          gap={{xs:2, md:8}}
        >
          <Typography variant="h3">{courseData?.course_title}</Typography>
          <Stack direction={"column"}>
            <Typography variant='body2'>{courseData?.course_description}</Typography>
            {/* <Button
              variant="contained"
              sx={{ fontSize: { xs: "small", sm: "small" } }}
            >
              Know More
            </Button> */}
          </Stack>
        </Stack>
      </Stack>
    </Stack>
  );
}

export default CourseDetailsIntroComponent;
