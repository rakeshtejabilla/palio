import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  courseMgntDetails: {
    course_title: "",
    course_description: "",
    course_id: "",
    course_image_base64: "",
    course_price: "",
    course_discount_price: "",
    skill_level: "",
    show_rating: false,
    rating: "",
  },
  course_content: [
    {
      label: "",
      value: "",
    },
  ],
  what_you_will_learn: [
    {
      id: "",
      desc: "",
    },
  ],
};

const courseMgntSlice = createSlice({
  name: "courseMgnt",
  initialState,
  reducers: {},
});

export default courseMgntSlice.reducer;
