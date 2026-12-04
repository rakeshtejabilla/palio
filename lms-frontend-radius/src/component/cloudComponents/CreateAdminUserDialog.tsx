import * as React from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import { createSchoolAdminAPI } from '../../service/services/cloud/userService';

const CreateAdminUserDialog = ({ openAdminDialog, handleAdminDialogClose, schoolsData, getAdminUsersAPI }) => {
  const [selectedSchoolId, setSelectedSchoolId] = React.useState("");
      const [isLoading, setIsLoading] = React.useState(false);


  const handleCreateSchoolAdminUser = async (payload) => {
      try {
            setIsLoading(true);
          const response = await createSchoolAdminAPI(payload);
          console.log(response);
          if(response && response.data){
               getAdminUsersAPI();
            }
            if(response && response.errors){
                console.error("Errors creating admin user:", response.errors);
                throw response.errors;
            }
      } catch (error) {
          console.error("Error creating admin user:", error);
      }finally {
          setIsLoading(false);
      }
  }

  const handleCreateAdminUser = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set("school_id", selectedSchoolId);
    const formJson = Object.fromEntries(formData.entries());

    handleCreateSchoolAdminUser(formJson);
    handleAdminDialogClose();
  };
  return (
       <Dialog
        open={openAdminDialog}
        onClose={(_event, reason) => {
            if (reason === "backdropClick" || reason === "escapeKeyDown") {
                return;
            }
        handleAdminDialogClose();
        }}
        slotProps={{
          paper: {
            component: 'form',
            onSubmit: handleCreateAdminUser,
          },
        }}
      >
        <DialogTitle>Create Admin User</DialogTitle>
        <DialogContent>
          <DialogContentText>
            To create a new admin user, please fill in the details below.
          </DialogContentText>
          <TextField
            autoFocus
            required
            margin="dense"
            id="email"
            name="email"
            label="Username or Email Address"
            type="text"
            fullWidth
            variant="standard"
          />
          <TextField
            required
            margin="dense"
            id="first_name"
            name="first_name"
            label="First Name"
            type="text"
            fullWidth
            variant="standard"
          />
          <TextField
            required
            margin="dense"
            id="last_name"
            name="last_name"
            label="Last Name"
            type="text"
            fullWidth
            variant="standard"
          />
          <TextField
            required
            margin="dense"
            id="password"
            name="password"
            label="Password"
            type="password"
            fullWidth
            variant="standard"
          />
          <FormControl fullWidth margin="dense" required variant="standard">
            <InputLabel id="school-select-label">School</InputLabel>
            <Select
              labelId="school-select-label"
              id="school_id"
              name="school_id"
              label="School"
              displayEmpty
              value={selectedSchoolId}
              onChange={(e) => setSelectedSchoolId(e.target.value)}
            >
              {schoolsData?.map((school) => (
                <MenuItem key={school.id} value={school.id}>
                  {school.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{marginY: 2}}>
          <Button onClick={handleAdminDialogClose} sx={{textTransform: "none"}} variant='outlined' disabled={isLoading}>Cancel</Button>
          <Button type="submit" sx={{textTransform: "none"}} variant='contained' disabled={isLoading} loading={isLoading}>Create Admin User</Button>
        </DialogActions>
      </Dialog>
  )
}

export default CreateAdminUserDialog