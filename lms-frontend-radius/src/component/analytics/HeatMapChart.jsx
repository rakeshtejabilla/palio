// import { color } from "framer-motion";
// import React from "react";
// // import HeatMapGrid from 'react-heatmap-grid';
// import HeatMapGrid from "react-heatmap-grid";

// // const xLabels = ["", "", ""];
// // Array.from({ length: 3 }, (_, i) => `Day ${i + 1}`);
// // const yLabels = [
// //   "Introduction",
// //   "Irrational Numbers",
// //   "Representing Irrational Numbers on the Number Line",
// //   "Real Numbers",
// //   "Representing Real Numbers on the Number Line through Successive Magnification",
// //   "Operations on Real Numbers",
// //   "Rationalising the Denominator",
// //   "Law of Exponents for Real Numbers",
// // ];

// // Transform your flat data into a matrix [y][x]
// // const data = [
// //   [1, 4, 7, 14, 10, 8, 0],
// //   [0, 6, 9, 12, 12, 6, 0],
// //   [0, 5, 8, 11, 0, 5, 0],
// //   [0, 0, 0, 0, 0, 0, 0],
// //   [0, 0, 0, 0, 0, 0, 0],
// //   [0, 4, 7, 14, 10, 8, 0],
// //   [0, 6, 9, 2, 4, 6, 0],
// //   [0, 4, 7, 14, 10, 8, 0],
// //   [0, 4, 7, 4, 1, 8, 0],
// //   [0, 6, 9, 12, 12, 6, 0],
// //   [0, 4, 7, 10, 10, 8, 0],
// //   [0, 4, 7, 8, 10, 4, 0],
// //   [0, 4, 7, 11, 0, 8, 0],
// //   [0, 6, 9, 6, 8, 6, 0],
// //   [0, 4, 7, 7, 10, 8, 0],
// // ];

// // const data = [
// //   [6, 2, 0],
// //   [3, 2, 4],
// //   [0, 5, 1],
// //   [1, 0, 3],
// //   [6, 3, 0],
// //   [0, 4, 1],
// //   [2, 6, 0],
// //   [1, 4, 4],
// // ];

// const xLabels = new Array(3).fill(0).map((_, i) => `${i}`);

// // Display only even labels
// // const xLabelsVisibility = new Array(24)
// //   .fill(0)
// //   .map((_, i) => (i % 2 === 0 ? true : false));

// const yLabels = ["Introduction", "Irrational Numbers", "Real Numbers"];
// // const data = new Array(yLabels.length)
// //   .fill(0)
// //   .map(() =>
// //     new Array(xLabels.length).fill(0).map(() => Math.floor(Math.random() * 6))
// //   );

// const data = [
//   [6, 2, 0],
//   [3, 2, 4],
//   [-1, 5, 1],
//   [1, 0, 3],
//   [6, 3, 0],
//   [0, 4, 1],
//   [2, 6, 0],
//   [1, 4, 4],
// ];

// const ChartContainer = () => {
//   return (
//     <div style={{ fontSize: "13px" }}>
//       <h4
//         style={{
//           textAlign: "center",
//           fontFamily: "Poppins, sans-serif",
//           fontWeight: "500",
//           fontSize: "18px",
//         }}
//       >
//         Real Numbers Concept Mastery
//       </h4>
//       {/* <HeatMapGrid
//         data={data}
//         xLabels={xLabels}
//         yLabels={yLabels}
//         yLabelWidth={200}
//         onClick={(value) => console.log(value, "click")}
//         cellStyle={(background, value) => ({
//           background: `rgba(33, 110, 57, ${value / 6})`,
//           fontSize: "11px",
//           color: "#fff",
//           border: "1px solid #ddd",
//         })}
//         cellRender={(value) => (value !== 0 ? value : "")}
//       /> */}
//       <HeatMapGrid
//         xLabels={xLabels}
//         yLabels={yLabels}
//         xLabelsLocation={""}
//         // xLabelsLocation={"bottom"}
//         // xLabelsVisibility={xLabelsVisibility}
//         xLabelWidth={50}
//         yLabelWidth={200}
//         data={data}
//         // squares
//         // onClick={(x, y) => alert(`Clicked ${x}, ${y}`)}
//         cellStyle={(background, value, min, max, data, x, y) => ({
//           //   background: `rgba(66, 86, 244, ${1 - (max - value) / (max - min)})`,
//           background: value === -1 ? `#e93e3a` : `rgba(27,138,90, ${value / 6})`,
//           fontSize: "11px",
//           border: "1px solid #ddd",
//           color:"#fff",
//           fontWeight:"500",
//           fontFamily:"Poppins, sans-serif"
//         })}
//         cellRender={(value) => value && `${value}`}
//         title={(value, unit) => `${value}`}
//       />
//     </div>
//   );
// };

