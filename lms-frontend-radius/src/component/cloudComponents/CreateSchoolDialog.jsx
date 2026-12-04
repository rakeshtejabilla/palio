import * as React from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { createSchoolAPI } from '../../service/services/cloud/schoolService';
import { schoolsDataSingleton } from '../../utils/schoolsDataSingleton';

const CreateSchoolDialog = ({openSchoolDialog, handleSchoolDialogClose, getSchoolsAPI}) => {

    const [isLoading, setIsLoading] = React.useState(false);


    const handleCreateSchoolAPI = async (schoolName) => {
        try {
            setIsLoading(true);
            const response = await createSchoolAPI(schoolName);
            if(response && response.data){
               await schoolsDataSingleton.refresh();
               getSchoolsAPI();
            }
            if(response && response.errors){
                console.error("Errors creating school:", response.errors);
                throw response.errors;
            }
        } catch (error) {
            console.error("Error creating school:", error);
            setIsLoading(false);
        }finally {
            setIsLoading(false);
        }
    }
  
    const handleCreateSchool = (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const formJson = Object.fromEntries(formData.entries());
        const schoolName = formJson["School Name"];
        console.log(schoolName);
        handleCreateSchoolAPI(schoolName);
        handleSchoolDialogClose();
    }

  return (
    <Dialog
        open={openSchoolDialog}
        onClose={(_event, reason) => {
            if (reason === "backdropClick" || reason === "escapeKeyDown") {
              return;
            }
            handleSchoolDialogClose();
        }}
        slotProps={{
          paper: {
            component: 'form',
            onSubmit: handleCreateSchool,
          },
        }}
      >
        <DialogTitle>Create School</DialogTitle>
        <DialogContent>
          <DialogContentText>
            To create a new school, please enter the school name here.
          </DialogContentText>
          <TextField
            autoFocus
            required
            margin="dense"
            id="name"
            name="School Name"
            label="School Name"
            type="text"
            fullWidth
            variant="standard"
            disabled={isLoading}
          />
        </DialogContent>
        <DialogActions sx={{marginY: 2}}>
          <Button onClick={handleSchoolDialogClose} sx={{textTransform: "none"}} disabled={isLoading} variant='outlined'>Cancel</Button>
          <Button type="submit" sx={{textTransform: "none"}} disabled={isLoading} loading={isLoading} variant='contained'>Create School</Button>
        </DialogActions>
    </Dialog>
  )
}

export default CreateSchoolDialog;