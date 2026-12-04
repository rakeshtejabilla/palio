import React, { useState, useEffect } from "react";
import styled from "./CourseMgntWrapper.module.css";
import { Box, TextField, Typography } from "@mui/material";
import EditIconSvg from "../../assets/Icons/EditIconSvg";
import CloseIcon from "@mui/icons-material/Close";

const CourseMgntPrice = ({ saveCourseData, storedCourseInfo }) => {
  const [originalPrice, setOriginalPrice] = useState("0");
  const [discountPrice, setDiscountPrice] = useState("0");
  const [isEditing, setIsEditing] = useState(false);

  const handleEdit = (value) => {
    setIsEditing(value);
  };

  // const handlePriceChange = (key, value) => {
  //   if (key === "course_price") {
  //     setOriginalPrice(value);
  //   } else {
  //     setDiscountPrice(value);
  //   }
  //   saveCourseData(key, value);
  // };

  // const handlePriceChange = (key, value) => {
  //   // Ensure value is a valid number or empty string
  //   if (value === "" || (!isNaN(value) && parseFloat(value) >= 0)) {
  //     if (key === "course_price") {
  //       setOriginalPrice(value);
  //     } else {
  //       setDiscountPrice(value);
  //     }
  //     saveCourseData(key, value);
  //   }
  // };

  const handlePriceChange = (key, value) => {
    // Only allow positive numbers or empty string
    if (value === "" || (!isNaN(value) && parseFloat(value) > 0)) {
      if (key === "course_price") {
        setOriginalPrice(value);
      } else {
        setDiscountPrice(value);
      }
      saveCourseData(key, value);
    }
  };

  useEffect(() => {
    if (Object.keys(storedCourseInfo).length) {
      setOriginalPrice(storedCourseInfo.course_price);
      setDiscountPrice(storedCourseInfo.course_discount_price);
    }
  }, []);

  // console.log(discountPrice,"discount");

  return (
    <Box
      sx={{ padding: "30px" }}
      onMouseLeave={isEditing ? () => handleEdit(false) : null}
    >
      <Typography variant="h6" sx={{ display: "flex", alignItems: "center" }}>
        Price Details
        {isEditing ? (
          <CloseIcon
            sx={{
              cursor: "pointer",
              marginLeft: "10px",
            }}
            onClick={() => handleEdit(false)}
          />
        ) : (
          <EditIconSvg
            sx={{
              fontSize: "18px",
              "& path": {
                fill: "#4a90e2 !important",
              },
              marginLeft: "10px",
              cursor: "pointer",
            }}
            onClick={() => handleEdit(true)}
          />
        )}
      </Typography>
      <Box>
        {isEditing ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              padding: "30px",
              width: "300px",
            }}
          >
            <TextField
              variant="outlined"
              placeholder="Lessons"
              label="Discount Price"
              size="small"
              required
              type="number"
              value={discountPrice}
              // slotProps={{
              //   input: { min: "1", step: "1" },
              // }}
              // inputProps={{ min: "0.01", step: "0.01" }}
              onChange={(event) =>
                handlePriceChange("course_discount_price", event.target.value)
              }
              error={
                discountPrice &&
                parseFloat(discountPrice) >= parseFloat(originalPrice)
              }
              helperText={
                discountPrice &&
                parseFloat(discountPrice) >= parseFloat(originalPrice)
                  ? "Discount must be less than original price"
                  : ""
              }
            ></TextField>
            <TextField
              variant="outlined"
              placeholder="Count"
              label="Original Price"
              type="number"
              size="small"
              required
              value={originalPrice}
              onChange={(event) =>
                handlePriceChange("course_price", event.target.value)
              }
              error={originalPrice && parseFloat(originalPrice) <= 0}
              helperText={
                originalPrice && parseFloat(originalPrice) <= 0
                  ? "Price must be greater than 0"
                  : ""
              }
            ></TextField>
          </Box>
        ) : (
          <Box sx={{ display: "flex", gap: "20px", padding: "20px" }}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                fontSize={"34px"}
              >
                <path
                  fill="currentColor"
                  d="M17 6V4H6v2h3.5c1.302 0 2.401.838 2.815 2H6v2h6.315A2.99 2.99 0 0 1 9.5 12H6v2.414L11.586 20h2.828l-6-6H9.5a5.01 5.01 0 0 0 4.898-4H17V8h-2.602a4.9 4.9 0 0 0-.924-2z"
                />
              </svg>
              <Typography variant="h5" fontWeight={600}>
                {discountPrice}
              </Typography>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              viewBox="0 0 20 20"
              fontSize={"32px"}
            >
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M12.528 3.047a.75.75 0 0 1 .449.961L8.433 16.504a.75.75 0 1 1-1.41-.512l4.544-12.496a.75.75 0 0 1 .961-.449"
                clipRule="evenodd"
              />
            </svg>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                textDecoration: "line-through",
                textDecorationColor: "red",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                fontSize={"24px"}
              >
                <path
                  fill="currentColor"
                  d="M17 6V4H6v2h3.5c1.302 0 2.401.838 2.815 2H6v2h6.315A2.99 2.99 0 0 1 9.5 12H6v2.414L11.586 20h2.828l-6-6H9.5a5.01 5.01 0 0 0 4.898-4H17V8h-2.602a4.9 4.9 0 0 0-.924-2z"
                />
              </svg>
              <Typography variant="h6" fontWeight={600}>
                {originalPrice}
              </Typography>
            </div>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default CourseMgntPrice;
