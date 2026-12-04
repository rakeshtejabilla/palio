import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import PalioDeepSubTopicsPage from "./PalioDeepSubTopicsPage";


export default function PalioDeepSubTopicsManagement() {
  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
    >
      <HeaderComponent selectedTab={""} hideTabs={true} />
      <PalioDeepSubTopicsPage />
      <FooterComponent />
    </Box>
  );
}
