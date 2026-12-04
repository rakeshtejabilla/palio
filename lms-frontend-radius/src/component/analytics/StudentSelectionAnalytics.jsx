import React, { useEffect, useState } from "react";
import styled from "./StudentSelectionAnalytics.module.css";
import { Box, Typography, CircularProgress } from "@mui/material";
import { getAllUsers } from "../../service/services/userManagmentApi";
import no_file_found_svg from "../../assets/palio/no_file_found_svg.svg";

const StudentSelectionAnalytics = () => {
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalStudents, setTotalStudents] = useState(0);
  const [error, setError] = useState(null);

  const fetchStudents = () => {
    setLoading(true);
    getAllUsers("Student")
      .then((res) => {
        if (res.data) {
          const allUsers = res.data.findAllUsers;
          const students = allUsers.filter(
            (user) => user.role.role_name === "student"
          );
          setUserData(students);
          setTotalStudents(students.length);

          if (students.length === 0) {
            setError("No student data found.");
          }
        } else {
          setError("Unexpected response structure.");
        }
      })
      .catch(() => {
        setError("Failed to fetch student data. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <div className={styled.dashboard_user_mgmnt_conatiner}>
      <div className={styled.dashboard_filter_container}>
        <div className={styled.dashboard_filter_name_info}>
          <Box paddingRight="5px" display="flex" justifyContent="flex-start">
            <Typography fontSize="15px" color="#000" fontWeight="500">
              Total Students:{" "}
              <span style={{ color: "#000000", fontWeight: "500" }}>
                {totalStudents}
              </span>
            </Typography>
          </Box>
        </div>
      </div>

      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "400px",
          }}
        >
          <CircularProgress />
        </Box>
      ) : error ? (
        <Box
          sx={{
            textAlign: "center",
            paddingTop: "50px",
            color: "red",
            fontWeight: "500",
          }}
        >
          <img src={no_file_found_svg} width="40%" height="auto" />
          <Typography variant="h5" color="text.primary" fontWeight="600">
            Sorry, No Students Found
          </Typography>
          {/* {error} */}
        </Box>
      ) : (
        <div className={styled.studentCardsContainer}>
          {userData.map((student, index) => (
            <div key={index} className={styled.studentCard}>
              <Typography fontFamily="Poppins, sans-serif">
                {student.first_name} {student.last_name}
              </Typography>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentSelectionAnalytics;
