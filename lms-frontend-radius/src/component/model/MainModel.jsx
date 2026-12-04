import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import CloseIcon from '@mui/icons-material/Close';
import { BorderRight } from '@mui/icons-material';

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    // width: auto,
    bgcolor: 'background.paper',
    //   border: '1px solid #000',
    boxShadow: 24,
    borderRadius: "20px",
    p: 4,
};

export default function MainModel({ open, handleClose, children }) {

    return (
        <div>
            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={style}>
                    <CloseIcon
                        sx={{
                            position: "absolute",
                            width: "30px",
                            height: "30px",
                            top: "10px",
                            right: "10px",
                            cursor: "pointer"
                        }}
                        onClick={handleClose} />
                    {children}
                </Box>
            </Modal>
        </div>
    );
}