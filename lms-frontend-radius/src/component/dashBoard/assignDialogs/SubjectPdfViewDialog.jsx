import PropTypes from "prop-types";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { uploadUrl } from "../../../utils/uploadUrl";

/** Shows the study PDF the super admin uploaded for a subject. View only. */
const SubjectPdfViewDialog = ({ open, onClose, subjectName, pdfPath }) => {
  const url = uploadUrl(pdfPath);
  return (
    <Dialog open={open} onClose={onClose} maxWidth={url ? "lg" : "sm"} fullWidth>
      <DialogTitle>{subjectName} - PDF</DialogTitle>
      <DialogContent>
        {url ? (
          <iframe
            title={`${subjectName} PDF`}
            src={url}
            style={{ width: "100%", height: "70vh", border: 0, display: "block" }}
          />
        ) : (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="120px">
            <Typography color="text.secondary">
              No PDF has been added for this subject yet
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        {url && (
          <Button href={url} target="_blank" rel="noopener noreferrer">
            Open in new tab
          </Button>
        )}
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

SubjectPdfViewDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  subjectName: PropTypes.string,
  pdfPath: PropTypes.string,
};

export default SubjectPdfViewDialog;
