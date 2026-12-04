import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Autocomplete,
  TextField,
  List,
  ListItem,
  ListItemText,
  IconButton,
} from "@mui/material";
import Checkbox from "@mui/material/Checkbox";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import { Done as DoneIcon } from "@mui/icons-material";
import { getAllCourseInfoApi } from "../../service/services/moduleApi";

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

const CourseMgntSuggested = ({ saveCourseData, storedCourseInfo }) => {
  const [suggestedCourses, setSuggestedCourses] = useState([]);

  const [selectedCourses, setSelectedCourses] = useState([]);

  const handleChange = (event, value) => {
    setSelectedCourses(value);
    saveCourseData(
      "suggested_courses",
      value.length ? value.map((item) => item.course_id) : []
    );
  };

  const getAllCoursesData = async () => {
    try {
      const { data } = await getAllCourseInfoApi();
      if (data?.getAllCourse) {
        setSuggestedCourses([...data.getAllCourse]);

        if (storedCourseInfo?.suggested_courses?.length) {
          const savedCourses = data.getAllCourse.filter((course) =>
            storedCourseInfo.suggested_courses.includes(course.course_id)
          );
          setSelectedCourses(savedCourses);
        }
      }
    } catch (e) {
      throw e;
    }
  };

  useEffect(() => {
    getAllCoursesData();
  }, [storedCourseInfo]);

  return (
    <Box sx={{ padding: "30px", minHeight: "500px" }}>
      <Typography variant="h6">Suggested Course</Typography>
      <Box sx={{ paddingY: "10px" }}>
        <Autocomplete
          multiple
          id="checkboxes-tags-demo"
          options={suggestedCourses}
          disableCloseOnSelect
          value={selectedCourses}
          onChange={handleChange}
          getOptionLabel={(option) => option.course_title}
          renderOption={(props, option, { selected }) => {
            const { key, ...optionProps } = props;
            return (
              <li key={key} {...optionProps}>
                <Checkbox
                  icon={icon}
                  checkedIcon={checkedIcon}
                  style={{ marginRight: 8 }}
                  checked={selected}
                />
                {option.course_title}
              </li>
            );
          }}
          style={{ width: 500 }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Select suggested course"
              placeholder="Search..."
            />
          )}
        />
        <Box sx={{ marginTop: "10px" }}>
          <List>
            {selectedCourses?.map((item) => (
              <ListItem
                key={item.course_id}
                sx={{
                  backgroundColor: "#f5f5f5",
                  borderRadius: "10px",
                  marginBottom: "10px",
                }}
              >
                <IconButton edge="start" aria-label="done">
                  <DoneIcon color="primary" />
                </IconButton>
                <ListItemText
                  primary={
                    <Typography variant="body2">{item.course_title}</Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </Box>
    </Box>
  );
};

export default CourseMgntSuggested;
