import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Menu from '@mui/material/Menu';
import logo from "../../assets/Radius-logo.png";
import Avatar from '@mui/material/Avatar/Avatar';
import { blue } from '@mui/material/colors';
import { cloudUserLogoutAPI } from '../../service/services/cloud/userService';
import { getCurrentUser } from '../../utils/getCurrentUser';
import { Logout } from '@mui/icons-material';



const CloudHeaderComponent = () => {
    const [auth, setAuth] = React.useState(true);
    const [anchorEl, setAnchorEl] = React.useState(null);

    const userDetails = getCurrentUser()

    // const handleChange = (event) => {
    //     setAuth(event.target.checked);
    // };

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = async () => {
      try {
       const response = await cloudUserLogoutAPI();
       console.log("Logout Response:", response);
        if (response.data.cloudLogout) {
          setAuth(false);
        }

        if (response.errors) {
          console.error("Errors during logout:", response.errors);
          throw response.errors;
        }
      } catch (error) {
        console.error("Logout error:", error);
      }
      finally {
        handleClose();
        window.localStorage.removeItem("token");
        window.location.reload();
      }
    };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" sx={{background: "white"}}>
        <Toolbar>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ mr: 2 }}
          >
           <img src={logo} alt="img" style={{ width: "80px" }}></img>
          </IconButton>
          <Typography
            variant="h6"
            component="div"
            sx={{
              flexGrow: 1,
              fontWeight: 800,
              color: "#1e1b4b",
              letterSpacing: "0.5px",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            {userDetails?.role === "superadmin"
              ? "PALIO \u2014 Super Admin Panel"
              : "PALIO \u2014 School Portal"}
          </Typography>
          {auth && (
            <div>
              <IconButton
                size="large"
                aria-label="account of current user"
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleMenu}
              >
                <Avatar sx={{ bgcolor: blue[600], width: 36, height: 36, fontSize: "14px", fontWeight: 700 }}>
                  {userDetails?.first_name?.charAt(0) || "U"}
                  {userDetails?.last_name?.charAt(0) || "A"}
                </Avatar>
              </IconButton>
              <Menu
                id="menu-appbar"
                anchorEl={anchorEl}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right',
                }}
                keepMounted
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                open={Boolean(anchorEl)}
                onClose={handleClose}
              >
                <MenuItem disabled>{userDetails.email}</MenuItem>
                <MenuItem disabled>{userDetails.first_name} {userDetails.last_name}</MenuItem>
                <MenuItem onClick={handleLogout} sx={{color: "red"}}>Logout <Logout sx={{paddingLeft: "10px", color: "red"}}/></MenuItem>
              </Menu>
            </div>
          )}
        </Toolbar>
      </AppBar>
    </Box>
  )
}

export default CloudHeaderComponent;