// export default ChartContainer;

// import React from "react";
// import HeatMapGrid from "react-heatmap-grid";

// const xLabels = [0, 1, 2];
// const yLabels = ["Introduction", "Irrational Numbers", "Real Numbers"];

// const data = [
//   [0, 0, 0],
//   [0, 0, 0],
//   [0, 0, 0],
// ];

// const textLabels = [
//   ["Mastered", "Learning", "Not Started"], // row 0
//   ["Good Job", "Keep Practicing", "Improving"], // row 1
//   ["Wrong Answer", "Outstanding", "Basic"], // row 2
// ];

// const ChartContainer = () => {
//   return (
//     <div style={{ fontSize: "13px" }}>
//       <h4
//         style={{
//           textAlign: "center",
//           fontFamily: "Poppins, sans-serif",
//           fontWeight: "500",
//           fontSize: "18px",
//         }}
//       >
//         Real Numbers Concept Mastery
//       </h4>
//       <HeatMapGrid
//         xLabels={xLabels}
//         yLabels={yLabels}
//         xLabelsVisibility={xLabels.map(() => false)} // hide all
//         xLabelsLocation="bottom"
//         xLabelWidth={50}
//         yLabelWidth={200}
//         data={data}
//         cellStyle={(background, value, x, y) => ({
//           background:
//             value === -1 ? "#e93e3a" : `rgba(27,138,90, ${value / 6})`,
//           fontSize: "11px",
//           //   color: "#fff", // Ensure text is visible against background
//           fontWeight: "500",
//           textAlign: "center",
//         })}
//         // cellRender={(x, y, value) => textLabels[y]?.[x] || ""}
//         cellRender={(x, y) => {
//           console.log(`Rendering cell [${y},${x}]:`, textLabels[y]?.[x]);
//           return textLabels[y]?.[x] || "";
//         }}
//         title={(value, x, y) => `${value}`}
//       />
//     </div>
//   );
// };

// export default ChartContainer;

import { useState } from "react";
import HeatMapGrid from "react-heatmap-grid";
import { Button, Typography } from "@mui/material";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
// import { useNavigate } from "react-router-dom";

