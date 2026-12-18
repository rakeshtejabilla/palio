import { Alert } from "@mui/material";

const ViewOnlyInfo = () => (
  <Alert severity="info" sx={{ my: 2 }}>
    Your school is in Local mode, so this website is view only. Please use your
    school&apos;s local server. If it is not working, ask the super admin to
    switch your school to Cloud mode.
  </Alert>
);

export default ViewOnlyInfo;
