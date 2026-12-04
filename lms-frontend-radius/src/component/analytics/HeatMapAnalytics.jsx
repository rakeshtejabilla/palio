import { Button, Typography } from "@mui/material";
import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import { Navigate, useNavigate } from "react-router-dom";
const HeatMapAnalytics = ({ deepSubTopicBtn }) => {
  const [selectedSubtopic, setSelectedSubtopic] = useState(null);
  const navigate = useNavigate();

  // const topicsData = [
  //   {
  //     name: "Definition of Real Numbers",
  //     data: [
  //       {
  //         x: "Field Axioms 0",
  //         y: 0,
  //         description:
  //           "Field axioms define the basic properties of real numbers under addition and multiplication, such as commutativity, associativity, and distributivity.",
  //       },
  //       {
  //         x: "Order Axioms 4",
  //         y: 4,
  //         description:
  //           "Order axioms establish the rules for inequalities among real numbers, including the trichotomy law and transitivity.",
  //       },
  //       {
  //         x: "Completeness Axiom 2",
  //         y: 2,
  //         description:
  //           "The completeness axiom ensures that every non-empty set of real numbers with an upper bound has a least upper bound.",
  //       },
  //     ],
  //   },
  //   {
  //     name: "Real Number Line",
  //     data: [
  //       {
  //         x: "Bijective Representation 1",
  //         y: 1,
  //         description:
  //           "The real number line provides a bijective (one-to-one and onto) correspondence between points on a line and real numbers.",
  //       },
  //       {
  //         x: "Archimedean Property 2",
  //         y: 2,
  //         description:
  //           "The Archimedean property states that for any two positive real numbers, there exists a natural number multiple of one that exceeds the other.",
  //       },
  //       {
  //         x: "Non-Existence of Infinitesimals 1",
  //         y: 1,
  //         description:
  //           "In the standard real number system, there are no infinitesimally small numbers; every positive real number is greater than some positive rational number.",
  //       },
  //     ],
  //   },
  //   {
  //     name: "Order Properties",
  //     data: [
  //       {
  //         x: "Trichotomy Law 2",
  //         y: 2,
  //         description:
  //           "The trichotomy law asserts that for any two real numbers, exactly one of the following holds: the first is less than, equal to, or greater than the second.",
  //       },
  //       {
  //         x: "Transitivity in Inequalities 2",
  //         y: 2,
  //         description:
  //           "Transitivity in inequalities means that if a < b and b < c, then a < c.",
  //       },
  //       {
  //         x: "Monotonicity of Operations 0",
  //         y: 0,
  //         description:
  //           "Monotonicity of operations refers to the property that adding or multiplying both sides of an inequality by a positive number preserves the inequality.",
  //       },
  //     ],
  //   },
  //   {
  //     name: "Density of Numbers",
  //     data: [
  //       {
  //         x: "Constructive Density Proof 0",
  //         y: 0,
  //         description:
  //           "Constructive density proofs demonstrate that between any two real numbers, there exists another real number, often by explicitly constructing such a number.",
  //       },
  //       {
  //         x: "Topological Density 1",
  //         y: 1,
  //         description:
  //           "Topological density refers to the property that the real numbers are dense in themselves, meaning between any two real numbers, there are infinitely many others.",
  //       },
  //       {
  //         x: "Approximation by Decimals 7",
  //         y: 7,
  //         description:
  //           "Every real number can be approximated arbitrarily closely by finite decimal expansions, reflecting the density of rational numbers within the reals.",
  //       },
  //     ],
  //   },
  // ];

  const topicsData = [
    {
      name: "Law of Exponents for Real Numbers",
      data: [
        {
          x: "Laws of exponents with positive and negative real numbers",
          y: 0,
          description:
            "The student was unable to demonstrate understanding of basic exponent rules. Errors in applying sign conventions and manipulating expressions with exponents indicate a need to revisit foundational concepts before progressing further.",
          // "The student has demonstrated a developing understanding of exponent rules involving both positive and negative real numbers. Mastery at level 3 indicates the ability to apply basic exponent laws correctly in familiar contexts, though some refinement may be needed with more complex expressions.",
          // "Field axioms define the basic properties of real numbers under addition and multiplication, such as commutativity, associativity, and distributivity.",
        },
        {
          x: "Simplification of expressions using exponent laws",
          y: 5,
          description:
            "The student has shown strong proficiency in simplifying expressions using exponent laws. This includes comfort with laws of multiplication, division, and powers involving both positive and negative exponents.",
          // "With mastery at level 6, the student has shown a strong ability to simplify algebraic expressions using exponent laws. This includes confidently handling operations such as multiplication, division, and powers of powers in expressions involving both rational and irrational bases.",
          // "Order axioms establish the rules for inequalities among real numbers, including the trichotomy law and transitivity.",
        },
        {
          x: "Exponents involving irrational numbers (e.g., a^?2)",
          y: 1,
          description: "",
          // "The completeness axiom ensures that every non-empty set of real numbers with an upper bound has a least upper bound.",
        },
      ],
    },
    {
      name: "Rationalising the Denominator",
      data: [
        {
          x: "Concept and purpose of rationalisation",
          y: 2,
          description:
            "The student has begun exploring the rationale behind rationalising denominators, showing initial proficiency in transforming expressions with irrational denominators into more manageable forms. Level 2 suggests growing comfort with simple cases.",
          // "Field axioms define the basic properties of real numbers under addition and multiplication, such as commutativity, associativity, and distributivity.",
        },
        {
          x: "Rationalising denominators of type 1/(a + ?b)",
          y: 5,
          description:
            "At level 5, the student demonstrates advanced skill in applying rationalisation techniques to binomial denominators. The ability to use conjugates effectively suggests deep conceptual understanding and fluency in algebraic manipulation.",
          // "Order axioms establish the rules for inequalities among real numbers, including the trichotomy law and transitivity.",
        },
        {
          x: "Applying conjugate method for rationalisation",
          y: 0,
          description:
            "The student failed to apply the conjugate method correctly. Misunderstandings about the structure of conjugates and incorrect expansion of binomial products suggest foundational gaps that need reinforcement.",
          // "The student shows strong grasp of using conjugates to eliminate irrational parts of denominators. Reaching level 4 indicates confident application of this method across standard problem types.",
          // "The completeness axiom ensures that every non-empty set of real numbers with an upper bound has a least upper bound.",
        },
      ],
    },
    {
      name: "Operations on Real Numbers",
      data: [
        {
          x: "Closure, commutative, associative, and distributive properties",
          y: 3,
          description:
            "The student understands the key properties of real number operations and can apply them in simplifying and evaluating expressions. Level 3 suggests reliable use of these properties in structured settings.",
          // "Field axioms define the basic properties of real numbers under addition and multiplication, such as commutativity, associativity, and distributivity.",
        },
        {
          x: "Rules of signs for addition, subtraction, multiplication, and division",
          y: 1,
          description:
            "Order axioms establish the rules for inequalities among real numbers, including the trichotomy law and transitivity.",
        },
        {
          x: "Combining rational and irrational numbers under operations",
          y: 2,
          description:
            "The student has made initial progress in understanding how rational and irrational numbers interact under basic operations. Mastery at level 2 shows awareness of common outcomes and the ability to handle straightforward cases.",
          // "The completeness axiom ensures that every non-empty set of real numbers with an upper bound has a least upper bound.",
        },
      ],
    },
    {
      name: "Representing Real Numbers on the Number Line through Successive Magnification",
      data: [
        {
          x: "Visualizing non-terminating, non-repeating decimals",
          y: 1,
          description: "",
          // "The student shows strong ability to interpret and visualize non-terminating, non-repeating decimals on the number line. Mastery at level 4 suggests clear conceptual understanding of irrational numbers and how they are represented graphically.",
          // "Field axioms define the basic properties of real numbers under addition and multiplication, such as commutativity, associativity, and distributivity.",
        },
        {
          x: "Concept of limits in successive magnification",
          y: 3,
          description:
            "The student has grasped the idea that real numbers can be approximated through repeated magnification. At this level, there's growing conceptual clarity but more practice is needed for precision.",
          // "Order axioms establish the rules for inequalities among real numbers, including the trichotomy law and transitivity.",
        },
        {
          x: "Demonstrating uniqueness of position of real numbers on the number line",
          y: 5,
          description:
            "The student effectively demonstrates how each real number occupies a unique location on the number line. Level 5 mastery reflects both theoretical understanding and practical application.",
          // "Mastery at level 3 reflects that the student can identify and explain how real numbers have unique positions on the number line, especially in the context of magnification and decimal approximations.",
          // "The completeness axiom ensures that every non-empty set of real numbers with an upper bound has a least upper bound.",
        },
      ],
    },
    {
      name: "Real Numbers",
      data: [
        {
          x: "Set representation and Venn diagrams of rational and irrational numbers",
          y: 2,
          description:
            "The student is developing an understanding of how rational and irrational numbers relate within the broader number system. At level 2, there's growing familiarity with using Venn diagrams to represent these relationships visually.",
          // "Field axioms define the basic properties of real numbers under addition and multiplication, such as commutativity, associativity, and distributivity.",
        },
        {
          x: "Density property of real numbers",
          y: 6,
          description:
            "Reaching level 6 shows the student has deep comprehension of the density property — particularly, recognizing that between any two real numbers, another real number always exists. This understanding extends to reasoning with approximations and limits.",
          // "Order axioms establish the rules for inequalities among real numbers, including the trichotomy law and transitivity.",
        },
        {
          x: "Real numbers as a complete ordered field",
          y: 0,
          description:
            "The student has not yet demonstrated understanding of the axiomatic structure of real numbers. The failure suggests difficulty with formal definitions such as completeness and order, requiring targeted conceptual review.",
          // "The student demonstrates an intermediate understanding of the axiomatic structure of real numbers. Mastery at level 3 reflects familiarity with key properties like completeness and order, though further exploration is encouraged.",
          // "The completeness axiom ensures that every non-empty set of real numbers with an upper bound has a least upper bound.",
        },
      ],
    },
    {
      name: "Representing Irrational Numbers on the Number Line",
      data: [
        {
          x: "Geometrical method to represent ?n on the number line",
          y: 1,
          description: "",
          // "The real number line provides a bijective (one-to-one and onto) correspondence between points on a line and real numbers.",
        },
        {
          x: "Use of Pythagorean Theorem in locating irrational numbers",
          y: 5,
          description:
            "The student has begun to apply geometric methods such as the Pythagorean Theorem to locate irrational numbers. Mastery at level 2 indicates the ability to construct or interpret simple geometric representations.",
          // "The Archimedean property states that for any two positive real numbers, there exists a natural number multiple of one that exceeds the other.",
        },
        {
          x: "Approximating irrational numbers through decimal expansion",
          y: 5,
          description:
            "At level 5, the student confidently approximates irrational numbers using decimal expansion. This level of mastery reflects strong numerical intuition and the ability to apply these concepts in estimation tasks.",
          // "In the standard real number system, there are no infinitesimally small numbers; every positive real number is greater than some positive rational number.",
        },
      ],
    },
    {
      name: "Irrational Numbers",
      data: [
        {
          x: "Difference between rational and irrational numbers with examples",
          y: 6,
          description:
            "The student exhibits advanced understanding of the distinctions between rational and irrational numbers, supported by relevant examples. Mastery at level 6 suggests the ability to explain these concepts clearly and identify number types with confidence.",
          // "The trichotomy law asserts that for any two real numbers, exactly one of the following holds: the first is less than, equal to, or greater than the second.",
        },
        {
          x: "Proof of irrationality (e.g., why ?2 is irrational)",
          y: 2,
          description:
            "The student has been introduced to basic proof strategies demonstrating the irrationality of numbers like √2. Mastery at level 2 suggests early engagement with formal mathematical reasoning.",
          // "Transitivity in inequalities means that if a < b and b < c, then a < c.",
        },
        {
          x: "Identifying irrational numbers among decimal expansions",
          y: 1,
          description: "",
          // "Monotonicity of operations refers to the property that adding or multiplying both sides of an inequality by a positive number preserves the inequality.",
        },
      ],
    },
    {
      name: "Introduction",
      data: [
        {
          x: "Nature and classification of numbers (natural, whole, integers, rational, irrational, real)",
          y: 7,
          description:
            "The student has achieved full mastery in the subtopic “Nature and classification of numbers”, successfully completing all six levels of the quiz. This indicates a thorough understanding of the various types of numbers — including natural, whole, integers, rational, irrational, and real numbers — and how they are categorized within the number system. The student is able to accurately differentiate between these number sets and comprehend their hierarchical relationships. Their performance suggests strong conceptual clarity and the ability to apply this knowledge in both theoretical and applied contexts, such as interpreting set diagrams or solving classification-based problems.",
          // "Constructive density proofs demonstrate that between any two real numbers, there exists another real number, often by explicitly constructing such a number.",
        },
        {
          x: "Evolution and historical development of the number system",
          y: 2,
          description:
            "In the subtopic “Evolution and historical development of the number system”, the student has completed the first level of the quiz, demonstrating an initial exposure to the topic. This suggests a basic awareness of how the concept of numbers has developed over time — from early counting systems to the more formalized structures used in modern mathematics. While the student has made a promising start, further exploration is needed to build a deeper understanding of the cultural, historical, and mathematical milestones that have shaped the number system as we know it today.",
          // "Topological density refers to the property that the real numbers are dense in themselves, meaning between any two real numbers, there are infinitely many others.",
        },
        {
          x: "Importance of real numbers in real-life contexts and applications",
          y: 1,
          description:
            "Every real number can be approximated arbitrarily closely by finite decimal expansions, reflecting the density of rational numbers within the reals.",
        },
      ],
    },
  ];

  const options = {
    chart: {
      type: "heatmap",
      height: 450,
      toolbar: { show: false },
      background: "transparent",
      // fontFamily: "Poppins, sans-serif",
      events: {
        dataPointSelection: (event, chartContext, config) => {
          const seriesIndex = config.seriesIndex;
          const dataPointIndex = config.dataPointIndex;
          const subtopic = topicsData[seriesIndex].data[dataPointIndex];
          setSelectedSubtopic({
            topic: topicsData[seriesIndex].name,
            subtopic: subtopic.x,
            description: subtopic.description,
            mastery: [
              "Weak",
              "Not Attempted",
              "Level 1",
              "Level 2",
              "Level 3",
              "Level 4",
              "Level 5",
              "Level 6",
            ][Math.round(subtopic.y)],
          });
        },
      },
    },
    states: {
      hover: {
        filter: {
          type: "none", // Disable hover effect
        },
      },
      active: {
        allowMultipleDataPointsSelection: false,
        filter: {
          type: "normal",
          value: 0.1, // How much to lighten — you can adjust or use `none`
        },
      },
    },
    tooltip: {
      enabled: false,
    },
    // tooltip: {
    //   enabled: true,
    //   x: {
    //     show: false, // disables default x label
    //   },
    //   y: {
    //     formatter: () => "", // disables default y value
    //   },
    //   custom: function ({ series, seriesIndex, dataPointIndex, w }) {
    //     const subtopic = w.config.series[seriesIndex].data[dataPointIndex];
    //     return `<div style="
    //   background: white;
    //   color: black;
    //   padding: 8px 12px;
    //   border: 1px solid #ddd;
    //   border-radius: 5px;
    //   font-family: Poppins, sans-serif;
    //   font-size: 13px;
    //   max-width: 300px;
    //   white-space: normal;
    //   word-wrap: break-word;
    // ">
    //   ${subtopic.x}
    // </div>`;
    //   },
    // },
    legend: {
      show: false,
    },
    plotOptions: {
      heatmap: {
        shadeIntensity: 0.8,
        radius: 0,
        reverseNegativeShade: false,
        useFillColorAsStroke: false,
        colorScale: {
          // ranges: [
          //   { from: -2, to: 0, name: "Weak", color: "#C62828" },
          //   { from: 0.6, to: 1.5, name: "Average", color: "#F9A825" },
          //   { from: 1, to: 6, name: "Good", color: "#2E7D32" },
          // ],
          ranges: [
            { from: 0, to: 1, name: "Weak", color: "#C62828" },
            { from: 1, to: 1, name: "Not Attempted", color: "#ffffff" },
            { from: 2, to: 7, name: "Passed", color: "#2E7D32" },
            // { from: 1, to: 1.9, name: "Level 1", color: "#2e7d323d" },
            // { from: 2, to: 2, name: "Level 2", color: "#2E7D32" },
            // { from: 3, to: 3, name: "Level 3", color: "#2E7D32" },
            // { from: 4, to: 4, name: "Level 4", color: "#2E7D32" },
            // { from: 4.9, to: 5, name: "Level 5", color: "#2E7D32" },
            // { from: 5.9, to: 6, name: "Level 6", color: "#24da2dff" },
            // { from: 3, to: 3, name: "Level 3", color: "rgba(27,138,90,0.6)" },
            // { from: 4, to: 4, name: "Level 4", color: "rgba(27,138,90,0.8)" },
            // { from: 5, to: 5, name: "Level 5", color: "rgba(27,138,90,1)" },
            // { from: 6, to: 6, name: "Level 6", color: "rgba(27,138,90,1)" },
          ],
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val, opts) => {
        const fullText =
          opts.w.config.series[opts.seriesIndex].data[opts.dataPointIndex].x;
        const maxLength = 35;
        return fullText.length > maxLength
          ? fullText.substring(0, maxLength) + "..."
          : fullText;
      },
      // formatter: (val, opts) =>
      //   opts.w.config.series[opts.seriesIndex].data[opts.dataPointIndex].x,
      style: {
        fontSize: "14px",
        fontWeight: "400",
        fontFamily: "Poppins, sans-serif",
        colors: ["#000"],
      },
      background: { enabled: false },
    },
    xaxis: {
      type: "category",
      labels: { show: false },
      style: {
        fontFamily: "Poppins, sans-serif",
      },
    },
    yaxis: {
      categories: topicsData.map((topic) => topic.name),
      labels: {
        style: {
          fontSize: "15px",
          fontWeight: "500",
          fontFamily: "Poppins, sans-serif",
        },
      },
    },
    title: {
      text: "Real Numbers Concept Mastery",
      align: "center",
      style: {
        fontSize: "18px",
        fontWeight: "500",
        fontFamily: "Poppins, sans-serif",
      },
    },
    stroke: {
      width: 0.1,
      // colors: ["#8D9797"],
    },
  };

  const series = topicsData;

  return (
    <>
      <Button
        style={{
          display: "flex",
          justifyContent: "flex-start",
          paddingRight: "10px",
          marginBottom: "10px",
          // minWidth: "unset",
          // width: "40px",
          // borderRadius:"30px"
        }}
        onClick={() => {
          if (deepSubTopicBtn) deepSubTopicBtn();
        }}
        variant="contained"
        sx={{ paddingLeft: "5px" }}
      >
        <ArrowCircleLeftIcon
          fontSize="medium"
          // sx={{ padding: "0px" }}
          sx={{ marginRight: "5px" }}
        />
        <Typography
          // component="div"
          sx={{
            textTransform: "none",
            display: "flex",
            alignItems: "center",
          }}
          fontSize="16px"
          // color="primary"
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
          // margin: "20px",
        }}
      >
        <ReactApexChart
          options={options}
          series={series}
          type="heatmap"
          height={450}
        />
      </div>
      <div>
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
            {selectedSubtopic.mastery !== "Not Attempted" && (
              <p>Description: {selectedSubtopic.description}</p>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default HeatMapAnalytics;
