import { configureStore } from "@reduxjs/toolkit";
import courseMgntSlice from "./store/courseMgntSlice";

const store = configureStore({
  reducer: {
    courseMgnt: courseMgntSlice,
  },
});

export default store;