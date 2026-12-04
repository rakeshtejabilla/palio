import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import PalioTeacherDeepSubTopicsPage from "./PalioTeacherDeepSubTopicsPage";


export default function PalioTeacherDeepSubTopicsManagement() {
  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
    //   justifyContent="space-between"
    >
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <PalioTeacherDeepSubTopicsPage />
      {/* <FooterComponent /> */}
    </Box>
  );
}
