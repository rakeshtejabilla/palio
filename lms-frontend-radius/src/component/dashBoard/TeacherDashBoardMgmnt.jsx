import { Box, Typography } from "@mui/material";

export default function TeacherDashBoardMgmnt() {
  const getUserName = localStorage?.getItem("userName");

  return (
    <Box padding="20px">
      <Box>
        <Typography variant="h6" paddingBottom="15px" fontWeight="600" color="#000">
          Teacher Dashboard
        </Typography>
      </Box>
      <Box
        display="flex"
        flexDirection="column"
        justifyContent="center"
        sx={{
          height: "80px",
          borderRadius:"10px",
          backgroundImage:
            "linear-gradient(to right, rgb(37 98 234), rgb(30 65 177))",
          color: "#fff",
          padding:"12px",
        }}
      >
        <Box>
          <Typography fontWeight="500">Welcome, {getUserName || "Teacher"}</Typography>
        </Box>
        <Box>
          <Typography fontWeight="300" fonts>
            Monitor student progress and manage adaptive learning modules for
            optimal educational outcomes.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
