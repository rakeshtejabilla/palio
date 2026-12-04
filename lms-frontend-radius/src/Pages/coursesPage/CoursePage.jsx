import React, { useEffect, useState } from "react";
import HeaderComponent from "../../component/header/HeaderComponent";
import FooterComponent from "../../component/footer/FooterComponent";
import AllCourses from "./AllCourses";
import {
  getAllCourseApi,
  getAllSubscribedCoursesApi,
} from "../../service/services/moduleApi";
import { Box } from "@mui/material";

function CoursePage() {
  const [allCourse, setAllCourse] = useState([]);
  const [allSubscribedCourses, setAllSubscribedCourses] = useState([]);
  const [isLoading, setLoading] = useState(false);
  const [adminPage, setAdminPage] = useState(false);

  const studentId = window.localStorage.getItem("studentId");

  const getAllCoursesData = async () => {
    try {
      setLoading(true);
      const { data } = await getAllCourseApi();
      // console.log(data);
      const getSubscribedCourses = await getAllSubscribedCoursesApi();
      if (data?.getAllCourse) {
        setAllCourse(data.getAllCourse);
      }
      if (getSubscribedCourses && getSubscribedCourses.data) {
        setAllSubscribedCourses(getSubscribedCourses.data.getSubscribedCourses);
      }
    } catch (e) {
      throw e;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const getRole = window.localStorage.getItem("role");
    if (getRole === "admin") {
      setAdminPage(true);
    }
    getAllCoursesData();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <HeaderComponent selectedTab={"Courses"} hideTabs={false} />
      <Box sx={{ minHeight: "65vh" }}>
        {adminPage
          ? ""
          : studentId && (
              <AllCourses
                id="myCourses"
                title={"Subjects"}
                allCourse={allSubscribedCourses}
              />
            )}
        <AllCourses
          id="allCourses"
          title={"All Subjects "}
          allCourse={allCourse}
          loading={isLoading}
          screen="courses"
        />
      </Box>
      <FooterComponent />
    </>
  );
}

export default CoursePage;
