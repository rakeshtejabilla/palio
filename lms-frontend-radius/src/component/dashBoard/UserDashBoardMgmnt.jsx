import React from "react";
import styled from "./UserDashBoardMgmnt.module.css";
import { Box, Typography } from "@mui/material";

const UserDashBoardMgmnt = () => {
  return (
    <Box id="dashboard">
      <div className={styled.dashboard_content_mgmnt_conatiner}>
        <Box sx={{ padding: "20px" }}>
          <Typography variant="h6">Admin Dashboard</Typography>
        </Box>
      </div>
      <Box sx={{ padding: "20px" }}>
        <Typography variant="h6">Subjects</Typography>
      </Box>
    </Box>
  );
};

export default UserDashBoardMgmnt;
