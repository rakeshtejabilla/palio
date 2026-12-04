import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import PalioStdSubTopicsPage from "./PalioStdSubTopicsPage";

export default function PalioStdSubTopicsMgnmt() {
  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
      // justifyContent="space-between"
    >
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <PalioStdSubTopicsPage />
      {/* <FooterComponent /> */}
    </Box>
  );
}
