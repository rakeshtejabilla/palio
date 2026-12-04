import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import PalioTeacherSubTopicsPage from "./PalioTeacherSubTopicsPage";

export default function PalioTeacherSubTopicsMgnmt() {
  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
    //   justifyContent="space-between"
    >
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <PalioTeacherSubTopicsPage />
      {/* <FooterComponent /> */}
    </Box>
  );
}
