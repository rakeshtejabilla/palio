import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Typography,
} from "@mui/material";
import theme from "../theme";
import logo from "../../src/assets/Radius-logo.png";
// import logo from "../../src/assets/CC Logo2.png";

import { useNavigate } from "react-router-dom";

const NotFoundPage = () => {
  const navigate = useNavigate();

  const navigateToHome = () => {
    navigate("/", { replace: true });
  };
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "2rem",
        height: "100svh",
        background: theme.palette.primary.light,
        position: "relative",
      }}
    >
      <Box sx={{ position: "absolute", top: "5%", left: "2%" }}>
        <img src={logo} alt="img" style={{ width: "150px" }}></img>
      </Box>

      <Card sx={{ padding: "2rem" }}>
        <CardContent
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Typography variant="h5">
            404 Page Not Found! (or) you don't have access <br />
            <span style={{ display: "flex", justifyContent: "center" }}>
              Please click on home to go back
            </span>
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
              onClick={navigateToHome}
            >
              <Typography
                sx={{
                  textTransform: "none",
                  fontSize: "18px",
                  fontWeight: "600",
                }}
              >
                Home
              </Typography>
            </Button>
          </Box>
        </CardActions>
      </Card>
    </Box>
  );
};

export default NotFoundPage;
