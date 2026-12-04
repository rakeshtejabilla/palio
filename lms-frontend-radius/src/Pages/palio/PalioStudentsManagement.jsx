import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import PalioStudentTopics from "./PalioStudentTopics";

export default function PalioStudentsManagement() {
  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
      // justifyContent="space-between"
    >
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <PalioStudentTopics />
      {/* <FooterComponent /> */}
    </Box>
  );
}
