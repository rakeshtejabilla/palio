import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { TableVirtuoso } from "react-virtuoso";
import Chance from "chance";
import styled from "./AssignmentManagement.module.css";
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Button,
  Divider,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import Popover from "@mui/material/Popover";
import PopupState, { bindTrigger, bindPopover } from "material-ui-popup-state";
import FileOpenOutlinedIcon from "@mui/icons-material/FileOpenOutlined";
import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { getAssignmentStudentsListApi } from "../../service/services/moduleApi";
// import { getAllUsers } from "../../service/services/userManagmentApi";
import { useEffect } from "react";
import { getStudentsEnrolledApi } from "../../service/services/moduleApi";
import { updateStudentAssignmentMarks } from "../../service/services/moduleApi";
import EditIconSvg from "../../assets/Icons/EditIconSvg";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import DeleteIconSvg from "../../assets/Icons/DeleteIconSvg";

const chance = new Chance(42);

function createData(id) {
  return {
    id,
    firstName: chance.first(),
    lastName: chance.last(),
    age: chance.age(),
    phone: chance.phone(),
    state: chance.state({ full: true }),
  };
}

const columns = [
  // { width: 45, label: "Title", dataKey: "assignment_title" },
  {
    width: 30,
    label: "Name",
    dataKey: "first_name",
  },
  //   {
  //     width: 100,
  //     label: "Last Name",
  //     dataKey: "lastName",
  //   },
  {
    width: 40,
    label: "Status",
    dataKey: "assignment_submission_stage",
    // dataKey: "age",
    // numeric: true,
    test: true,
  },
  {
    width: 30,
    label: "Submitted",
    // dataKey: "state",
    // dataKey: "age",
    dataKey: "assignment_submission_date",
    date: true,
    numeric: true,
  },
  {
    width: 20,
    label: "File",
    // dataKey: "phone",
    dataKey: "file",
    file: true,
  },
  {
    width: 10,
    label: "Marks",
    dataKey: "user_assignment_score",
    marks: true,
    // dataKey: "phone",
  },
  {
    width: 10,
    label: "Delete",
    // dataKey: "delete",
    dataKey: "lastName",
    action: true,
    // dataKey: "phone",
  },
];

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

