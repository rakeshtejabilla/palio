import { Button, Rating, Stack, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ArticleIcon from "@mui/icons-material/Article";
import DownloadIcon from "@mui/icons-material/Download";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import displayRazorpay from "../RazorPayPaymentGateway";
import { json, useNavigate, useParams } from "react-router-dom";
import { getCurrentUser } from "../../utils/getCurrentUser";

function CourseDetailsDesc({ courseData }) {
  const navigate = useNavigate();

  const currentUser = getCurrentUser();

  const { id: courseId } = useParams();

  const [isAddToCart, setProceedToCart] = useState(false);
  const [adminPage, setAdminPage] = useState(false);

  const [cartCount, setCartCount] = useState(0);
  const [totalCourseTime, setTotalCourseTime] = useState(0);

  useEffect(() => {
    const items = JSON.parse(localStorage.getItem("cartItems")) || [];
    const getRole = currentUser.role;
    if (items.includes(courseId)) {
      setProceedToCart(true);
    }
    setCartCount(items.length);
    if (getRole === "admin") {
      setAdminPage(true);
    }
    if (courseData) {
      let totalTime = 0;

      courseData?.topic?.forEach((topic) => {
        const subTopicTime = topic?.subTopic?.reduce((sum, sub) => {
          return sum + (sub?.time || 0);
        }, 0);

        const quizTime =
          topic?.quiz?.reduce((sum, quiz) => sum + (quiz?.time || 0), 0) || 0;

        totalTime += subTopicTime + quizTime;
      });

      const formatTime = (minutes) => {
        const hrs = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hrs > 0 ? `${hrs}h` : ""} ${mins}m`;
      };

      setTotalCourseTime(totalTime === 0 ? "3hrs" : formatTime(totalTime));
    }
  }, []);

  const handleAddToCart = () => {
    if (!isAddToCart) {
      const items = localStorage.getItem("cartItems");
      const getItems = [];
      if (items) {
        getItems.push(...JSON.parse(items));
      }
      getItems.push(courseData.course_id);
      localStorage.setItem(
        "cartItems",
        JSON.stringify([...new Set([...getItems])])
      );
      setCartCount(getItems.length);
      window.location.reload();
    } else {
      navigate("/cart");
    }
  };

  const handlePayment = async (discountPrice) => {
    try {
      if (!window.localStorage.getItem("userName")) {
        navigate("/login");
      } else {
        if (
          discountPrice &&
          currentUser.sub &&
          courseData.course_id
        ) {
          await displayRazorpay(
            discountPrice,
            currentUser.sub,
            [JSON.stringify(courseData.course_id)]
          );
        }
      }
    } catch (e) {
      throw e;
    }
  };

  return (
    <Stack direction={"row"} justifyContent={"center"} padding={"30px"}>
      <Stack
        direction={"column"}
        // direction={{
        //   xs: "column",
        //   sm: "column",
        //   md: "row",
        //   lg: "row",
        //   xl: "row",
        // }}
        gap={3}
        justifyContent={"space-between"}
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
        }}
      >
        <Stack
          direction={"column"}
          justifyContent={"space-between"}
          sx={{
            // width: { xs: "100%", sm: "100%", md: "60%", lg: "60%", xl: "60%" },

            width: { xs: "100%", sm: "100%", md: "100%" },
          }}
          gap={4}
        >
          {/* <Stack direction={"column"}>
            <Typography variant="h6">Description</Typography>
            <Typography variant="body2">
              {courseData?.course_description}
            </Typography>
          </Stack> */}
          <Stack direction={"column"} gap={2}>
            <Typography variant="h6">Course Details</Typography>
            <Stack direction={"row"} gap={3}>
              <Stack
                direction={"column"}
                gap={1}
                sx={{
                  backgroundColor: "white",
                  padding: "10px 20px",
                  flexGrow: 1,
                  borderRadius: "20px",
                }}
              >
                <Typography variant="caption">
                  {courseData?.course_content[0]?.title}
                </Typography>
                <Typography variant="subtitle1" fontWeight={600}>
                  {courseData?.course_content[0]?.value}
                </Typography>
              </Stack>
              <Stack
                direction={"column"}
                gap={1}
                sx={{
                  backgroundColor: "white",
                  padding: "10px 20px",
                  flexGrow: 1,
                  borderRadius: "20px",
                }}
              >
                <Typography variant="caption">Duration</Typography>
                <Typography variant="subtitle1" fontWeight={600}>
                  {totalCourseTime}
                  {/* {courseData?.course_duration} */}
                </Typography>
              </Stack>
              <Stack
                direction={"column"}
                gap={1}
                sx={{
                  backgroundColor: "white",
                  padding: "10px 20px",
                  flexGrow: 1,
                  borderRadius: "20px",
                }}
              >
                <Typography variant="caption">Skill Level</Typography>
                <Typography variant="subtitle1" fontWeight={600}>
                  {courseData?.skill_level.toUpperCase()}
                </Typography>
              </Stack>
              <Stack
                display={{ xs: "none", sm: "none", md: "flex" }}
                direction={"column"}
                alignItems={"center"}
                width={"25%"}
              >
                <Typography component="legend" variant="h5">
                  4.0
                </Typography>
                <Rating name="read-only" value={4} readOnly />
              </Stack>
            </Stack>
          </Stack>
        </Stack>
        <Stack
          // direction={"column"}
          direction={{
            xs: "column",
            sm: "column",
            md: "row",
          }}
          gap={3}
          justifyContent="space-between"
          sx={{
            backgroundColor: "white",
            borderRadius: "20px",
            padding: "20px 40px",
            // width: { xs: "100%", sm: "100%", md: "50%", lg: "40%", xl: "40%" },
            width: "100%",
          }}
        >
          <Stack
            direction={"row"}
            width="200px"
            justifyContent={"space-between"}
          >
            <Stack direction={"row"} alignItems={"end"}>
              <Stack direction={"column"} justifyContent={"space-between"}>
                <Typography variant="body2" color="#919191">
                  Full Course
                </Typography>
                <Stack direction={"row"} gap={3} alignItems={"center"}>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    {/* <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="1em"
                      height="1em"
                      viewBox="0 0 24 24"
                      fontSize={"40px"}
                    >
                      <path
                        fill="currentColor"
                        d="M17 6V4H6v2h3.5c1.302 0 2.401.838 2.815 2H6v2h6.315A2.99 2.99 0 0 1 9.5 12H6v2.414L11.586 20h2.828l-6-6H9.5a5.01 5.01 0 0 0 4.898-4H17V8h-2.602a4.9 4.9 0 0 0-.924-2z"
                      />
                    </svg> */}
                    <Typography variant="h5" fontWeight={600}>
                      ₹ {courseData?.course_discount_price || 0}
                    </Typography>
                  </div>
                  {/* <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1em"
                    height="1em"
                    viewBox="0 0 20 20"
                    fontSize={"30px"}
                  >
                    <path
                      fill="currentColor"
                      fillRule="evenodd"
                      d="M12.528 3.047a.75.75 0 0 1 .449.961L8.433 16.504a.75.75 0 1 1-1.41-.512l4.544-12.496a.75.75 0 0 1 .961-.449"
                      clipRule="evenodd"
                    />
                  </svg> */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      textDecoration: "line-through",
                      textDecorationColor: "#919191",
                    }}
                  >
                    {/* <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="1em"
                      height="1em"
                      viewBox="0 0 24 24"
                      fontSize={"30px"}
                    >
                      <path
                        fill="#919191"
                        d="M17 6V4H6v2h3.5c1.302 0 2.401.838 2.815 2H6v2h6.315A2.99 2.99 0 0 1 9.5 12H6v2.414L11.586 20h2.828l-6-6H9.5a5.01 5.01 0 0 0 4.898-4H17V8h-2.602a4.9 4.9 0 0 0-.924-2z"
                      />
                    </svg> */}
                    <Typography variant="p" fontWeight={500} color="#919191">
                      ₹ {courseData?.course_price || 0}
                    </Typography>
                  </div>
                </Stack>
              </Stack>
            </Stack>
            <Stack
              direction={"column"}
              alignItems={"center"}
              display={{ md: "none" }}
            >
              <Typography component="legend" variant="h5">
                4.0
              </Typography>
              <Rating name="read-only" value={4} readOnly />
            </Stack>
          </Stack>
          {/* <Stack direction={"column"} gap={1}>
            <Typography variant="body1" fontWeight={500}>
              Courses includes :
            </Typography>
            <Stack direction={"column"} gap={1} sx={{ color: "gray" }}>
              <Stack direction={"row"} alignItems={"center"} gap={1}>
                <PlayArrowIcon />
                <Typography variant="body2">
                  52 hours on demand video
                </Typography>
              </Stack>
              <Stack direction={"row"} alignItems={"center"} gap={1}>
                <ArticleIcon />
                <Typography variant="body2">6 Articles</Typography>
              </Stack>
              <Stack direction={"row"} alignItems={"center"} gap={1}>
                <DownloadIcon />
                <Typography variant="body2">8 download resourses</Typography>
              </Stack>
              <Stack direction={"row"} alignItems={"center"} gap={1}>
                <PhoneIphoneIcon />
                <Typography variant="body2">Mobileversion</Typography>
              </Stack>
            </Stack>
          </Stack> */}
          <Stack
            direction={{ xs: "column", sm: "column", md: "row" }}
            // direction={"row"}
            gap={2}
          >
            <Button
              variant="contained"
              color="primary"
              onClick={handleAddToCart}
              disabled={adminPage}
              sx={{
                textTransform: "none",
                width: { sm: "140px", md: "160px", lg: "300px" },
                borderRadius: "12px",
              }}
            >
              {isAddToCart ? (
                <Typography>Proceed to cart</Typography>
              ) : (
                <Typography>Add to cart</Typography>
              )}
            </Button>
            <Button
              sx={{
                border: "1px solid",
                width: { sm: "140px", md: "160px", lg: "300px" },
                borderRadius: "12px",
                textTransform: "none",
              }}
              disabled={adminPage}
              color="primary"
              onClick={() => handlePayment(courseData.course_discount_price)}
            >
              Buy now
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </Stack>
  );
}

export default CourseDetailsDesc;
