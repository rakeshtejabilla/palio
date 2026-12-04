import React, { useEffect, useState } from "react";
import styled from "./StudentDashBoardMgmnt.module.css";
import { Box, Typography } from "@mui/material";
import AllCourses from "../../Pages/coursesPage/AllCourses";
import {
  getAllCourseApi,
  getAllSubscribedCoursesApi,
} from "../../service/services/moduleApi";

import MyCoursesKidImage from "../../assets/MyCoursesKidImage.png";
import { getCurrentUser } from "../../utils/getCurrentUser";

function StudentDashBoardMgmnt() {
  const [allCourse, setAllCourse] = useState([]);
  const [allSubscribedCourses, setAllSubscribedCourses] = useState([]);
  const [isLoading, setLoading] = useState(false);
  const [courseProgress, setCourseProgress] = useState({});
  const currentUser = getCurrentUser();

  const studentId = currentUser.sub;
  const getUserName = currentUser.first_name;

  // Function to get progress from localStorage for all subscribed courses
  const getLocalProgressData = (subscribedCourses) => {
    const progressData = {};

    subscribedCourses.forEach((course) => {
      const savedProgress = localStorage.getItem(
        `courseProgress_${course.course_id}`
      );
      if (savedProgress) {
        progressData[course.course_id] = JSON.parse(savedProgress);
      } else {
        // Default progress if not found
        progressData[course.course_id] = {
          completed_topics: 0,
          total_topics: 1, // Avoid division by zero
          progress_percentage: 0,
        };
      }
    });

    return progressData;
  };

  const getAllCoursesData = async () => {
    try {
      setLoading(true);
      const { data } = await getAllCourseApi();
      const getSubscribedCourses = await getAllSubscribedCoursesApi();

      if (data?.getAllCourse) {
        setAllCourse(data.getAllCourse);
      }

      if (getSubscribedCourses?.data?.getSubscribedCourses) {
        const subscribedCourses =
          getSubscribedCourses.data.getSubscribedCourses;
        setAllSubscribedCourses(subscribedCourses);

        // Get progress data from localStorage
        const progressData = getLocalProgressData(subscribedCourses);
        setCourseProgress(progressData);
      }
    } catch (e) {
      console.error("Error fetching courses:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllCoursesData();
  }, []);

  return (
    <Box id="dashboard">
      <div
        className={styled.dashboard_content_mgmnt_conatiner}
        style={{
          backgroundImage: `
          linear-gradient(to right, #4a90e2, rgba(255, 255, 255, 0)),
          url(${MyCoursesKidImage})
        `,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
        }}
      >
        <Box sx={{ padding: "20px" }}>
          <Typography variant="h6" sx={{ fontWeight: "600" }}>
            Hello, {getUserName}
          </Typography>
        </Box>
      </div>

      <Box sx={{ marginTop: "20px" }}>
        {studentId && (
          <AllCourses
            id="myCourses"
            title={"My Subjects"}
            screen="dashboard"
            allCourse={allSubscribedCourses}
            progressData={courseProgress}
            loading={isLoading}
          />
        )}
      </Box>
    </Box>
  );
}

export default StudentDashBoardMgmnt;
