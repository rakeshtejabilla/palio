import React, { useState } from "react";
import { Box, Typography, Rating } from "@mui/material";
import CustomSwitch from "../CustomComponents/CustomSwitch";

const CourseMgntRating = () => {
  const [value, setValue] = useState(2);
  const [toggled, setToggle] = useState(false);

  const handleToggleSwitch = () => {
    setToggle((prev) => !prev);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "10px",
      }}
    >
      <CustomSwitch defaultValue={toggled} onChange={handleToggleSwitch} />
      <Typography>Rating</Typography>
      <Rating
        value={value}
        onChange={(event, newValue) => {
          setValue(newValue);
        }}
        disabled={!toggled}
      />
    </Box>
  );
};

export default CourseMgntRating;
