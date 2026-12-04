import React, { useState, useEffect } from "react";

import styled from "./DashBoardStudentCourseReportMgmnt.module.css";
import { Box, Typography } from "@mui/material";

// import AllCourses from "../../Pages/coursesPage/AllCourses";
// import { getAllCourseApi } from "../../service/services/moduleApi";

// const DashBoardStudentCourseMgmnt = () => {
//   return (
//     <div className={styled.dashboard_student_report_mgmnt_conatiner}>
//       <Box id="explore_courses">
//         <Typography variant="h6">Explore Courses</Typography>
//       </Box>
//     </div>
//   );
// };

function DashBoardStudentCourseMgmnt() {
  const [allCourse, setAllCourse] = useState();
  const [isLoading, setLoading] = useState(false);

  const getAllCoursesData = async () => {
    try {
      setLoading(true);
      const { data } = await getAllCourseApi();
      if (data?.getAllCourse) {
        setAllCourse(data.getAllCourse);
        setLoading(false);
      }
    } catch (e) {
      throw (e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllCoursesData();
  }, []);

  return (
    <>
      <div className={styled.dashboard_student_report_mgmnt_conatiner}>
        <Box id="explore_courses">
          <Typography variant="h6">Explore Subjects</Typography>
        </Box>
      </div>
      <div className={styled.dashboard_student_explore_courses_container}>
        {/* <AllCourses
        id="allCourses"
        // title={"ALL Courses"}
        allCourse={allCourse}
        loading={isLoading}
      /> */}
      </div>
    </>
  );
}

export default DashBoardStudentCourseMgmnt;
