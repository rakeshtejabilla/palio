import { Container,Typography, Button } from "@mui/material";
import React, { useState } from "react";
import styles from "./Quiz_Instructions.module.css";


const Quiz_Instructions = () => {
    const[isChecked,setIsChecked] = useState(false);

    const handleCheckBoxChange = (e) => {
        setIsChecked(e.target.checked);
    }
  return (
    <div>
      <Container
        className={styles.maincontainer}
        style={{ maxWidth: "100vw", minWidth: "96vh" }}
      >
        <div style={{ display: "flex", alignContent: "center" }}>
          <Typography
            variant="h2"
            style={{
              fontSize: "34px",
              fontFamily: "poppins",
              lineHeight: "36px",
            }}
          >
            Instructions for Quiz
          </Typography>
        </div>
        <div style={{ display: "flex" }}>
          <Typography variant="h5" color="red">
            Please read the instructions carefully before starting the quiz
          </Typography>
        </div>

        <br />
        <div className={styles.data}>
          <Typography variant="h6">
            1. Click Start Quiz at the bottom of the screen to start the quiz.
          </Typography>
          <Typography variant="h6">
            2. The Clock has been set at the server and count down at the top
            right side of the screen will display left our time to closure from
            where you can monitor time you have to complete the quiz.
          </Typography>
          <Typography variant="h6">
            3. Click on Next Buttom for the next question.
          </Typography>
          <Typography variant="h6">
            4. The color coded diagram on the right side of the screen shows the
            status of the question.
          </Typography>
        </div>
        <br />
        <div
          style={{
            display: "flex",
            gap: "40px",
            flexDirection: "column",
            paddingLeft: "20px",
          }}
        >
          <div style={{ display: "flex", gap: "40px", alignItems: "center" }}>
            <div className={styles.color}>
              <Typography className={styles.boxtext}>
                Red
                {/* Orange */}
              </Typography>
            </div>
            <Typography 
              style={{
                fontFamily: "poppins",
                fontWeight: "550",
                fontSize: "20px",
                lineHeight: "30px",
                color: "#000000",
              }}
            >
              Not Answered / Not Visited Questions
            </Typography>
          </div>

          <div style={{ display: "flex", gap: "40px", alignItems: "center" }}>
            <div className={styles.color}
              style={{backgroundColor: "#07D981",}}
            >
              <Typography  className={styles.boxtext}>
                Green
              </Typography>
            </div>
            <Typography
              style={{
                fontFamily: "poppins",
                fontWeight: "550",
                fontSize: "20px",
                lineHeight: "30px",
                color: "#000000",
              }}
            >
              Answered / Attempted Questions
            </Typography>
          </div>

          <div style={{ display: "flex", gap: "40px", alignItems: "center" }}>
            <div className={styles.color}
              style={{backgroundColor: "#D5E5F7",}}
            >
              <Typography className={styles.boxtext}
                style={{color: "#000000",}}
              >
                White
              </Typography>
            </div>
            <Typography
              style={{
                fontFamily: "poppins",
                fontWeight: "550",
                fontSize: "20px",
                lineHeight: "30px",
                color: "#000000",
              }}
            >
              Not Visited
            </Typography>
          </div>
        </div>
        <div style={{ display: "flex", paddingLeft: "19px", gap: "20px" }}>
          <input
            type="checkbox"
            checked={isChecked}
            onChange={handleCheckBoxChange}
            value="Checking"
            style={{ width: "35px", height: "35px", border: "1px" }}
          />
          <Typography
            style={{
              display: "flex",
              alignItems: "center",
              fontFamily: "poppins",
              fontWeight: "400",
              fontSize: "20px",
              lineHeight: "30px",
              color: "#000000",
            }}
          >
            I have read and understood the instructions given above
          </Typography>
        </div>
        <div>
          <Button className={styles.button} disabled={!isChecked}>
            <Typography
              style={{
                fontFamily: "popppins",
                fontWeight: "700",
                fontSize: "32px",
                lineHeight: "48px",
              }}
            >
              Start Quiz
            </Typography>
          </Button>
        </div>
      </Container>
    </div>
  );
};

export default Quiz_Instructions;