export default function AssignmentManagement({ assignData }) {
  const { assignment_id } = assignData;
  const navigate = useNavigate();
  const { id: courseId } = useParams();
  // const [assignId, setAssignId] = useState(null);
  const [data, setAssignmentData] = useState(null);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalSubmittedStudents, setTotalSubmittedStudents] = useState(0);
  const [downloadButton, setDownloadButton] = useState(false);
  const [editMarks, setEditMarks] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchAssignmentSubmissions();
  }, []);

  const handleBack = () => {
    navigate(`/dashboard/edit/course/${courseId}`);
  };

  const fetchAssignmentSubmissions = async () => {
    let response, response2;
    try {
      response = await getAssignmentStudentsListApi(assignData.assignment_id);
      response2 = await getStudentsEnrolledApi(courseId);
    } catch (error) {
      throw error;
    }
    setAssignmentData(response);
    const submittedStudents = response?.data?.getAssignmentStudentsList.filter(
      (eachStudent) => {
        return eachStudent.assignment_submission_stage === "submitted";
      }
    );
    setTotalSubmittedStudents(submittedStudents?.length);
    setTotalStudents(response2?.data?.getStudentsEnrolled?.users.length);
  };

  // const rows = data?.data?.getAssignmentStudentsList?.topic[0]?.assignment[0]?.assignmentSubmission;
  const rows = data?.data?.getAssignmentStudentsList;
  // const rows = data?.data?.getAssignmentStudentsList;
  // const submitted = rows?.map((eachStudent) => {
  //   return eachStudent.assignment_submission_stage
  // });

  function formatDate(dateString) {
    const date = new Date(dateString);

    function getOrdinalSuffix(day) {
      if (day > 3 && day < 21) return "th";
      switch (day % 10) {
        case 1:
          return "st";
        case 2:
          return "nd";
        case 3:
          return "rd";
        default:
          return "th";
      }
    }

    const day = date.getDate();
    const month = date.toLocaleString("default", { month: "short" });
    const year = date.getFullYear();

    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    minutes = minutes < 10 ? "0" + minutes : minutes;

    const timezone = "IST";

    // const formattedDate = `${day}${getOrdinalSuffix(day)} ${month}, ${year} ${hours}:${minutes} ${ampm} (${timezone})`;
    // const formattedDate = `${day}${getOrdinalSuffix(day)} ${month}, ${year} (${timezone})`;
    const formattedDate = `${day}${getOrdinalSuffix(day)} ${month}, ${year} ${hours}:${minutes} ${ampm}`;

    return formattedDate;
  }

  // const handlePopOpen = (row, column) => {
  //   if(row.assignment_submission_url){
  //     setDownloadButton(true);
  //   }
  // }

  const filteredRows =
    data?.data?.getAssignmentStudentsList?.filter((row) => {
      return (
        row?.users?.first_name
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        row?.assignment_submission_stage
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      );
    }) || [];

  const handleSaveMarks = async (row) => {
    let payload;
    let response;
    payload = {
      assignment_id: assignData.assignment_id,
      user_id: row.users.user_id,
      user_assignment_score: editMarks[row.users.user_id],
    };
    try {
      response = await updateStudentAssignmentMarks(payload);
    } catch (error) {
      throw error;
    } finally {
      // console.log(
      //   `User ${row.users.first_name} assigned marks: ${editMarks[row.users.user_id]}`
      // );

      // Update marks in state (if required for UI)
      setAssignmentData((prevData) => {
        return {
          ...prevData,
          data: {
            ...prevData.data,
            getAssignmentStudentsList:
              prevData.data.getAssignmentStudentsList.map((student) =>
                student.users.user_id === row.users.user_id
                  ? {
                      ...student,
                      user_assignment_score: editMarks[row.users.user_id],
                    }
                  : student
              ),
          },
        };
      });

      setEditMarks({ ...editMarks, [row.users.user_id]: undefined }); // Hide input after saving
      return response;
    }
  };

  const handleCancelEdit = (row) => {
    setEditMarks({ ...editMarks, [row.users.user_id]: undefined }); // Reset edit state
  };

  const handleDownloadButton = (row, popupState, column) => {
    const fileUrl = row.assignment_submission_file; // This should be your actual file URL or path.

    // Create a temporary <a> element to trigger the download
    const link = document.createElement("a");
    link.href = fileUrl; // Set the href to the file URL

    // link.download = fileUrl.split("/").pop(); // Optional: sets the downloaded file's name, here it's set to the filename from URL

    document.body.appendChild(link);
    link.click(); // Programmatically click the link to trigger download
    document.body.removeChild(link); // Remove the link after download starts
    
    // Optionally, you can close the popover after download

    popupState.close();
  };

  const handleOpenLink = (row, popupState, column) => {
    const linkUrl = row;
    if (
      linkUrl.assignment_submission_url.includes("http://") ||
      linkUrl.assignment_submission_url.includes("https://")
    ) {
      open(linkUrl.assignment_submission_url);
    }
    popupState.close();
  };

  function fixedHeaderContent() {
    return (
      <TableRow>
        {columns.map((column) => (
          <TableCell
            key={column.dataKey}
            variant="head"
            // align={column.numeric || false ? "right" : "left"}
            align={
              column.dataKey === "first_name" ||
              column.dataKey === "user_assignment_score" ||
              false
                ? "left"
                : "center"
            }
            // align={column.dataKey === "user_assignment_score" ? "left" : ""}
            style={{ width: column.width }}
            sx={{
              backgroundColor: "#d4d4d4",
              fontSize: "20px",
              fontWeight: "600",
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
        {columns.map((column) => (
          <TableCell
            sx={{ paddingY: "6px", fontWeight: "500", fontSize: "17px" }}
            key={column.dataKey}
            // align={column.numeric || false ? "right" : "left"}
            align={column.dataKey === "first_name" || false ? "left" : "center"}
          >
            {/* {column.dataKey === true ? "" : row[column.dataKey]} */}
            {/* {row[column.dataKey]} */}
            {/* {column.dataKey === row[column.dataKey] ? "assignment" : ""} */}
            {column.dataKey === "first_name" ? row?.users[column.dataKey] : ""}
            {column.test ? row[column.dataKey] : ""}
            {column.date ? formatDate(row[column.dataKey]) : ""}
            {column.file ? (
              <Box>
                <PopupState variant="popover" popupId="demo-popup-popover">
                  {(popupState) => (
                    <div>
                      <Button {...bindTrigger(popupState)}>
                        <FileOpenOutlinedIcon />
                      </Button>
                      <Popover
                        {...bindPopover(popupState)}
                        anchorOrigin={{
                          vertical: "bottom",
                          horizontal: "left",
                        }}
                        transformOrigin={{
                          vertical: "top",
                          horizontal: "center",
                        }}
                      >
                        <Box
                          sx={{ paddingY: "10px", paddingX: "10px" }}
                          display="flex"
                          flexDirection="column"
                          gap={1}
                        >
                          <Button
                            variant="contained"
                            disabled={row.assignment_submission_file === null}
                            onClick={() =>
                              handleDownloadButton(row, popupState, column)
                            }
                          >
                            Download
                          </Button>
                          <Divider />
                          <Button
                            variant="contained"
                            disabled={
                              row.assignment_submission_url === "" ||
                              row.assignment_submission_url === null
                            }
                            onClick={() =>
                              handleOpenLink(row, popupState, column)
                            }
                          >
                            Open Link
                          </Button>
                        </Box>
                      </Popover>
                    </div>
                  )}
                </PopupState>
              </Box>
            ) : (
              ""
            )}
            {column.marks ? (
              <Box display="flex" alignItems="center" gap={1}>
                {editMarks[row.users.user_id] !== undefined ? (
                  <>
                    <Box>
                      <TextField
                        type="number"
                        variant="outlined"
                        size="small"
                        value={editMarks[row.users.user_id]}
                        onChange={(e) =>
                          setEditMarks({
                            ...editMarks,
                            [row.users.user_id]: e.target.value,
                          })
                        }
                        sx={{ width: "80px" }}
                      />
                    </Box>
                    <Button
                      size="small"
                      color="success"
                      onClick={() => handleSaveMarks(row)}
                    >
                      <CheckCircleOutlineOutlinedIcon />
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => handleCancelEdit(row)}
                    >
                      <CancelOutlinedIcon />
                    </Button>
                  </>
                ) : (
                  <Box display="flex" alignItems="center">
                    <Box>
                      <Typography
                        sx={{
                          width: "45px",
                          // textAlign: "center",
                        }}
                        fontWeight="500"
                      >
                        {row.user_assignment_score ?? 0}
                      </Typography>
                    </Box>
                    <Box>
                      <Button
                        onClick={() =>
                          setEditMarks({
                            ...editMarks,
                            [row.users.user_id]: row.user_assignment_score ?? 0,
                          })
                        }
                      >
                        <EditIconSvg
                          sx={{
                            "& path": {
                              fill: "#4a90e2 !important",
                            },
                          }}
                        />
                      </Button>
                    </Box>
                  </Box>
                )}
              </Box>
            ) : (
              ""
            )}
            {column.action ? (
              <Box>
                <PopupState variant="popover" popupId="demo-popup-popover">
                  {(popupState) => (
                    <div>
                      <Button {...bindTrigger(popupState)}>
                        <DeleteIconSvg />
                      </Button>
                      <Popover
                        {...bindPopover(popupState)}
                        anchorOrigin={{
                          vertical: "bottom",
                          horizontal: "left",
                        }}
                        transformOrigin={{
                          vertical: "top",
                          horizontal: "center",
                        }}
                      >
                        <Box
                          sx={{ paddingY: "10px", paddingX: "10px" }}
                          display="flex"
                          gap={1}
                        >
                          <Button
                            variant="contained"
                            // onClick={() => {
                            //   console.log(row[column.dataKey], "yes"),
                            //     popupState.close();
                            // }}
                          >
                            Yes
                          </Button>
                          <Button
                            variant="outlined"
                            // onClick={() => console.log("no")}
                            onClick={() => popupState.close()}
                          >
                            No
                          </Button>
                        </Box>
                      </Popover>
                    </div>
                  )}
                </PopupState>
              </Box>
            ) : (
              ""
            )}
          </TableCell>
        ))}
      </React.Fragment>
    );
  }

  return (
    <Box
      className={styled.dashboard_assignment_mgmnt_container}
      sx={{ backgroundColor: "offwhite" }}
    >
      <Box
        padding="15px 70px 0px 20px"
        display="flex"
        justifyContent="space-between"
      >
        <Box>
          <Button
            style={{
              display: useParams().assignmentId === undefined ? "none" : "flex",
            }}
            variant="outlined"
            sx={{ textTransform: "none", fontWeight: "600", fontSize: "18px" }}
            onClick={() => handleBack()}
          >
            Back
          </Button>
        </Box>
        <Box>
          <Typography fontSize="18px" fontWeight="600">
            Total Submitted: {totalSubmittedStudents}
          </Typography>
          <Typography fontSize="18px" fontWeight="600">
            Total Students: {totalStudents}
          </Typography>
        </Box>
      </Box>
      <Box display="flex" flexDirection="column" padding="0px 55px">
        <Box paddingBottom="15px" display="flex" justifyContent="center">
          <Typography variant="h5" fontSize="26px" fontWeight="600">
            Assignment Submissions
          </Typography>
        </Box>
        <Box>
          <TextField
            id="search-input"
            placeholder="Search by Name or Status"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ width: "100%" }}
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
        <Box paddingTop="25px">
          <Paper style={{ height: "70vh", width: "100%" }}>
            <TableVirtuoso
              data={filteredRows}
              components={VirtuosoTableComponents}
              fixedHeaderContent={fixedHeaderContent}
              itemContent={rowContent}
            />
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
