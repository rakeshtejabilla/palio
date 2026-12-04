// import { useState } from "react";
// import Editor from "@monaco-editor/react";
// import { Box, Button, Typography } from "@mui/material";

// function CodeEditor() {
//   const [code, setCode] = useState("");

//   return (
//     <Box height="" gap={2}>
//       <Box>
//         <Editor
//           height="60vh"
//           width="40vw"
//           language="javascript"
//           theme="vs-dark"
//           value={code}
//           onChange={(value) => setCode(value)}
//         />
//       </Box>
//       <Box>
//         <Button
//           variant="contained"
//           sx={{ borderRadius: "5px" }}
//           onClick={() => console.log(code)}
//         >
//           Run
//         </Button>
//       </Box>
//     </Box>
//   );
// }

// export default CodeEditor;

import React, { useState } from "react";
import Editor from "@monaco-editor/react";
import { Box, Button, Typography } from "@mui/material";

const CodeExecutor = () => {
  const [code, setCode] = useState(""); // State for storing code
  const [output, setOutput] = useState(""); // State for storing output
  const [loading, setLoading] = useState(false); // State for loading indicator

  const executeCode = async () => {
    setLoading(true);
    try {
      // Use proxy path instead of direct API URL
      const response = await fetch("/judge0/submissions?base64_encoded=false&wait=true", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source_code: code,
          language_id: 63,
        }),
      });
  
      if (response.ok) {
        const result = await response.json();
        setOutput(result.stdout || result.stderr || "No output");
      } else {
        const error = await response.json();
        setOutput(error.error || "Error executing code");
      }
    } catch (error) {
      setOutput(`Network Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <Box>hi</Box>
    // <Box display="flex" flexDirection="column" alignItems="center" width="100%" gap={2}>
    //   <Typography variant="h4">JavaScript Code Executor</Typography>
    //   <Editor
    //     height="40vh"
    //     // width="80vw"
    //     language="javascript"
    //     theme="vs-dark"
    //     value={code}
    //     onChange={(value) => setCode(value)}
    //   />
    //   <Button
    //     variant="contained"
    //     color="primary"
    //     onClick={executeCode}
    //     disabled={loading}
    //   >
    //     {loading ? "Running..." : "Run Code"}
    //   </Button>
    //   <Box mt={2} p={2} border="1px solid #ccc" borderRadius="5px">
    //     <Typography variant="h6">Output:</Typography>
    //     <Typography>{output}</Typography>
    //   </Box>
    // </Box>
  );
};

export default CodeExecutor;
