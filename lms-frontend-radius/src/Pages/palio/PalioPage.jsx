import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import { useState } from "react";

export default function PalioPage() {
  const [selectClass, setSelectClass] = useState("");
  const [selectSubject, setSelectSubject] = useState("");
  const [selectTopic, setSelectTopic] = useState("");
  const [selectSubTopic, setSelectSubTopic] = useState("");
  const [selectDeeperTopic, setSelectDeeperTopic] = useState("");

  //   const [classNames , setClassNames] = useState(data.classes.map(eachClass => eachClass.name))

  //   console.log(data.classes.map(eachClass => eachClass.name));

  const handleClassChange = (event) => {
    setSelectClass(event.target.value);
  };

  const handleSubjectChange = (event) => {
    setSelectSubject(event.target.value);
  };

  const handleTopicChange = (event) => {
    setSelectTopic(event.target.value);
  };

  const handleSubTopicChange = (event) => {
    setSelectSubTopic(event.target.value);
  };

  const handleDeeperTopicChange = (event) => {
    setSelectDeeperTopic(event.target.value);
  };

  return (
    <Box display="flex" justifyContent="center">
      <Box
        height="auto"
        sx={{
          borderRadius: "35px",
          background: "white",
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
        }}
        // padding="30px 0px"
        // marginBottom="20px"
        // display="flex"
        // justifyContent="space-around"
        // gap={2}
      >
        <Box
          display="flex"
          paddingTop="40px"
          paddingBottom="20px"
          justifyContent="space-evenly"
        >
          {/* <Typography>Palio</Typography> */}
          <Box>
            <FormControl sx={{ minWidth: 110 }}>
              <InputLabel id="demo-simple-select-label">Class</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={selectClass}
                label="Class"
                onChange={handleClassChange}
              >
                {data.classes.map((eachClass) => (
                  <MenuItem key={eachClass.id} value={eachClass.id}>
                    {eachClass.name}
                  </MenuItem>
                ))}
                {/* <MenuItem value={10}>6th Class</MenuItem>
                <MenuItem value={20}>7th Class</MenuItem>
                <MenuItem value={30}>8th Class</MenuItem>
                <MenuItem value={40}>9th Class</MenuItem>
                <MenuItem value={50}>10th Class</MenuItem> */}
              </Select>
            </FormControl>
          </Box>
          <Box>
            <FormControl sx={{ minWidth: 110 }}>
              <InputLabel id="demo-simple-select-label">Subject</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={selectSubject}
                label="Subject"
                onChange={handleSubjectChange}
              >
                {data.subjects.map((eachSubject) => (
                  <MenuItem key={eachSubject.id} value={eachSubject.id}>
                    {eachSubject.name}
                  </MenuItem>
                ))}
                {/* <MenuItem value={10}>Maths</MenuItem>
                <MenuItem value={20}>Physics</MenuItem>
                <MenuItem value={30}>Chemistry</MenuItem> */}
              </Select>
            </FormControl>
          </Box>
          <Box>
            <FormControl
              sx={{ minWidth: 110 }}
              disabled={!selectClass || !selectSubject}
            >
              <InputLabel id="demo-simple-select-label">Topic</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={selectTopic}
                label="Select Topic"
                // onClick={() => console.log(selectSubject, selectClass)}
                onChange={handleTopicChange}
              >
                {data.topics
                  .filter((eachTopic) => eachTopic.subjectId === selectSubject)
                  .map((eachTopic) => (
                    <MenuItem key={eachTopic.id} value={eachTopic.id}>
                      {eachTopic.name}
                    </MenuItem>
                  ))}
                {/* {data.topics.filter((eachTopic) => eachTopic.subjectId === selectSubject)} */}
                {/* <MenuItem value={10}>Topic 1</MenuItem>
                <MenuItem value={20}>Topic 2</MenuItem>
                <MenuItem value={30}>Topic 3</MenuItem> */}
              </Select>
            </FormControl>
          </Box>
          <Box>
            <FormControl sx={{ minWidth: 130 }} disabled={!selectTopic}>
              <InputLabel id="demo-simple-select-label">Sub Topic</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={selectSubTopic}
                label="Select Sub Topic"
                onChange={handleSubTopicChange}
              >
                {data.subTopics
                  .filter(
                    (eachSubTopic) => eachSubTopic.topicId === selectTopic
                  )
                  .map((eachSubTopic) => (
                    <MenuItem key={eachSubTopic.id} value={eachSubTopic.id}>
                      {eachSubTopic.name}
                    </MenuItem>
                  ))}
                {/* <MenuItem value={10}>Sub Topic 1</MenuItem>
                <MenuItem value={20}>Sub Topic 2</MenuItem>
                <MenuItem value={30}>Sub Topic 3</MenuItem> */}
              </Select>
            </FormControl>
          </Box>
          <Box>
            <FormControl sx={{ minWidth: 150 }} disabled={!selectSubTopic}>
              <InputLabel id="demo-simple-select-label">
                Deeper Topic
              </InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={selectDeeperTopic}
                label="Select Deeper Topic"
                onChange={handleDeeperTopicChange}
              >
                {data.deepSubTopics
                  .filter(
                    (eachDeeperTopic) =>
                      eachDeeperTopic.subTopicId === selectSubTopic
                  )
                  .map((eachDeeperTopic) => (
                    <MenuItem
                      key={eachDeeperTopic.id}
                      value={eachDeeperTopic.id}
                    >
                      {eachDeeperTopic.name}
                    </MenuItem>
                  ))}
                {/* <MenuItem value={10}>Deeper Topic 1</MenuItem>
                <MenuItem value={20}>Deeper Topic 2</MenuItem>
                <MenuItem value={30}>Deeper Topic 3</MenuItem> */}
              </Select>
            </FormControl>
          </Box>
        </Box>
        <Box display="flex" justifyContent="center" marginBottom="30px">
          <Button
            variant="contained"
            sx={{ borderRadius: "6px" }}
            // onClick={() =>
            //   console.log(
            //     "selected",
            //     selectClass,
            //     selectSubject,
            //     selectTopic,
            //     selectSubTopic,
            //     selectDeeperTopic
            //   )
            // }
          >
            <Typography textTransform="none" fontWeight="600" fontSize="20px">
              Create
            </Typography>
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
