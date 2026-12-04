import React, { useRef } from "react";
import { Container, Box, Typography, Button, Select, MenuItem } from "@mui/material";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";
import SuperscriptIcon from "@mui/icons-material/ArrowUpward";
import styles from "./Quiz.module.css";
const ToolbarQuiz = () => {
  const textAreaRef = useRef(null);
  // const [text, setText] = useState("");

  // Apply formatting to selected text
  const applyFormat = (command) => {
    document.execCommand(command, false, null);
  };

  // Insert symbols
  const insertSymbol = (symbol) => {
    document.execCommand("insertText", false, symbol);
  };

  return (
    <div>
      {/* Toolbar */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          // backgroundColor: "#f5f5f5",
          padding: "10px",
          // borderBottom: "1px solid #ccc",
        }}
      >
        <Box sx={{ display: "flex", gap: "10px" }}>
          {/* Formatting Buttons */}
          <Button
            onClick={() => applyFormat("bold")}
            startIcon={<FormatBoldIcon />}
            variant="outlined"
          >
            Bold
          </Button>
          <Button
            onClick={() => applyFormat("italic")}
            startIcon={<FormatItalicIcon />}
            variant="outlined"
          >
            Italic
          </Button>
          <Button
            onClick={() => applyFormat("underline")}
            startIcon={<FormatUnderlinedIcon />}
            variant="outlined"
          >
            Underline
          </Button>
          <Button
            onClick={() => insertSymbol("²")}
            startIcon={<SuperscriptIcon />}
            variant="outlined"
          >
            x²
          </Button>
        </Box>

        {/* Special Symbols Dropdown */}
        <Select
          onChange={(e) => insertSymbol(e.target.value)}
          displayEmpty
          defaultValue=""
          sx={{ minWidth: "100px" }}
        >
          <MenuItem value="">Symbols</MenuItem>
          <MenuItem value="θ">θ</MenuItem>
          <MenuItem value="∑">∑</MenuItem>
          <MenuItem value="√">√</MenuItem>
          <MenuItem value="π">π</MenuItem>
          <MenuItem value="∞">∞</MenuItem>
          <MenuItem value="∫">∫</MenuItem>
        </Select>
      </Box>
      <br/>

      {/* Editable Area */}
      <Container sx={{
           height: "80px",
           width: "922px",
           padding: "10px",
           lineHeight: "1.5",
           resize: "none",
           boxSizing: "border-box",
           borderRadius: "10px",
           border: "1px solid #ccc", 
           backgroundColor: "#f5f5f5", 
           overflow: "hidden", 
           display: "flex", 
          alignItems: "flex-start", 
          justifyContent: "flex-start", 
           position: "absolute", 
          }}>
        <Typography
          contentEditable
          ref={textAreaRef}
          suppressContentEditableWarning
          sx={{
            fontFamily: "Poppins",
           fontWeight: "500",
           fontSize: "24px",
            display:"flex",
            alignItems:"flex-start",
            width: "100%", // Takes full width of the container
            height: "100%", // Takes full height of the container
            outline: "none", // Removes outline when editing
            whiteSpace: "pre-wrap", // Ensures text wraps within the container
            wordBreak: "break-word", // Prevents long words from overflowing
          }}
        >
      
        </Typography>
      </Container>
    </div>
  );
};

export default ToolbarQuiz;
