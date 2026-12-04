import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import PalioSubTopicsPage from "./PalioSubTopicsPage";

export default function PalioSubTopicsManagement() {
  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
      // justifyContent="space-between"
    >
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <PalioSubTopicsPage />
      {/* <FooterComponent /> */}
    </Box>
  );
}
