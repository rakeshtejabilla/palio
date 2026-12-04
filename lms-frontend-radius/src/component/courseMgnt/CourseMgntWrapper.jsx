import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  Typography,
  Box,
  Backdrop,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import styled from "./CourseMgntWrapper.module.css";
import CourseMgntTitle from "./CourseMgntTitle";
import CourseMgntDetails from "./CourseMgntDetails";
import CourseMgntRating from "./CourseMgntRating";
import CourseMgntPrice from "./CourseMgntPrice";
import CourseMgntLearningIntro from "./CourseMgntLearningIntro";
import CourseMgntSuggested from "./CourseMgntSuggested";
import CourseMgntTopics from "./CourseMgntTopics";
import {
  createCourseAPI,
  createCourseRestAPI,
  getCourseApi,
  updateCourseAPI,
  updateCourseRestApi,
} from "../../service/services/moduleApi";

const CourseMgntWrapper = () => {
  const { id: courseId } = useParams();
  const location = useLocation();

  const navigate = useNavigate();
  const navigateBackToDashBoard = () => {
    navigate("/dashboard");
  };
  // const [initialCourseData, setInitialCourseData] = useState(null);
  // const [hasChanges, setHasChanges] = useState(false);

  // const [originalCourseInfo, setOriginalCourseInfo] = useState({});
  // const [isSaveButtonEnabled, setIsSaveButtonEnabled] = useState(false);

  const [storedCourseInfo, setStoredCourseInfo] = useState({});
  const [screenLoader, setScreenLoader] = useState(false);
  const [nextAndBack, setNextAndBack] = useState("back");
  const [selectedTab, setSelectedTab] = useState("suggested");
  const [isBtnLoading, setBtnloading] = useState(false);
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "warning",
  });

  const handleCloseToast = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setToast((prev) => ({ ...prev, open: false }));
  };

  const courseInfo = useRef({
    course_title: storedCourseInfo.course_title ?? "",
    course_description: storedCourseInfo.course_description ?? "",
    course_content: storedCourseInfo.course_content ?? [
      { title: "Lessons", value: "0" },
    ],
    course_price: storedCourseInfo.course_price ?? "0",
    course_discount_price: storedCourseInfo.course_discount_price ?? "00.00",
    skill_level: storedCourseInfo.skill_level ?? "BEGINNER",
    what_you_will_learn: storedCourseInfo.what_you_will_learn ?? [],
    topic: storedCourseInfo.topic ?? [],
    // is_published: storedCourseInfo.is_published ?? true,
    suggested_courses: storedCourseInfo.suggested_courses ?? [],
    // course_image: storedCourseInfo.course_image ?? "",
  });

  useEffect(() => {
    courseInfo.current = {
      course_title: storedCourseInfo.course_title ?? "",
      course_description: storedCourseInfo.course_description ?? "",
      course_content: storedCourseInfo.course_content ?? [
        { title: "Lessons", value: "0" },
      ],
      course_price: storedCourseInfo.course_price ?? "0",
      course_discount_price: storedCourseInfo.course_discount_price ?? "00.00",
      skill_level: storedCourseInfo.skill_level ?? "BEGINNER",
      what_you_will_learn: storedCourseInfo.what_you_will_learn ?? [],
      topic: storedCourseInfo.topic ?? [],
      is_published: false,
      suggested_courses: storedCourseInfo.suggested_courses ?? [],
      // course_image: storedCourseInfo.course_image ?? "",
    };
  }, [storedCourseInfo]);

  // useEffect(() => {
  //   const hasChanged =
  //     storedCourseInfo.course_title !== originalCourseInfo.course_title ||
  //     storedCourseInfo.course_description !==
  //       originalCourseInfo.course_description ||
  //     JSON.stringify(storedCourseInfo.course_content) !==
  //       JSON.stringify(originalCourseInfo.course_content) ||
  //     storedCourseInfo.course_price !== originalCourseInfo.course_price ||
  //     storedCourseInfo.course_discount_price !==
  //       originalCourseInfo.course_discount_price ||
  //     storedCourseInfo.skill_level !== originalCourseInfo.skill_level ||
  //     JSON.stringify(storedCourseInfo.what_you_will_learn) !==
  //       JSON.stringify(originalCourseInfo.what_you_will_learn) ||
  //     JSON.stringify(storedCourseInfo.topic) !==
  //       JSON.stringify(originalCourseInfo.topic) ||
  //     JSON.stringify(storedCourseInfo.suggested_courses) !==
  //       JSON.stringify(originalCourseInfo.suggested_courses) ||
  //     storedCourseInfo.course_image !== originalCourseInfo.course_image;

  //   setIsSaveButtonEnabled(hasChanged);

  //   console.log("storedCourseInfo in useEffect:", storedCourseInfo);
  //   console.log("originalCourseInfo in useEffect:", originalCourseInfo);
  //   console.log("isSaveButtonEnabled:", hasChanged);
  // }, [storedCourseInfo, originalCourseInfo]);

  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setHasChanges(hasCourseChanged());
  //   }, 500);

  //   return () => clearInterval(interval);
  // }, [initialCourseData]);

  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setHasChanges(hasCourseChanged());
  //   }, 500);

  //   return () => clearInterval(interval);
  // }, [initialCourseData]);

  // const saveCourseData = (key, value) => {
  //   courseInfo.current[key] = value;
  // };

  // const saveCourseData = (key, value) => {
  //   // Trim string values only
  //   const processedValue =
  //     typeof value === "string" ? value.trimStart() : value;
  //   courseInfo.current[key] = processedValue;
  // };

  // const saveCourseData = (key, value) => {
  //   const processedValue =
  //     value === null
  //       ? null
  //       : typeof value === "string"
  //         ? value.trimStart()
  //         : value;

  //   courseInfo.current[key] = processedValue;
  //   // DO NOT directly update storedCourseInfo here
  // };

  // const saveCourseData = (key, value) => {
  //   const processedValue =
  //     value === null
  //       ? null
  //       : typeof value === "string"
  //         ? value.trimStart()
  //         : value;

  //   courseInfo.current[key] = processedValue;
  //   // Directly update storedCourseInfo to trigger the useEffect for button state
  //   setStoredCourseInfo((prev) => ({ ...prev, [key]: processedValue }));
  // };

  const saveCourseData = (key, value) => {
    // Trim string values only if they're not null
    const processedValue =
      value === null
        ? null
        : typeof value === "string"
          ? value.trimStart()
          : value;

    courseInfo.current[key] = processedValue;
  };

  // const saveCourseData = (key, value) => {
  //   const processedValue =
  //     value === null
  //       ? null
  //       : typeof value === "string"
  //         ? value.trimStart()
  //         : value;

  //   courseInfo.current[key] = processedValue;

  //   // Immediately check if changes exist after updating courseInfo
  //   setHasChanges(hasCourseChanged());
  // };

  // const validateCourseData = () => {
  //   const { course_title, course_price, course_discount_price } =
  //     courseInfo.current;

  //   if (!course_title || course_title.trim() === "") {
  //     return { isValid: false, message: "Course title is required" };
  //   }

  //   if (!course_price || isNaN(course_price) || parseFloat(course_price) <= 0) {
  //     return {
  //       isValid: false,
  //       message: "Original price must be greater than 0",
  //     };
  //   }

  //   if (
  //     course_discount_price &&
  //     parseFloat(course_discount_price) >= parseFloat(course_price)
  //   ) {
  //     return {
  //       isValid: false,
  //       message: "Discount price must be lower than original price",
  //     };
  //   }

  //   return { isValid: true };
  // };

  const validateCourseData = () => {
    const { course_title, course_price, course_discount_price } =
      courseInfo.current;

    if (!course_title || course_title.trim() === "") {
      return { isValid: false, message: "Course title is required" };
    }

    // Validate original price
    if (!course_price || isNaN(course_price) || parseFloat(course_price) <= 0) {
      return {
        isValid: false,
        message: "Original price must be a greater than 0",
      };
    }

    // Validate discount price if provided
    if (course_discount_price) {
      const discount = parseFloat(course_discount_price);
      const original = parseFloat(course_price);

      if (isNaN(discount) || discount <= 0) {
        return {
          isValid: false,
          message: "Discount price must be a positive number",
        };
      }
      if (discount >= original) {
        return {
          isValid: false,
          message: "Discount price must be lower than original price",
        };
      }
    }

    return { isValid: true };
  };

  const showValidationError = (message) => {
    // You'll need to add a toast state similar to other components
    setToast({
      open: true,
      message: message,
      severity: "warning",
    });
  };

  const handleCreateCourse = async (is_published) => {
    const validation = validateCourseData();
    if (!validation.isValid) {
      showValidationError(validation.message);
      return;
    }

    try {
      courseInfo.is_published = is_published;
      setBtnloading(true);
      const data = await createCourseRestAPI(courseInfo.current);
      setStoredCourseInfo(data);
      handleNextAndBack("next");
    } catch (e) {
      throw e;
    } finally {
      setBtnloading(false);
    }
  };

  const handleUpdateSavedChanges = async (is_published) => {
    const validation = validateCourseData();
    if (!validation.isValid) {
      showValidationError(validation.message);
      return;
    }

    try {
      courseInfo.current.is_published = is_published;
      const data = await updateCourseRestApi(courseId, courseInfo.current);
      setStoredCourseInfo(data);
      handleNextAndBack("next");
    } catch (e) {
      throw e;
    }
  };

  const handleSaveChanges = async () => {
    if (courseId) {
      handleUpdateSavedChanges(true);
    } else {
      // setStoredCourseInfo((prev) => ({ ...prev, is_published: true }))
      handleCreateCourse(true);
    }
  };

  // const handleSaveChanges = async () => {
  //   const validation = validateCourseData();
  //   if (!validation.isValid) {
  //     showValidationError(validation.message);
  //     return;
  //   }

  //   try {
  //     setBtnloading(true);
  //     const dataToSave = { ...courseInfo.current, is_published: true };
  //     let data;
  //     if (courseId) {
  //       data = await updateCourseRestApi(courseId, dataToSave);
  //     } else {
  //       data = await createCourseRestAPI(dataToSave);
  //     }
  //     setStoredCourseInfo(data);
  //     setOriginalCourseInfo(data); // Update original info after save
  //     handleNextAndBack("next");
  //   } catch (e) {
  //     console.error("Error saving changes:", e);
  //     setToast({
  //       open: true,
  //       message: "Error saving changes",
  //       severity: "error",
  //     });
  //   } finally {
  //     setBtnloading(false);
  //   }
  // };

  // const hasCourseChanged = () => {
  //   if (!initialCourseData) return false;
  //   const current = courseInfo.current;
  //   const initial = initialCourseData;

  //   const isContentChanged =
  //     JSON.stringify(current.course_content) !==
  //     JSON.stringify(initial.course_content);
  //   const isLearningChanged =
  //     JSON.stringify(current.what_you_will_learn) !==
  //     JSON.stringify(initial.what_you_will_learn);
  //   const isSuggestedChanged =
  //     JSON.stringify(current.suggested_courses) !==
  //     JSON.stringify(initial.suggested_courses);

  //   return (
  //     current.course_title !== initial.course_title ||
  //     current.course_description !== initial.course_description ||
  //     current.course_price !== initial.course_price ||
  //     current.course_discount_price !== initial.course_discount_price ||
  //     current.skill_level !== initial.skill_level ||
  //     current.course_image !== initial.course_image ||
  //     isContentChanged ||
  //     isSuggestedChanged ||
  //     isLearningChanged
  //   );
  // };

  // const handleSaveAsDraft = async () => {
  //   if (courseId) {
  //     delete courseInfo.current.is_published;
  //     try {
  //       setBtnloading(true);
  //       const data = await updateCourseRestApi(courseId, courseInfo.current);
  //       setStoredCourseInfo(data);
  //       if (data?.topic.length >= 1) {
  //         navigate(`/admin-course-view-page/${data?.course_id}`);
  //       } else {
  //         handleNextAndBack("next");
  //       }
  //     } catch (e) {
  //       console.log(e);
  //     } finally {
  //       setBtnloading(false);
  //     }
  //   } else {
  //     // setStoredCourseInfo((prev) => ({ ...prev, is_published: false }))
  //     handleCreateCourse(false);
  //   }
  // };

  const handleSaveAsDraft = async () => {
    const validation = validateCourseData();
    if (!validation.isValid) {
      showValidationError(validation.message);
      return;
    }

    let data;
    try {
      setBtnloading(true);
      let dataToSave = courseInfo.current;
      if (courseId) {
        delete dataToSave.is_published;
        data = await updateCourseRestApi(courseId, dataToSave);
        setStoredCourseInfo(data);
        // setOriginalCourseInfo(data);
      } else {
        data = await createCourseRestAPI({
          ...dataToSave,
          is_published: false,
        });
        setStoredCourseInfo(data);
        // setOriginalCourseInfo(data);
        // console.log("Save successful, API response:", data);
        // setStoredCourseInfo(data);
        // setOriginalCourseInfo(data);
        // console.log("storedCourseInfo after save:", data);
        // console.log("originalCourseInfo after save:", data);
      }

      if (storedCourseInfo?.topic?.length >= 1) {
        navigate(`/admin-course-view-page/${storedCourseInfo?.course_id}`);
      } else {
        handleNextAndBack("next");
      }
    } catch (e) {
      throw e;
      // console.log("Error saving as draft:", e);
      // setToast({
      //   open: true,
      //   message: "Error saving as draft",
      //   severity: "error",
      // });
    } finally {
      setBtnloading(false);
    }
  };

  const handleSaveEditCourse = async () => {
    const validation = validateCourseData();
    if (!validation.isValid) {
      showValidationError(validation.message);
      return;
    }

    let data;
    try {
      setBtnloading(true);
      let dataToSave = courseInfo.current;
      if (courseId) {
        delete dataToSave.is_published;
        data = await updateCourseRestApi(courseId, dataToSave);
        setStoredCourseInfo(data);
      } else {
        data = await createCourseRestAPI({
          ...dataToSave,
          is_published: false,
        });
        setStoredCourseInfo(data);
      }
    } catch (e) {
      throw e;
    } finally {
      setBtnloading(false);
      if (data.course_id === courseId) {
        setToast({
          open: true,
          message: "Course saved successfully",
          severity: "success",
        });
      } else {
        setToast({
          open: true,
          message: "Error saving the course",
          severity: "error",
        });
      }
      // console.log(data.course_id);
    }
  };

  const handleNext = () => {
    if (storedCourseInfo?.topic?.length >= 1) {
      navigate(`/admin-course-view-page/${storedCourseInfo?.course_id}`);
    } else {
      handleNextAndBack("next");
    }
  };

  // const handleSaveAsDraft = async () => {
  //   const validation = validateCourseData();
  //   if (!validation.isValid) {
  //     showValidationError(validation.message);
  //     return;
  //   }

  //   try {
  //     setBtnloading(true);

  //     // Prepare the data to send
  //     const payload = {
  //       ...courseInfo.current,
  //       // Explicitly handle image data
  //       course_image: courseInfo.current.course_image || "null",
  //       // Remove the file object as it shouldn't be sent directly
  //       file: undefined,
  //     };

  //     if (courseId) {
  //       // For update operation
  //       delete payload.is_published;
  //       const data = await updateCourseRestApi(courseId, payload);
  //       setStoredCourseInfo(data);

  //       // Check if we should navigate to view page
  //       if (data?.topic?.length >= 1) {
  //         navigate(`/admin-course-view-page/${data.course_id}`);
  //         return;
  //       }
  //     } else {
  //       // For create operation
  //       const data = await createCourseRestAPI({
  //         ...payload,
  //         is_published: false,
  //       });
  //       setStoredCourseInfo(data);

  //       // Check if we should navigate to view page
  //       if (data?.topic?.length >= 1) {
  //         navigate(`/admin-course-view-page/${data.course_id}`);
  //         return;
  //       }
  //     }

  //     // Default navigation if not viewing
  //     handleNextAndBack("next");
  //   } catch (e) {
  //     console.error("Error saving course:", e);
  //     setToast({
  //       open: true,
  //       message: "Failed to save course. Please try again.",
  //       severity: "error",
  //     });
  //   } finally {
  //     setBtnloading(false);
  //   }
  // };

  const getCourseDataReload = () => {
    getCourseData();
  };

  const getCourseData = async () => {
    try {
      setScreenLoader(true);
      const { data } = await getCourseApi(
        courseId ?? storedCourseInfo.course_id
      );
      if (data?.getCourse) {
        setStoredCourseInfo(data.getCourse);
        // setOriginalCourseInfo(data.getCourse);
        // console.log("Initial storedCourseInfo:", data.getCourse);
        // console.log("Initial originalCourseInfo:", data.getCourse);
        // setInitialCourseData(data.getCourse);
      }
    } catch (e) {
      throw e;
      // console.error("Error fetching course data:", e);
      // setToast({
      //   open: true,
      //   message: "Error fetching course data",
      //   severity: "error",
      // });
    } finally {
      setScreenLoader(false);
    }
  };

  const handleNextAndBack = async (value) => {
    // if (value === "next") {
    //   await handleSaveChanges();
    // }
    setNextAndBack(value);
  };

  useEffect(() => {
    if (courseId) {
      getCourseData();
    }
  }, [courseId]);

  useEffect(() => {
    // Check if we have a selected component in the navigation state
    if (location.state?.selectedComponent === "topics") {
      getCourseDataReload();
      setNextAndBack("next");
    }
  }, [location]);

  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setHasChanges(hasCourseChanged());
  //   }, 500);

  //   return () => clearInterval(interval);
  // }, [initialCourseData]);

  // console.log(courseInfo.current,"disc");

  return (
    <>
      {nextAndBack === "back" ? (
        <div className={styled.course_mgnt_main_conatiner}>
          {screenLoader ? (
            <Backdrop
              sx={(theme) => ({
                color: "#f7f7f7",
                zIndex: theme.zIndex.drawer + 1,
              })}
              open={screenLoader}
            >
              <CircularProgress color="primary" />
            </Backdrop>
          ) : (
            <Box
              sx={{
                width: {
                  xs: "100%",
                  sm: "100%",
                  md: "75%",
                  lg: "75%",
                  xl: "75%",
                },
                display: "grid",
                gap: "20px",
              }}
            >
              <Box>
                <Button onClick={() => navigateBackToDashBoard()}>
                  <Typography
                    sx={{
                      textTransform: "none",
                      display: "flex",
                      alignItems: "center",
                    }}
                    color="primary"
                  >
                    <ArrowBackIcon sx={{ marginRight: "5px" }} /> Back to
                    dashboard
                  </Typography>
                </Button>
              </Box>
              <Box className={styled.course_mgnt_conatiners}>
                <CourseMgntTitle
                  saveCourseData={saveCourseData}
                  storedCourseInfo={storedCourseInfo}
                  // updateStoredCourseInfo={setStoredCourseInfo}
                />
              </Box>
              <Box
                className={styled.course_mgnt_details_conatiners}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "9fr 3fr",
                  gap: "20px",
                }}
              >
                <CourseMgntDetails
                  saveCourseData={saveCourseData}
                  storedCourseInfo={storedCourseInfo}
                />
                <CourseMgntRating />
              </Box>
              <Box className={styled.course_mgnt_conatiners}>
                <CourseMgntPrice
                  saveCourseData={saveCourseData}
                  storedCourseInfo={storedCourseInfo}
                />
              </Box>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1.5fr",
                  gap: "20px",
                }}
              >
                <Box className={styled.course_mgnt_conatiners}>
                  <CourseMgntLearningIntro
                    saveCourseData={saveCourseData}
                    storedCourseInfo={storedCourseInfo}
                  />
                </Box>
                <Box className={styled.course_mgnt_conatiners}>
                  <CourseMgntSuggested
                    saveCourseData={saveCourseData}
                    storedCourseInfo={storedCourseInfo}
                  />
                </Box>
              </Box>
              <Box
                className={styled.course_mgnt_details_conatiners}
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  padding: "30px",
                }}
              >
                {/* Save & Publish button */}
                {/* <Button
                  variant="contained"
                  size="large"
                  onClick={handleSaveChanges}
                >
                  <Typography sx={{ textTransform: "none" }}>
                    Save & Publish
                  </Typography>
                </Button> */}
                {!courseId && (
                  <Button
                    variant="contained"
                    size="large"
                    disabled={isBtnLoading}
                    onClick={handleSaveAsDraft}
                  >
                    {isBtnLoading ? (
                      <CircularProgress size="24px" />
                    ) : (
                      <Typography sx={{ textTransform: "none" }}>
                        Save & Next
                      </Typography>
                    )}
                  </Button>
                )}
                {courseId && (
                  <Box display="flex" gap={2}>
                    <Button
                      variant="contained"
                      size="large"
                      // disabled={!hasChanges || isBtnLoading}
                      // disabled={isBtnLoading || !isSaveButtonEnabled}
                      disabled={isBtnLoading}
                      onClick={handleSaveEditCourse}
                    >
                      {isBtnLoading ? (
                        <CircularProgress size="24px" />
                      ) : (
                        <Typography sx={{ textTransform: "none" }}>
                          Save
                        </Typography>
                      )}
                    </Button>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={handleNext}
                    >
                      <Typography sx={{ textTransform: "none" }}>
                        Next
                      </Typography>
                    </Button>
                  </Box>
                )}
                {/* <Button
                  variant="contained"
                  size="large"
                  color="white"
                  onClick={() => handleNextAndBack("next")}
                >
                  <Typography sx={{ textTransform: "none", color: "black" }}>
                    Save & Next
                  </Typography>
                </Button> */}
              </Box>
            </Box>
          )}
        </div>
      ) : (
        <CourseMgntTopics
          handleNextAndBack={handleNextAndBack}
          storedCourseInfo={storedCourseInfo}
          saveCourseData={saveCourseData}
          getCourseDataReload={getCourseDataReload}
          handleSaveChanges={handleSaveChanges}
        />
      )}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default CourseMgntWrapper;
