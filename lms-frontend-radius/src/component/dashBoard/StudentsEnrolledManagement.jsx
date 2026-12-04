import {
  Box,
  Button,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { TableVirtuoso } from "react-virtuoso";
// import Chance from "chance";
import SearchIcon from "@mui/icons-material/Search";
import { getAllStudentsEnrolledApi } from "../../service/services/moduleApi";

const StudentsEnrolledManagement = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [totalStudents, setTotalStudents] = useState(0);

  useEffect(() => {
    getAllStudentsEnrolled();
  }, []);

  // const getAllStudentsEnrolled = async () => {
  //   let response;
  //   try {
  //     response = await getAllStudentsEnrolledApi(courseId);
  //   } catch (error) {
  //     throw error;
  //   } finally {
  //     setTotalStudents(response.data.getStudentsEnrolled.users.length);
  //     setEnrolledStudents(response?.data?.getStudentsEnrolled?.users || []);
  //   }
  // };

  // const getAllStudentsEnrolled = async () => {
  //   let response;
  //   try {
  //     response = await getAllStudentsEnrolledApi(courseId);
  //   } catch (error) {
  //     throw error;
  //   } finally {
  //     const allStudents = response?.data?.getStudentsEnrolled?.users || [];
  //     const activeStudents = allStudents.filter((student) => student.is_active);
  //     setTotalStudents(activeStudents.length);
  //     setEnrolledStudents(activeStudents);
  //   }
  // };

  const getAllStudentsEnrolled = async () => {
    let response;
    try {
      response = await getAllStudentsEnrolledApi(courseId);
    } catch (error) {
      throw error;
    } finally {
      const allStudents = response?.data?.getStudentsEnrolled?.users || [];

      // const activeStudents = allStudents
      //   .filter((student) => student.is_active)
      //   .sort((a, b) => a.first_name.localeCompare(b.first_name));

      // const activeStudents = allStudents
      //   .filter((student) => student.is_active)
      //   .sort((b, a) => {
      //     const nameA = (a.first_name || "a").toLowerCase();
      //     const nameB = (b.first_name || "a").toLowerCase();
      //     return nameA.localeCompare(nameB);
      //   });

      const activeStudents = allStudents
        // .filter((student) => student.is_active)
        .sort((a, b) =>
          a.first_name.localeCompare(b.first_name, undefined, {
            sensitivity: "base",
          })
        );

      setTotalStudents(activeStudents.length);
      setEnrolledStudents(activeStudents);
    }
  };

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };

  const filteredStudents = enrolledStudents.filter((student) => {
    const searchLower = searchQuery.toLowerCase();

    const status = student.is_active ? "active" : "inactive";

    return (
      student.first_name.toLowerCase().includes(searchLower) ||
      student.last_name.toLowerCase().includes(searchLower) ||
      student.phone_number.includes(searchLower) ||
      student.email_id.toLowerCase().includes(searchLower) ||
      status === searchLower
      // (student.is_active ? "active" : "inactive").includes(searchLower)
    );
  });

  const columns = [
    {
      width: 75,
      label: "First Name",
      dataKey: "first_name",
    },
    {
      width: 50,
      label: "Last Name",
      dataKey: "last_name",
    },
    {
      width: 35,
      label: "Active",
      dataKey: "is_active",
      numeric: true,
    },
    {
      width: 60,
      label: "Phone Number",
      dataKey: "phone_number",
      numeric: true,
    },
    {
      width: 100,
      label: "Email ID",
      dataKey: "email_id",
    },
  ];

  // const rows = Array.from({ length: 20 }, (_, index) => createData(index));
  const rows = enrolledStudents;

  const VirtuosoTableComponents = {
    Scroller: React.forwardRef((props, ref) => (
      <TableContainer component={Paper} {...props} ref={ref} />
    )),
    Table: (props) => (
      <Table
        {...props}
        sx={{ borderCollapse: "separate", tableLayout: "fixed" }}
      />
    ),
    TableHead: React.forwardRef((props, ref) => (
      <TableHead {...props} ref={ref} />
    )),
    TableRow,
    TableBody: React.forwardRef((props, ref) => (
      <TableBody {...props} ref={ref} />
    )),
  };

  function fixedHeaderContent() {
    return (
      <TableRow>
        {columns.map((column) => (
          <TableCell
            key={column.dataKey}
            variant="head"
            align={column.numeric || false ? "center" : "left"}
            // align="center"
            style={{ width: column.width }}
            sx={{
              backgroundColor: "lightgray",
              fontWeight: "600",
              fontSize: "18px",
            }}
            //   sx={{ backgroundColor: "background.paper" }}
          >
            {column.label}
          </TableCell>
        ))}
      </TableRow>
    );
  }

  function rowContent(_index, row) {
    return (
      <React.Fragment>
        {columns.map((column) =>
          column.dataKey === "is_active" ? (
            <>
              <TableCell
                key={column.dataKey}
                // title={row[column.dataKey] ? "is Active" : "is inactive"}
                align={"center"}
              >
                {row[column.dataKey] ? (
                  <Typography
                    fontSize="13px"
                    fontWeight="400"
                    sx={{
                      backgroundColor: "#07D981",
                      borderRadius: "12px",
                      paddingY: "3px",
                    }}
                    color="#ffffff"
                  >
                    Active
                  </Typography>
                ) : (
                  <Typography
                    fontSize="13px"
                    fontWeight="400"
                    sx={{
                      backgroundColor: "#ED0202",
                      borderRadius: "12px",
                      paddingY: "3px",
                    }}
                    color="#ffffff"
                  >
                    In-Active
                  </Typography>
                )}
              </TableCell>
            </>
          ) : (
            <TableCell
              key={column.dataKey}
              align={column.numeric || false ? "center" : "left"}
              sx={{ fontSize: "16px", fontWeight: "500" }}
            >
              {row[column.dataKey]}
            </TableCell>
          )
        )}
      </React.Fragment>
    );
  }

  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <Box padding="20px" sx={{ backgroundColor: "#fff" }} height="100vh">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Button variant="contained" onClick={() => handleBack()}>
            Back
          </Button>
        </Box>
        <Box marginRight="15px">
          <Typography variant="h6" fontWeight="500">
            Total Students :{" "}
            <span style={{ fontWeight: "600" }}>{totalStudents}</span>
          </Typography>
        </Box>
      </Box>
      <Box>
        <Box display="flex" justifyContent="center">
          <Typography
            variant="h4"
            // fontSize="24px"
            fontWeight="500"
            sx={{ marginBottom: "10px" }}
          >
            Students Enrolled
          </Typography>
        </Box>
        <Box>
          <Box>
            <TextField
              id="outlined-start-adornment"
              placeholder="Enter the first name, last name, phone number, email id, active or inactive"
              autoComplete="off"
              sx={{ width: "100%" }}
              value={searchQuery}
              onChange={handleSearch}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="medium" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>
          <Box>
            <Paper style={{ height: "75vh", width: "100%", marginTop: "20px" }}>
              <TableVirtuoso
                data={filteredStudents}
                components={VirtuosoTableComponents}
                fixedHeaderContent={fixedHeaderContent}
                itemContent={rowContent}
              />
            </Paper>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default StudentsEnrolledManagement;