const HeatMapAnalytics = () =>
  // {   deepSubTopicBtn }
  {
    const [selectedSubtopic, setSelectedSubtopic] = useState(null);
    // const navigate = useNavigate();

    const topicsData = [
      {
        name: "Definition of Real Numbers",
        data: [
          { x: "Field Axioms", y: 6, description: "Field axioms define..." },
          { x: "Order Axioms", y: 3, description: "Order axioms establish..." },
          {
            x: "Completeness Axiom",
            y: -1,
            description: "The completeness axiom...",
          },
        ],
      },
      {
        name: "Real Number Line",
        data: [
          {
            x: "Bijective Representation",
            y: 1,
            description: "The real number line...",
          },
          {
            x: "Archimedean Property",
            y: 2,
            description: "The Archimedean property...",
          },
          {
            x: "Non-Existence of Infinitesimals",
            y: 0,
            description: "In the standard...",
          },
        ],
      },
      {
        name: "Order Properties",
        data: [
          { x: "Trichotomy Law", y: 2, description: "The trichotomy law..." },
          {
            x: "Transitivity in Inequalities",
            y: 2,
            description: "Transitivity in...",
          },
          {
            x: "Monotonicity of Operations",
            y: 1,
            description: "Monotonicity of...",
          },
        ],
      },
      {
        name: "Density of Numbers",
        data: [
          {
            x: "Constructive Density Proof",
            y: 0,
            description: "Constructive density...",
          },
          {
            x: "Topological Density",
            y: 1,
            description: "Topological density...",
          },
          {
            x: "Approximation by Decimals",
            y: 0,
            description: "Every real number...",
          },
        ],
      },
    ];

    // Extract xLabels (column names) from the first topic's data
    const xLabels = topicsData[0].data.map((item) => item.x);

    // Extract yLabels (row names) from topicsData
    const yLabels = topicsData.map((topic) => topic.name);

    // Create data matrix and textLabels matrix
    const data = [];
    const textLabels = [];
    const descriptions = [];

    topicsData.forEach((topic) => {
      const rowData = [];
      const rowText = [];
      const rowDescriptions = [];

      topic.data.forEach((item) => {
        rowData.push(item.y);
        rowText.push(item.x); // Using the subtopic name as the cell text
        rowDescriptions.push(item.description);
      });

      data.push(rowData);
      textLabels.push(rowText);
      descriptions.push(rowDescriptions);
    });

    // console.log(textLabels);

    const handleCellClick = (x, y) => {
      setSelectedSubtopic({
        topic: yLabels[y],
        subtopic: textLabels[y][x],
        description: descriptions[y][x],
        mastery: ["Weak", "Average", "Strong"][Math.round(data[y][x])],
      });
    };

    return (
      <>
        <Button
          style={{
            display: "flex",
            justifyContent: "flex-start",
            paddingRight: "10px",
            marginBottom: "10px",
          }}
          // onClick={() => {
          //   if (deepSubTopicBtn) deepSubTopicBtn();
          // }}
          variant="contained"
          sx={{ paddingLeft: "5px" }}
        >
          <ArrowCircleLeftIcon fontSize="medium" sx={{ marginRight: "5px" }} />
          <Typography
            sx={{
              textTransform: "none",
              display: "flex",
              alignItems: "center",
            }}
            fontSize="16px"
          >
            Back
          </Typography>
        </Button>
        <div
          style={{
            padding: "20px",
            border: "1px solid #ddd",
            borderRadius: "5px",
            background: "#FFFFFF",
            maxWidth: "98%",
          }}
        >
          <div style={{ fontSize: "13px" }}>
            <h4
              style={{
                textAlign: "center",
                fontFamily: "Poppins, sans-serif",
                fontWeight: "500",
                fontSize: "18px",
              }}
            >
              Real Numbers Concept Mastery
            </h4>
            <HeatMapGrid
              xLabels={xLabels}
              yLabels={yLabels}
              xLabelsVisibility={xLabels.map(() => false)}
              xLabelsLocation="bottom"
              xLabelWidth={150}
              yLabelWidth={200}
              data={data}
              cellStyle={(background, value) => ({
                background:
                  value === -1 ? `#e93e3a` : `rgba(27,138,90, ${value / 6})`,
                fontSize: "12px",
                //   color: "#fff",
                fontWeight: "500",
                textAlign: "center",
                cursor: "pointer",
                border: "1px solid #ddd",
              })}
              cellRender={(x, y) => textLabels[y]?.[x] || x}
              onClick={(x, y) => handleCellClick(x, y)}
              title={(value, x, y) => `${yLabels[y]} - ${xLabels[x]}`}
            />
          </div>
        </div>
        {selectedSubtopic && (
          <div
            style={{
              margin: "20px",
              marginLeft: "0px",
              padding: "15px",
              border: "1px solid #ddd",
              borderRadius: "5px",
              backgroundColor: "#f9f9f9",
            }}
          >
            <h3
              style={{
                marginTop: 0,
                fontFamily: "Poppins, sans-serif",
                fontWeight: "500",
              }}
            >
              {selectedSubtopic.topic}: {selectedSubtopic.subtopic}
            </h3>
            <p>Level: {selectedSubtopic.mastery}</p>
            <p>Description: {selectedSubtopic.description}</p>
          </div>
        )}
      </>
    );
  };

export default HeatMapAnalytics;
