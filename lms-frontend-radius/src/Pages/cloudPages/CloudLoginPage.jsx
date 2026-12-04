
import styled from "../authPages/Login.module.css";
import { Box } from "@mui/material";
import CloudLoginComponent from "../../component/cloudComponents/CloudLoginComponent";
import Palio from "../../assets/imgs/Palio.jpeg"
import logo from "../../assets/RadiusLogo.png";

const CloudLoginPage = () => {
  return (
    <Box className={styled.main_container_login}>
        <Box
          className={styled.login_container}
          sx={{
            width: { xs: "auto", sm: "auto", md: "85%" },
            display: "grid",
            gridTemplateColumns: { xs: "8fr", sm: "8fr", md: "1fr 1fr" },
            boxShadow:3,
          }}
        >
          <Box sx={{ display:{xs:"flex", md:"none"}}} justifyContent="center" paddingY={1} >
            <img src={logo} height="auto" width="220px" />
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px",
            }}
          >
              <CloudLoginComponent />

          </Box>
          <Box sx={{ display: { xs: "none", sm: "none", md: "contents" } }}>
            <img src={Palio}  style={{width:"100%",height:"auto"}}/>
          </Box>
        </Box>
      </Box>
  )
}

export default CloudLoginPage