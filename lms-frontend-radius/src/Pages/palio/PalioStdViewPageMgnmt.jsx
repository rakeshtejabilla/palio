import { Box } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import PalioStdViewPage from "./PalioStdViewPage";

export default function PalioStdViewPageMgmnt() {
    return(
        <Box>
            <HeaderComponent hideTabs={true} />
            <PalioStdViewPage />
        </Box>
    )
}