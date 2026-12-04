import React from "react";
import { Box, Typography, IconButton } from "@mui/material";
import DescriptionIcon from "@mui/icons-material/Description";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import style from "./Assessment_First_Page.module.css";

const Assessment_First_Page = ({ title, dueDate, time }) => {
  return (
    <div>
      <div className={style.maincontainer}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <DescriptionIcon sx={{ fontSize: 40, marginRight: "16px" }} />
            <Box>
              <Typography>Assessment1</Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                {title}
              </Typography>
            </Box>
          </Box>
        </Box>
        <div style={{ display: "flex", alignItems: "center" }}>
          <Typography variant="body2" color="text.secondary">
            Due:11/12/2024 12:40pm {dueDate}, {time}
          </Typography>
          <IconButton>
            <MoreVertIcon />
          </IconButton>
        </div>
      </div>
    </div>
  );
};

export default Assessment_First_Page;
