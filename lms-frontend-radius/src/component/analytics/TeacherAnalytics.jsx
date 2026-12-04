import React from "react";
import { Box } from "@mui/material";
import TopicSelectionAnalytics from "./TopicSelectionAnalytics";
import StudentSelectionAnalytics from "./StudentSelectionAnalytics";
import PropTypes from "prop-types";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
// import theme from "../../theme";

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box
          sx={{
            p: 2,
            backgroundColor: "#fff",
            borderBottomLeftRadius: "10px",
            borderBottomRightRadius: "10px",
            border: "1px solid #ddd",
            borderTopWidth: "0px ",
            boxShadow: 1,
          }}
        >
          {children}
        </Box>
      )}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const TeacherAnalytics = () => {
  // const [activeButton, setActiveButton] = useState("Topics");

  const [value, setValue] = React.useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  // const StyledButton = styled(Button)(({ theme }) => ({
  //   textTransform: "none",
  //   fontWeight: 600,
  //   fontSize: "1rem",
  //   padding: "8px 24px",
  //   borderRadius: 0,
  //   border: "none",
  //   "&.MuiButton-contained": {
  //     backgroundColor: theme.palette.primary.main,
  //     color: theme.palette.primary.contrastText,
  //     boxShadow: "none",
  //   },
  //   "&.MuiButton-outlined": {
  //     backgroundColor: "transparent",
  //     color: theme.palette.text.primary,
  //     border: "none",
  //     "&:hover": {
  //       backgroundColor: theme.palette.action.hover,
  //     },
  //   },
  // }));

  return (
    <Box sx={{ width: "100%" }}>
      <Box
      // sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label="basic tabs example"
          TabIndicatorProps={{ style: { display: "none" } }}
          variant="fullWidth"
        >
          <Tab
            label="Subjects"
            {...a11yProps(0)}
            sx={{
              width: "50%",
              backgroundColor: value === 0 ? "#ffffff" : "transparent",
              borderTopLeftRadius: 10,
              borderTopRightRadius: 10,
              border: value === 0 && "1px solid #ddd",
              borderBottom: value === 0 ? "none" : "1px solid #ddd",
              fontFamily: "Poppins",
            }}
          />
          <Tab
            label="Students List"
            {...a11yProps(1)}
            sx={{
              width: "50%",
              backgroundColor: value === 1 ? "#ffffff" : "transparent",
              borderTopLeftRadius: 10,
              borderTopRightRadius: 10,
              border: value === 1 && "1px solid #ddd",
              borderBottom: value === 1 ? "none" : "1px solid #ddd",
              fontFamily: "Poppins",
            }}
          />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <TopicSelectionAnalytics />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <StudentSelectionAnalytics />
      </CustomTabPanel>
      {/* <CustomTabPanel value={value} index={2}>
        Item Three
      </CustomTabPanel> */}
    </Box>
  );
};

export default TeacherAnalytics;
