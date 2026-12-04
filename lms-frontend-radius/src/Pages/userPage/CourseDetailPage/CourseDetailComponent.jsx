import React from "react";
import styled from "./CourseDetailComponent.module.css";
import HeaderComponent from "../../../component/header/HeaderComponent";
import CourseDetailCard from "../../../component/cards/CourseDetailCard";
import { Box, Stack, Typography } from "@mui/material";
import CourseSyllubsAccordation from "../../../component/accordation/CourseSyllubsAccordation";
import ImageCarousel from "../../../component/courasel/ImageCarousel";

function CourseDetailComponent() {
  const topicsData = [
    {
      title: "Module 1: Introduction to React",
      subtopics: [
        {
          title: "What is React?",
          items: [
            "Definition of React",
            "Key features of React",
            "Advantages of using React",
          ],
        },
        {
          title: "Setting up a React project",
          items: [
            "Installing Node.js and npm",
            "Creating a new React app with Create React App",
            "Understanding the project structure",
            "Running the development server",
            "Building the production app",
          ],
        },
        {
          title: "JSX in React",
          items: [
            "What is JSX?",
            "JSX vs HTML",
            "Embedding expressions in JSX",
            "JSX attributes and children",
          ],
        },
      ],
    },
    {
      title: "Module 2: React Components",
      subtopics: [
        {
          title: "Functional Components",
          items: [
            "Definition of functional components",
            "Creating functional components",
            "Props in functional components",
            "Returning JSX from functional components",
          ],
        },
        {
          title: "Class Components",
          items: [
            "Understanding class components",
            "Creating class components",
            "Component lifecycle methods",
            "State in class components",
          ],
        },
        {
          title: "Component Communication",
          items: [
            "Passing data between components using props",
            "Lifting state up",
            "Parent-child communication",
          ],
        },
      ],
    },
    {
      title: "Module 3: React State and Lifecycle",
      subtopics: [
        {
          title: "State in React",
          items: [
            "What is state?",
            "Managing state in functional components with useState",
            "Updating and reading state",
            "Complex state management",
          ],
        },
        {
          title: "React Lifecycle Methods",
          items: [
            "Introduction to lifecycle methods",
            "Mounting phase methods",
            "Updating phase methods",
            "Unmounting phase methods",
          ],
        },
        {
          title: "React Hooks",
          items: [
            "What are hooks?",
            "Using useState and useEffect hooks",
            "Rules of hooks",
            "Custom hooks in React",
          ],
        },
      ],
    },
    {
      title: "Module 4: Advanced React Concepts",
      subtopics: [
        {
          title: "Context API",
          items: [
            "What is the Context API?",
            "Using the Context API to avoid prop drilling",
            "Creating and consuming context",
          ],
        },
        {
          title: "Higher-Order Components (HOCs)",
          items: [
            "What are HOCs?",
            "Creating reusable HOCs",
            "Examples of HOCs in React",
          ],
        },
        {
          title: "React Performance Optimization",
          items: [
            "Using React.memo for optimization",
            "Code-splitting with React.lazy and Suspense",
            "Avoiding unnecessary re-renders",
          ],
        },
      ],
    },
  ];

  const images = [
    "https://picsum.photos/800/400?random=1",
    "https://picsum.photos/800/400?random=2",
    "https://picsum.photos/800/400?random=3",
    "https://picsum.photos/800/400?random=4",
    "https://picsum.photos/800/400?random=5",
  ];
  const handelPayment = () => {
    // write code for payment functinalaity use satatic values as of now
  };

  return (
    <>
      <HeaderComponent hideTabs={false} />
      <Stack direction="row" sx={{ marginTop: "30px" }} justifyContent="center">
        <Stack
          direction={"column"}
          gap={2}
          sx={{
            width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
          }}
        >
          <CourseDetailCard handelPayment={handelPayment} />
          <Stack direction="column" sx={{ padding: "20px" }} gap={2}>
            <Typography variant="h5">View Schedule</Typography>
            <CourseSyllubsAccordation topics={topicsData} />
          </Stack>
        </Stack>
      </Stack>
      <ImageCarousel images={images} />
    </>
  );
}

export default CourseDetailComponent;
