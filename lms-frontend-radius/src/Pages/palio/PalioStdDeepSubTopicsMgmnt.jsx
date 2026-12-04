import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import PalioStdDeepSubTopicsPage from "./PalioStdDeepSubTopicsPage";

export default function PalioStdDeepSubTopicsManagement() {
  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
      // justifyContent="space-between"
    >
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <PalioStdDeepSubTopicsPage />
      {/* <FooterComponent /> */}
    </Box>
  );
}
