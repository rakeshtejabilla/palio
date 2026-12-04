import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
  palette: {
    primary: {
      main: "#4a90e2",
      light: "#ffc59d",
    },
    secondary: {
      main: "#dc004e",
    },
  },
  typography: {
    fontFamily: "poppins",
    h1: {
      fontSize: "2.5rem",
      fontWeight: 500,
    },
    h4: {
      fontWeight: 600,
    },
    body1: {
      fontSize: "1rem",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "30px",

          "&.MuiButton-outlined": {
            color: (theme) => theme.palette.primary.main,
          },
          "&.MuiButton-contained": {
            color: "white",
          },
          // color:"white",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: "8px",
            lineHeight: "1em",
          },
          "& .MuiOutlinedInput-input": {
            height: "1em",
          },
          "& .MuiFormLabel-root": {
            lineHeight: "1em",
          },
          "& .MuiChip-root": {
            height: "26px",
          },
          "& .MuiAutocomplete-input": {
            minHeight: "18px",
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          lineHeight: "1em",
          "& .MuiOutlinedInput-input": {
            height: "1em",
          },
        },
      },
    },
  },
});

export default theme;
