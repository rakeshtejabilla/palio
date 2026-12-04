import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import PalioPage from "./PalioPage";
import PalioTopics from "./PalioTopics";

export default function PalioManagement() {
  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
    >
      <HeaderComponent selectedTab={""} hideTabs={true} />
      {/* <PalioPage /> */}
      <PalioTopics />
      <FooterComponent />
    </Box>
  );
}
