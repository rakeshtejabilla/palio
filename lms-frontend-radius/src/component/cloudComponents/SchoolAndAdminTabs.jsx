import * as React from "react";
import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import { Button } from "@mui/material";
import SchoolsTableComponent from "./SchoolsTableComponent";
import AdminUsersTableComponent from "./AdminUsersTableComponent";
import CreateSchoolDialog from "./CreateSchoolDialog";
import CreateAdminUserDialog from "./CreateAdminUserDialog";
import CloudCurriculumManager from "./CloudCurriculumManager";
import CloudContentAllocation from "./CloudContentAllocation";
import { getAllAdminUserAPI } from "../../service/services/cloud/userService";
import AddIcon from "@mui/icons-material/Add";
import { schoolsDataSingleton } from "../../utils/schoolsDataSingleton";

const SchoolAndAdminTabs = () => {
  const [value, setValue] = React.useState("1");
  const [openSchoolDialog, setOpenSchoolDialog] = React.useState(false);
  const [openAdminDialog, setOpenAdminDialog] = React.useState(false);
  const [tableLoading, setTableLoading] = React.useState(false);
  const [schoolsData, setSchoolsData] = React.useState([]);
  const [adminUsersData, setAdminUsersData] = React.useState([]);

  const getSchoolsAPI = async (forceRefresh = false) => {
    try {
      setTableLoading(true);
      if (forceRefresh) {
        schoolsDataSingleton.reset();
      }
      // Use shared singleton to get cached schools data or make API call if needed
      const data = await schoolsDataSingleton.getData();
      setSchoolsData(data.schools || []);
    } catch (error) {
      console.error("Error fetching schools:", error);
      setSchoolsData([]);
    } finally {
      setTableLoading(false);
    }
  };

  const getAdminUsersAPI = async () => {
    try {
      setTableLoading(true);
      const response = await getAllAdminUserAPI();
      if (response && response.data) {
        setAdminUsersData(response.data.cloudUsers);
      }
      if (response && response.errors) {
        console.error("Errors fetching admin users:", response.errors);
        throw response.errors;
      }
    } catch (error) {
      console.error("Error fetching admin users:", error);
    } finally {
      setTableLoading(false);
    }
  };

  const handleChange = (event, newValue) => {
    if (newValue === "1") {
      getSchoolsAPI();
    } else if (newValue === "2") {
      getAdminUsersAPI();
    }

    setValue(newValue);
  };

  const handleSchoolDialogClose = () => {
    setOpenSchoolDialog(false);
  };

  React.useEffect(() => {
    getSchoolsAPI();
  }, []);

  return (
    // <div>SchoolAndAdminTabs</div>
    <Box sx={{ width: "100%", typography: "body1" }}>
      <TabContext value={value}>
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          {value === "1" && (
            <Button
              variant="contained"
              sx={{
                float: "right",
                marginBottom: "10px",
                textTransform: "none",
              }}
              onClick={() => setOpenSchoolDialog(true)}
            >
              <AddIcon sx={{ paddingRight: "10px" }} /> Add New School
            </Button>
          )}
          {value === "2" && (
            <Button
              variant="contained"
              sx={{
                float: "right",
                marginBottom: "10px",
                textTransform: "none",
              }}
              onClick={() => setOpenAdminDialog(true)}
            >
              <AddIcon sx={{ paddingRight: "10px" }} /> Add New Admin User
            </Button>
          )}
          <TabList onChange={handleChange} aria-label="lab API tabs example">
            <Tab label="Schools" sx={{ textTransform: "none" }} value="1" />
            <Tab label="Admin Users" sx={{ textTransform: "none" }} value="2" />
            {/* <Tab label="Curriculum Management" sx={{ textTransform: "none" }} value="3" /> */}
            <Tab label="School Content Allocation" sx={{ textTransform: "none" }} value="4" />
          </TabList>
        </Box>
        <TabPanel value="1" sx={{ paddingX: "0px" }}>
          <SchoolsTableComponent
            schoolsData={schoolsData}
            isLoading={tableLoading}
            getSchoolsAPI={getSchoolsAPI}
          />
        </TabPanel>
        <TabPanel value="2" sx={{ paddingX: "0px" }}>
          <AdminUsersTableComponent
            adminUsersData={adminUsersData}
            isLoading={tableLoading}
          />
        </TabPanel>
        <TabPanel value="3" sx={{ paddingX: "0px" }}>
          <CloudCurriculumManager />
        </TabPanel>
        <TabPanel value="4" sx={{ paddingX: "0px" }}>
          <CloudContentAllocation />
        </TabPanel>
      </TabContext>

      <CreateSchoolDialog
        openSchoolDialog={openSchoolDialog}
        handleSchoolDialogClose={handleSchoolDialogClose}
        getSchoolsAPI={getSchoolsAPI}
      />
      <CreateAdminUserDialog
        openAdminDialog={openAdminDialog}
        handleAdminDialogClose={() => setOpenAdminDialog(false)}
        schoolsData={schoolsData}
        getAdminUsersAPI={getAdminUsersAPI}
      />
    </Box>
  );
};

export default SchoolAndAdminTabs;
