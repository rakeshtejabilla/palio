import { useState } from "react";
import { Box, IconButton, Typography, TextField } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";

const Assessment_Header = () => {
  const [showSearch, setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState("");

  const handleSearchToggle = () => {
    setShowSearch(!showSearch);
  };

  const handleSearchChange = (event) => {
    setSearchText(event.target.value);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px",
        backgroundColor: "#ffffff",
        boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
        // position: "fixed",
        top: 0,
        // left: "50%",
        // transform: "translateX(-50%)",
        // width: "90%",
        // zIndex: 900,
        borderRadius: "8px",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {/* <IconButton>
          <ArrowBackIcon />
        </IconButton> */}
        <Typography variant="h6" component="div">
          Assessment
        </Typography>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {showSearch && (
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search..."
            value={searchText}
            onChange={handleSearchChange}
            sx={{
              width: "200px",
            }}
          />
        )}
        {/* <IconButton onClick={handleSearchToggle}>
          <SearchIcon />
        </IconButton>
        <IconButton>
          <NotificationsIcon />
        </IconButton>
        <IconButton>
          <AccountCircleIcon />
        </IconButton> */}
      </Box>
    </Box>
  );
};

export default Assessment_Header;
