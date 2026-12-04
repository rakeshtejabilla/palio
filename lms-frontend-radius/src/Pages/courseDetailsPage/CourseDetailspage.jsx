import React, { useEffect, useState } from "react";
import { Backdrop, CircularProgress } from "@mui/material";
import HeaderComponent from "../../component/header/HeaderComponent";
import CourseDetailsIntroComponent from "./CourseDetailsIntroComponent";
import CourseDetailsDesc from "./CourseDetailsDesc";
import CourseSuggstionContainer from "./CourseSuggstionContainer";
import CourseContent from "./CourseContent";
import FooterComponent from "../../component/footer/FooterComponent";
import ChatComponentWrapper from "../../component/chat/ChatComponentWrapper";
import { useParams } from "react-router-dom";
import { getCourseApi } from "../../service/services/moduleApi";
import "./CourseDetailsPage.module.css";

function CourseDetailspage() {
  const { id: courseId } = useParams();

  const [courseData, setCourseData] = useState();
  const [isLoading, setLoading] = useState();

  const subscribedIds = JSON.parse(localStorage.getItem("courseIds"));

  const getCourseData = async () => {
    try {
      setLoading(true);
      const { data } = await getCourseApi(courseId);
      if (data?.getCourse) {
        setCourseData(data.getCourse);
      }
    } catch (e) {
      throw e;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCourseData();
  }, []);

  return (
    <div>
      {isLoading ? (
        <Backdrop
          sx={(theme) => ({
            color: "#f7f7f7",
            zIndex: theme.zIndex.drawer + 1,
          })}
          open={isLoading}
        >
          <CircularProgress color="primary" />
        </Backdrop>
      ) : (
        <>
          <HeaderComponent selectedTab={"Courses"} hideTabs={false} />
          <CourseDetailsIntroComponent courseData={courseData} />
          {courseData && courseData.is_subscribed ? (
            ""
          ) : (
            <CourseDetailsDesc courseData={courseData} />
          )}
          {subscribedIds?.length && !subscribedIds.includes(courseId) ? (
            <CourseDetailsDesc courseData={courseData} />
          ) : (
            ""
          )}
          <CourseSuggstionContainer courseData={courseData} />
          <CourseContent courseData={courseData} />
          {/* <ChatComponentWrapper /> */}
          <FooterComponent />
        </>
      )}
    </div>
  );
}

export default CourseDetailspage;
