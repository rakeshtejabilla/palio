import * as React from "react";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import logo from "../../assets/aidownload.jpeg";
import { Stack } from "@mui/material";
import PaymentGatewayInitiate from "../../Pages/RazorPayPaymentGateway";

export default function CourseDetailCard({
  Image,
  title,
  description,
  handelDetails,
}) {
  const handleEntoll = () => {
    PaymentGatewayInitiate();
  };
  return (
    <Card sx={{ borderRadius: "20px", padding: "20px" }} elevation={4}>
      <Stack
        direction={"row"}
        justifyContent="space-between"
        alignItems="start"
        gap={4}
      >
        <img src={logo} alt="img"></img>
        <Stack direction="column">
          <Typography variant="h4">AI Course</Typography>
          <Typography variant="body1">
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip ex ea commodo consequat." "Lorem ipsum dolor sit amet,
            consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut
            labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud
            exercitation ullamco laboris nisi ut aliquip ex ea commodo
            consequat."
          </Typography>
        </Stack>
      </Stack>
      <Stack direction="row" sx={{ width: "100%" }} justifyContent={"right"}>
        <Button variant="contained" onClick={handleEntoll}>
          Enroll Crouse
        </Button>
      </Stack>
    </Card>
  );
}
