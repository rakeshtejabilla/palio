import { useState } from "react";
import style from "./Assessment_Second_Page.module.css";
import { Typography, Box } from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import Divider from "@mui/material/Divider";

function Assessment_Second_Page() {
  const [file, setFile] = useState(null);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  // const handleSubmit = () => {
  //   if (file) {
  //     alert(`File "${file.name}" uploaded successfully!`);
  //   } else {
  //     alert("Please upload a file before submitting.");
  //   }
  // };

  const handleSubmit = async () => {
    if (file) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch("Url", {
          method: "POST",
        });

        if (response.ok) {
          const data = await response.json();
          alert(`File "${file.name}" uploaded successfully!`);
          // console.log("Response from server:", data);
        } else {
          const errorText = await response.text();
          alert(
            `Failed to upload file. Server responded with status: ${response.status}`
          );
          console.error("Error response:", errorText);
        }
      } catch (error) {
        alert("An error occurred while uploading the file.");
        console.error("Error:", error);
      }
    } else {
      alert("Please upload a file before submitting.");
    }
  };

  return (
    <Box className={style.MainContainer}>
      <Box className={style.header}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            alignItems: "start",
            paddingLeft: "20px",
          }}
        >
          <div>
            <Typography variant="h4" fontWeight={16}>
              Assessment 1
            </Typography>
          </div>
          <div>
            <Typography>Mentor 17 Dec 2024</Typography>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "flex-end",
            paddingRight: "20px",
          }}
        >
          <div>
            <Typography> Due:December 28 2024 </Typography>
          </div>
        </div>
      </Box>
      <Divider style={{ marginTop: "30px" }} />
      <div
        style={{
          display: "flex",
          paddingLeft: "30px",
          flexDirection: "column",
          alignItems: "flex-start",
          marginTop: "30px",
        }}
      >
        <Typography variant="h6" fontSize={20}>
          1.A coin is flipped 3 times. What is the probability of getting
          exactly 2 heads?
        </Typography>
        <Typography variant="h6" fontSize={20}>
          2.A coin is flipped 3 times. What is the probability of getting
          exactly 2 heads?
        </Typography>
        <Typography variant="h6" fontSize={20}>
          3.A coin is flipped 3 times. What is the probability of getting
          exactly 2 heads?
        </Typography>
      </div>

      <div className={style.uploadSection}>
        <div style={{ display: "flex" }}>
          <Typography variant="h5">Upload Assessment</Typography>
        </div>

        <Box className={style.uploadBox}>
          <div>
            <UploadFileIcon style={{ fontSize: "60px" }} />
          </div>
          <div style={{ paddingLeft: "60px" }}>
            <input type="file" onChange={handleFileChange} />
          </div>
          <Typography>File maximum size is 500 MB</Typography>

          {file && (
            <Box
              component="section"
              sx={{
                p: 1,
                border: "1px solid",
                height: "auto",
                marginTop: "20px",
              }}
            >
              <Typography>Selected file: {file.name}</Typography>
            </Box>
          )}
        </Box>

        <button
          className={style.button}
          onClick={handleSubmit}
          disabled={!file}
        >
          Submit
        </button>
      </div>
    </Box>
  );
}

export default Assessment_Second_Page;
