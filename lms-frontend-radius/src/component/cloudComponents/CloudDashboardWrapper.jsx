import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    List,
    ListItemIcon,
    ListItemButton,
    ListItemText,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import styled from "./CloudDashboardWrapper.module.css";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import PeopleIcon from "@mui/icons-material/People";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import SchoolIcon from "@mui/icons-material/School";

import PalioSchoolAdminCloudPage from "../../Pages/cloudPages/PalioSchoolAdminCloudPage";
import SchoolsAndAdminsPage from "../../Pages/cloudPages/SchoolsAndAdminsPage";
import SuperAdminDashboardPage from "../../Pages/cloudPages/SuperAdminDashboardPage";
import AcademicContentPage from "../../Pages/cloudPages/AcademicContentPage";
import UserManagementPage from "../../Pages/cloudPages/UserManagementPage";
import BulkImportPage from "../../Pages/cloudPages/BulkImportPage";
import BulkExportPage from "../../Pages/cloudPages/BulkExportPage";
import PalioManagementPage from "../../Pages/cloudPages/PalioManagementPage";
import CloudAnalyticsPage from "../../Pages/cloudPages/analytics/CloudAnalyticsPage";
import CloudHeaderComponent from "./CloudHeaderComponent";
import { getCurrentUser } from "../../utils/getCurrentUser";

const CloudDashboardWrapper = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState("dashboard");
    const currentUser = getCurrentUser();

    useEffect(() => {
        window.scrollTo(0, 0);

        // Set active tab based on current route
        if (location.pathname.includes('/analytics')) {
            setActiveTab("analytics");
        }
    }, [location.pathname]);

    // Define menu items based on user role
    const getMenuItems = () => {
        if (currentUser?.role === "superadmin") {
            return [
                {
                    label: "Dashboard",
                    icon: <DashboardIcon fontSize="small" />,
                    id: "dashboard",
                    element: <SuperAdminDashboardPage />,
                    path: "/cloud/dashboard"
                },
                {
                    label: "Schools",
                    icon: <SchoolIcon fontSize="small" />,
                    id: "schools",
                    element: <SchoolsAndAdminsPage />,
                    path: "/cloud/dashboard"
                },
                {
                    label: "Academic Content",
                    icon: <AutoStoriesIcon fontSize="small" />,
                    id: "academic",
                    element: <AcademicContentPage />,
                    path: "/cloud/dashboard"
                },
                {
                    label: "User Management",
                    icon: <PeopleIcon fontSize="small" />,
                    id: "users",
                    element: <UserManagementPage />,
                    path: "/cloud/dashboard"
                },
                {
                    label: "Bulk Import",
                    icon: <CloudUploadIcon fontSize="small" />,
                    id: "import",
                    element: <BulkImportPage />,
                    path: "/cloud/dashboard"
                },
                {
                    label: "Bulk Export",
                    icon: <FileDownloadIcon fontSize="small" />,
                    id: "export",
                    element: <BulkExportPage />,
                    path: "/cloud/dashboard"
                },
                {
                    label: "Palio Management",
                    icon: <LibraryBooksIcon fontSize="small" />,
                    id: "palio",
                    element: <PalioManagementPage />,
                    path: "/cloud/dashboard"
                },
                {
                    label: "Analytics",
                    icon: <AnalyticsIcon fontSize="small" />,
                    id: "analytics",
                    element: <CloudAnalyticsPage />,
                    path: "/cloud/analytics"
                }
            ];
        } else {
            // For admin users, show School Cloud Dashboard
            return [
                {
                    label: "Dashboard",
                    icon: <DashboardIcon fontSize="small" />,
                    id: "dashboard",
                    element: <PalioSchoolAdminCloudPage />,
                    path: "/cloud/dashboard"
                }
            ];
        }
    };

    const menuItems = getMenuItems();

    const handleMenuClick = (item) => {
        setActiveTab(item.id);
        if (location.pathname !== item.path) {
            navigate(item.path);
        }
    };

    const getCurrentElement = () => {
        const currentItem = menuItems.find(item => item.id === activeTab);
        return currentItem ? currentItem.element : menuItems[0].element;
    };

    return (
        <>
            <CloudHeaderComponent />
            <Box className={styled.dashboard_main_conatiner}>
                <Box className={styled.dashboard_menu_conatiner}>
                    <List>
                        {menuItems.map((item) => (
                            <ListItemButton
                                key={item.id}
                                onClick={() => handleMenuClick(item)}
                                sx={{
                                    backgroundColor: activeTab === item.id ? "#e3f2fd" : "transparent",
                                    borderRadius: "8px",
                                    marginBottom: "4px",
                                    "&:hover": {
                                        backgroundColor: activeTab === item.id ? "#e3f2fd" : "#f5f5f5",
                                    },
                                }}
                            >
                                <ListItemIcon
                                    sx={{
                                        color: activeTab === item.id ? "#1976d2" : "#666",
                                        minWidth: "40px",
                                    }}
                                >
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.label}
                                    sx={{
                                        "& .MuiListItemText-primary": {
                                            fontSize: "14px",
                                            fontWeight: activeTab === item.id ? "600" : "400",
                                            color: activeTab === item.id ? "#1976d2" : "#333",
                                        },
                                    }}
                                />
                            </ListItemButton>
                        ))}
                    </List>
                </Box>
                <Box className={styled.dashboard_content_container}>
                    {getCurrentElement()}
                </Box>
            </Box>
        </>
    );
};

export default CloudDashboardWrapper;