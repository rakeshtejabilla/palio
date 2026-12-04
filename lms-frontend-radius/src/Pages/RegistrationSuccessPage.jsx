import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Typography,
} from "@mui/material";
import theme from "../theme";
import logo from "../../src/assets/logo.png";
import { useNavigate } from "react-router-dom";
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';

const RegistrationSuccessPage = () => {
  const navigate = useNavigate();

  const navigateToLogin = () => {
    navigate("/login", { replace: true });
  };
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "2rem",
        height: "100svh",
        background: theme.palette.primary.dark,
        position: "relative",
      }}
    >
      <Box sx={{ position: "absolute", top: "5%", left: "2%" }}>
        <img src={logo} alt="img" style={{ width: "150px" }}></img>
      </Box>

      <Card sx={{ padding: "2rem 6rem" }}>
        <CardContent
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Box>
          <TaskAltOutlinedIcon color="primary" fontSize="large" />
          </Box>
          <Typography variant="h5" fontWeight="500">
            Thank you, registration success
            {/* 404 Page Not Found! (or) you don't have access  */}
            {/* <br /> */}
            {/* <span style={{ display: "flex", justifyContent: "center" }}>
              Please click on home to go back
            </span> */}
          </Typography>
        </CardContent>
        <CardActions
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Box>
            <Button
              variant="contained"
              sx={{ marginX: "20px" }}
              onClick={navigateToLogin}
            >
              <Typography
                sx={{
                  textTransform: "none",
                  fontSize: "18px",
                  fontWeight: "600",
                }}
              >
                Login
              </Typography>
            </Button>
          </Box>
        </CardActions>
      </Card>
    </Box>
  );
};

export default RegistrationSuccessPage;
