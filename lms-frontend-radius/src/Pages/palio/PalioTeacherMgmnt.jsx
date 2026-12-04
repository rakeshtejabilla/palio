import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import PalioTeacherTopics from "./PalioTeacherTopics";

export default function PalioTeacherMgmnt() {
  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
    //   justifyContent="space-between"
    >
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <PalioTeacherTopics />
      {/* <FooterComponent /> */}
    </Box>
  );
}
