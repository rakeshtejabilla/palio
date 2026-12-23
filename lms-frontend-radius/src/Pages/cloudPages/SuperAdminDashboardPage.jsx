import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  FormControl,
  Select,
  MenuItem,
  CircularProgress,
  IconButton,
  Avatar,
  Grid,
  Paper,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import AutoStoriesIcon from "@mui/icons-material/AutoStories";
import FolderIcon from "@mui/icons-material/Folder";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import SchoolAndAdminTabs from "../../component/cloudComponents/SchoolAndAdminTabs";
import BackupPanel from "./BackupPanel";

import { getAllSchoolsAPI } from "../../service/services/cloud/schoolService";
import { getAllUsersAPI } from "../../service/services/cloud/userService";
import {
  getCloudClassesAPI,
  getCloudSubjectsAPI,
  getCloudTopicsAPI,
  getCloudPracticeQuestionsAPI,
  getSchoolAllocatedSubjectsAPI,
} from "../../service/services/cloud/curriculumService";

const SuperAdminDashboardPage = () => {
  const [selectedSchool, setSelectedSchool] = useState("global");
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalSchools: 0,
    activeSchools: 0,
    totalTeachers: 0,
    totalStudents: 0,
    totalClasses: 0,
    totalSubjects: 0,
    totalTopics: 0,
    practiceQuestions: 0,
  });

  const [allUsers, setAllUsers] = useState([]);
  const [allClasses, setAllClasses] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);

  useEffect(() => {
    loadGlobalData();
  }, []);

  const loadGlobalData = async () => {
    try {
      setLoading(true);
      const [schoolsRes, usersRes, classesRes, subjectsRes, topicsRes, questionsRes] =
        await Promise.allSettled([
          getAllSchoolsAPI(),
          getAllUsersAPI(),
          getCloudClassesAPI(),
          getCloudSubjectsAPI(),
          getCloudTopicsAPI(),
          getCloudPracticeQuestionsAPI(),
        ]);

      const schoolList =
        schoolsRes.status === "fulfilled"
          ? schoolsRes.value?.data?.getSchools || []
          : [];
      const userList =
        usersRes.status === "fulfilled"
          ? usersRes.value?.data?.cloudUsers || []
          : [];
      const classList =
        classesRes.status === "fulfilled"
          ? classesRes.value?.data?.cloudClasses || []
          : [];
      const subjectList =
        subjectsRes.status === "fulfilled"
          ? subjectsRes.value?.data?.cloudSubjects || []
          : [];
      const topicList =
        topicsRes.status === "fulfilled"
          ? topicsRes.value?.data?.cloudTopics || []
          : [];
      const questionList =
        questionsRes.status === "fulfilled"
          ? questionsRes.value?.data?.cloudPracticeQuestions || []
          : [];

      setSchools(schoolList);
      setAllUsers(userList);
      setAllClasses(classList);
      setAllSubjects(subjectList);

      const teachers = userList.filter(
        (u) => u.role?.name?.toLowerCase() === "teacher"
      );
      const students = userList.filter(
        (u) => u.role?.name?.toLowerCase() === "student"
      );

      setStats({
        totalSchools: schoolList.length,
        activeSchools: schoolList.length,
        totalTeachers: teachers.length,
        totalStudents: students.length,
        totalClasses: classList.length,
        totalSubjects: subjectList.length,
        totalTopics: topicList.length,
        practiceQuestions: questionList.length,
      });
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSchoolChange = async (event) => {
    const schoolId = event.target.value;
    setSelectedSchool(schoolId);

    if (schoolId === "global") {
      const teachers = allUsers.filter(
        (u) => u.role?.name?.toLowerCase() === "teacher"
      );
      const students = allUsers.filter(
        (u) => u.role?.name?.toLowerCase() === "student"
      );
      setStats((prev) => ({
        ...prev,
        totalTeachers: teachers.length,
        totalStudents: students.length,
        totalSubjects: allSubjects.length,
        totalClasses: allClasses.length,
      }));
    } else {
      // Filter stats for the selected school
      const schoolTeachers = allUsers.filter(
        (u) =>
          u.school?.id === schoolId &&
          u.role?.name?.toLowerCase() === "teacher"
      );
      const schoolStudents = allUsers.filter(
        (u) =>
          u.school?.id === schoolId &&
          u.role?.name?.toLowerCase() === "student"
      );

      try {
        const allocRes = await getSchoolAllocatedSubjectsAPI(schoolId);
        const allocated = allocRes?.data?.schoolAllocatedSubjects || [];
        setStats((prev) => ({
          ...prev,
          totalTeachers: schoolTeachers.length,
          totalStudents: schoolStudents.length,
          totalSubjects: allocated.length,
        }));
      } catch (e) {
        setStats((prev) => ({
          ...prev,
          totalTeachers: schoolTeachers.length,
          totalStudents: schoolStudents.length,
        }));
      }
    }
  };

  const selectedSchoolObj = schools.find((s) => s.id === selectedSchool);
  const currentSchoolName =
    selectedSchool === "global"
      ? "All Schools (Global)"
      : selectedSchoolObj?.name || "Selected School";

  const statCards = [
    {
      title: "Total Schools",
      value: stats.totalSchools,
      icon: <SchoolIcon sx={{ color: "#0284c7", fontSize: 24 }} />,
      bgColor: "#e0f2fe",
    },
    {
      title: "Active Schools",
      value: stats.activeSchools,
      icon: <CheckCircleOutlineIcon sx={{ color: "#16a34a", fontSize: 24 }} />,
      bgColor: "#dcfce7",
    },
    {
      title: "Total Teachers",
      value: stats.totalTeachers,
      icon: <PeopleAltIcon sx={{ color: "#9333ea", fontSize: 24 }} />,
      bgColor: "#f3e8ff",
    },
    {
      title: "Total Students",
      value: stats.totalStudents,
      icon: <PersonIcon sx={{ color: "#ea580c", fontSize: 24 }} />,
      bgColor: "#ffedd5",
    },
    {
      title: "Total Classes",
      value: stats.totalClasses,
      icon: <MenuBookIcon sx={{ color: "#0d9488", fontSize: 24 }} />,
      bgColor: "#ccfbf1",
    },
    {
      title: "Total Subjects",
      value: stats.totalSubjects,
      icon: <AutoStoriesIcon sx={{ color: "#2563eb", fontSize: 24 }} />,
      bgColor: "#dbeafe",
    },
    {
      title: "Total Topics",
      value: stats.totalTopics,
      icon: <FolderIcon sx={{ color: "#65a30d", fontSize: 24 }} />,
      bgColor: "#ecfccb",
    },
    {
      title: "Practice Questions",
      value: stats.practiceQuestions,
      icon: <ChatBubbleOutlineIcon sx={{ color: "#7c3aed", fontSize: 24 }} />,
      bgColor: "#ede9fe",
    },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, backgroundColor: "#f8fafc", minHeight: "100vh" }}>
      {/* Top Bar matching screenshot */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: "#1e1b4b",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            {selectedSchool === "global"
              ? "Global Dashboard"
              : `${currentSchoolName} Dashboard`}
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
            {selectedSchool === "global"
              ? "Platform-wide statistics across all schools"
              : `Curriculum and user statistics for ${currentSchoolName}`}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ minWidth: 220 }}>
            <Typography
              variant="caption"
              sx={{ color: "#64748b", display: "block", mb: 0.5, fontWeight: 500 }}
            >
              Viewing School
            </Typography>
            <FormControl size="small" fullWidth>
              <Select
                value={selectedSchool}
                onChange={handleSchoolChange}
                sx={{
                  backgroundColor: "#fff",
                  borderRadius: "8px",
                  fontSize: "14px",
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#cbd5e1",
                  },
                }}
              >
                <MenuItem value="global">All Schools (Global)</MenuItem>
                {schools.map((school) => (
                  <MenuItem key={school.id} value={school.id}>
                    {school.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          {/* <IconButton sx={{ mt: 2 }}>
            <Avatar sx={{ width: 36, height: 36, bgcolor: "#3b82f6" }}>
              <AccountCircleIcon fontSize="medium" />
            </Avatar>
          </IconButton> */}
        </Box>
      </Box>

      {/* Stats Cards Grid - 2 rows of 4 cards matching Image 2 */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2.5}>
          {statCards.map((card, idx) => (
            <Grid item xs={12} sm={6} md={3} key={idx}>
              <Card
                sx={{
                  borderRadius: "14px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                  border: "1px solid #f1f5f9",
                  backgroundColor: "#ffffff",
                  transition: "transform 0.15s, box-shadow 0.15s",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  },
                }}
              >
                <CardContent
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    p: 2.5,
                    "&:last-child": { pb: 2.5 },
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      backgroundColor: card.bgColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 700,
                        color: "#0f172a",
                        lineHeight: 1.1,
                        fontSize: "28px",
                      }}
                    >
                      {card.value}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#64748b",
                        fontSize: "13px",
                        fontWeight: 500,
                        mt: 0.5,
                      }}
                    >
                      {card.title}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <BackupPanel />

      {/* Previous Dashboard Version: Schools & Administration Section
      <Box sx={{ mt: 4 }}>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: "14px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#ffffff",
          }}
        >
          <Box sx={{ mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#1e1b4b" }}>
              Schools &amp; Administration
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              Manage registered schools, administrative users, curriculum and allocations
            </Typography>
          </Box>
          <SchoolAndAdminTabs />
        </Paper>
      </Box> */}
    </Box>
  );
};

export default SuperAdminDashboardPage;
