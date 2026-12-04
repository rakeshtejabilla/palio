import { Download, PeopleOutlineOutlined } from "@mui/icons-material";
import { Box, Button, Grid2, Stack, Typography } from "@mui/material";
import { useState } from "react";
import * as XLSX from "xlsx";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import FilePresentOutlinedIcon from "@mui/icons-material/FilePresentOutlined";

export default function UploadMangement() {
  const [selectedCls, setSelectedCls] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const handleSelectedBtn = (cls, subject) => {
    setSelectedCls(cls);
    setSelectedSubject(subject);
    // console.log(cls, subject);
  };

  const downloadTemplate = () => {
    const template = [
      {
        Question: "$Which of the following is a valid polynomial expression?$",
        "Option A": "$log(x) + 1$",
        "Option B": "$2x^2 + 3x - 1$",
        "Option C": "$√x + x$",
        "Option D": "$x^-1 + 4$",
        "Correct option": "$2x^2 + 3x - 1$",
        Justification:
          "A polynomial contains only non-negative integer powers of variables. '2x^2 + 3x - 1' satisfies this.",
        Topic: "Polynomials and Factorisation",
        "Subtopic classification": "Introduction",
        "Deeper Topic Classification":
          "Identification of polynomial expressions vs. non-polynomials",
        "Blooms Taxonomy Classification": "Remembering",
        "Label 1": "definition",
        "Label 2": "coefficients",
        "Label 3": "form",
        "Label 4": "intro",
      },
    ];
    // subject_id: "math",
    // topic_id: "math-algebra",
    // sub_topic_id: "algebra-equations",
    // deep_sub_topic_id: "linear-equations",
    // blooms_level: 1,
    // blooms_sub_stage: 1,
    // difficulty: 2,
    // time_limit: 60,
    // hints: "Think about basic addition,Count on your fingers",
    // class_id: "class-1"

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Questions Template");
    XLSX.writeFile(wb, "mcq_upload_template.xlsx");
  };

  return (
    <Box display="flex" justifyContent="center" paddingY="20px">
      <Box
        sx={{
          width: { xs: "90%", sm: "90%", md: "75%", lg: "70%", xl: "70%" },
        }}
        display="flex"
        flexDirection="column"
        gap={2}
      >
        <Box sx={{ color: "#000" }}>
          <Typography fontSize="23px" fontWeight="600" marginBottom="5px">
            Bulk Question Upload
          </Typography>
          <Typography fontWeight="400" fontSize="16px">
            Upload multiple choice questions in bulk using CSV or Excel files
          </Typography>
        </Box>
        <Box
          display="flex"
          flexDirection="column"
          sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
          padding="15px 20px 20px 20px"
          boxShadow={2}
          gap={2}
        >
          <Box>
            <Typography fontSize="18px" fontWeight="600" color="#000">
              Select Target Class
            </Typography>
          </Box>
          <Grid2
            flexWrap="wrap"
            display="flex"
            // justifyContent="space-evenly"
            gap={2}
            // spacing={3}
            style={{
              // display: "flex",
              // alignItems: "center",
              paddingBottom: "10px",
            }}
          >
            {data?.classes.map((cls) =>
              cls.subjects.map((subject) => {
                const isSelected =
                  selectedCls === cls.id && selectedSubject === subject.id;
                return (
                  <Button
                    type="button"
                    onClick={() => handleSelectedBtn(cls.id, subject.id)}
                    // variant="outlined"
                    variant={isSelected ? "contained" : "outlined"}
                    key={`${cls.id}-${subject.id}`}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      padding: "10px",
                      borderRadius: "8px",
                      gap: "10px",
                      width: {
                        xs: "430px",
                        sm: "550px",
                        md: "260px",
                      },
                      //   height: {
                      //     xs: "600px",
                      //     sm: "650px",
                      //     md: "400px",
                      //   },
                      flexShrink: 0,
                    }}
                  >
                    <Stack direction="column">
                      <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={1}
                      >
                        <PeopleOutlineOutlined fontSize="small" />
                        <Typography
                          textTransform="none"
                          sx={{
                            fontWeight: "500",
                            display: "-webkit-box",
                            fontSize: "14px",
                            WebkitLineClamp: 1,
                          }}
                        >
                          {`${cls.name} - ${subject.name}`}
                        </Typography>
                      </Box>
                    </Stack>
                  </Button>
                );
              })
            )}
          </Grid2>
        </Box>
        <Box
          sx={{
            backgroundColor: "rgb(231 242 255)",
            color: "rgb(30 64 175)",
            padding: "20px",
          }}
        >
          <Typography fontWeight="600" fontSize="18px">
            Upload Instructions
          </Typography>
          <ul
            style={{
              fontSize: "14px",
              lineHeight: "28px",
              marginTop: "6px",
              paddingLeft: "20px",
              fontWeight: "400",
            }}
          >
            <li>Download the template file to see the required format</li>
            <li>
              Bloom's Level: 1=Remember, 2=Understand, 3=Apply, 4=Analyze,
              5=Evaluate, 6=Create
            </li>
            <li>Correct Answer: Use 'a', 'b', 'c', or 'd'</li>
          </ul>
          <Button
            variant="contained"
            sx={{ borderRadius: "6px", gap: "5px" }}
            onClick={downloadTemplate}
          >
            <Download />
            <Typography textTransform="none" fontWeight="500">
              Download Template
            </Typography>
          </Button>
        </Box>
        <Box
          display="flex"
          flexDirection="column"
          sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
          padding="20px"
          boxShadow={2}
          gap={2}
        >
          <Typography fontSize="18px" fontWeight="600">
            Upload Questions
          </Typography>
          <Box
            display="flex"
            justifyContent="center"
            padding="25px"
            sx={{ border: "2px dashed #ddd" }}
          >
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              sx={{ gap: "8px" }}
            >
              <FileUploadOutlinedIcon
                sx={{ color: "#919191", fontSize: "50px" }}
              />
              <Typography fontSize="16px">Choose a file to upload</Typography>
              <Typography fontSize="14px" color="#919191" fontWeight="400">
                Supports CSV and Excel files (.csv, .xlsx, .xls)
              </Typography>
              <Button
                size="small"
                sx={{
                  borderRadius: "4px",
                  gap: "5px",
                  padding: "5px 10px",
                  backgroundColor: "rgb(37 99 235)",
                }}
              >
                <FilePresentOutlinedIcon
                  fontSize="small"
                  sx={{ color: "#fff" }}
                />
                <Typography
                  textTransform="none"
                  fontSize="14px"
                  fontWeight="400"
                  color="#fff"
                >
                  Select File
                </Typography>
              </Button>
            </Box>
          </Box>
        </Box>
        <Box 
        // className="rounded-lg bg-white p-6 shadow-md"
          display="flex"
          flexDirection="column"
          sx={{ backgroundColor: "#fff", borderRadius: "8px" }}
          padding="20px"
          gap={2}
        >
          {/* <Box>
            <Typography>Required Columns</Typography>
            <Box>
              <Box>
                <Typography>Question Content</Typography>
              </Box>
            </Box>
          </Box> */}
          {/* <h3 className="text-lg font-semibold mb-4">Required Columns</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h4 className="font-medium text-neutral-800 mb-2">
                Question Content
              </h4>
              <ul className="space-y-1 text-sm text-neutral-600">
                <li>• text (Question text)</li>
                <li>• option_a, option_b, option_c, option_d</li>
                <li>• correct_answer (a, b, c, or d)</li>
                <li>• explanation</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-neutral-800 mb-2">
                Classification
              </h4>
              <ul className="space-y-1 text-sm text-neutral-600">
                <li>• subject_id</li>
                <li>• topic_id</li>
                <li>• sub_topic_id</li>
                <li>• deep_sub_topic_id</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-neutral-800 mb-2">
                Bloom's Taxonomy
              </h4>
              <ul className="space-y-1 text-sm text-neutral-600">
                <li>• blooms_level (1-6)</li>
                <li>• blooms_sub_stage (1-3)</li>
                <li>• difficulty (1-10)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-neutral-800 mb-2">Optional</h4>
              <ul className="space-y-1 text-sm text-neutral-600">
                <li>• time_limit (seconds)</li>
                <li>• hints (comma-separated)</li>
              </ul>
            </div>
          </div> */}
        </Box>
      </Box>
    </Box>
  );
}
