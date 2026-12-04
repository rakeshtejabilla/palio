// import { useState } from "react";
import "./App.css";
import React from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import theme from "./theme";
import Routes from "./routes/Routes";
import { useEffect } from "react";
import { getCurrentUser } from "./utils/getCurrentUser";

function App() {
  const currentUser = getCurrentUser();

  const userRole = currentUser.role;

  const disableActionsForNonAdmins = () => {
    if (["admin", "super_admin", "teacher"].includes(userRole)) {
      return;
    }

    const handleRightClick = (e) => {
      e.preventDefault();
      // alert("Right-click is disabled.");
    };

    const handleCopy = (e) => {
      e.preventDefault();
      // alert("Copy is disabled.");
    };

    const handleKeyDown = (e) => {
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "C"))
      ) {
        e.preventDefault();
        // alert("Inspect element is disabled.");
      }
    };

    const handlePrintPage = (e) => {
      if (e.ctrlKey && e.key === "p") {
        e.preventDefault();
        // alert("Printing is disabled.");
      }
    };

    document.addEventListener("contextmenu", handleRightClick);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keydown", handlePrintPage);

    return () => {
      document.removeEventListener("contextmenu", handleRightClick);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("keydown", handleKeyDown);
      document.addEventListener("keydown", handlePrintPage);
    };
  };

  const preventScreenRecording = () => {
    document.addEventListener("fullscreenchange", () => {
      const fullscreenElement = document.fullscreenElement;

      if (fullscreenElement && userRole !== "student") {
        document.exitFullscreen();
        alert("Fullscreen mode is disabled for your role.");
      }
    });
  };

  useEffect(() => {
    if (!["admin", "super_admin", "teacher"].includes(userRole)) {
      disableActionsForNonAdmins();
      preventScreenRecording();

      window.onbeforeprint = () => {
        document.body.innerHTML = "";
      };
      window.onafterprint = () => {
        window.location.reload();
      };
    }

    return () => {
      window.onbeforeprint = null;
      window.onafterprint = null;
    };
  }, [userRole]);

  return (
    <>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Routes />
      </ThemeProvider>
    </>
  );
}

export default App;
