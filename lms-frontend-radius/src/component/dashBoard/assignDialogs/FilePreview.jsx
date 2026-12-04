import PropTypes from 'prop-types';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, IconButton, CircularProgress, Typography } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useState } from 'react';

const FilePreview = ({ open, onClose, url, actionType }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const handleLoad = () => {
    setLoading(false);
    setError(false);
  };

  const handleError = () => {
    setLoading(false);
    setError(true);
  };

  const handleClose = () => {
    setLoading(true);
    setError(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>{actionType === 'simulation' ? 'Simulation Preview' : 'Video Preview'}</span>
        {url && (
          <IconButton
            aria-label="Open in new window"
            size="small"
            onClick={() => window.open(url, '_blank')}
            sx={{ ml: 1 }}
            title="Open in new tab"
          >
            <OpenInNewIcon fontSize="small" />
          </IconButton>
        )}
      </DialogTitle>
      <DialogContent sx={{ minHeight: '500px' }}>
        <Box display="flex" flexDirection="column" alignItems="center" gap={2} position="relative">
          {loading && (
            <Box 
              display="flex" 
              flexDirection="column" 
              alignItems="center" 
              justifyContent="center" 
              gap={2}
              sx={{ 
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 1
              }}
            >
              <CircularProgress size={40} />
              <Typography variant="body2" color="text.secondary">
                Loading {actionType === 'simulation' ? 'simulation' : 'video'}...
              </Typography>
            </Box>
          )}
          
          {error && (
            <Box 
              display="flex" 
              flexDirection="column" 
              alignItems="center" 
              justifyContent="center"
              gap={2}
              sx={{ width: '100%', height: '500px' }}
            >
              <Typography variant="h6" color="error">
                Failed to load {actionType === 'simulation' ? 'simulation' : 'video'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Please try again or open in a new tab
              </Typography>
            </Box>
          )}

          {actionType === 'simulation' ? (
            <iframe
              src={url}
              title="Simulation Preview"
              style={{ 
                width: '100%', 
                height: '500px', 
                border: '1px solid #ccc', 
                borderRadius: 8,
                display: loading ? 'none' : 'block'
              }}
              onLoad={handleLoad}
              onError={handleError}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              loading="eager"
            />
          ) : (
            <video
              src={url}
              controls
              style={{ 
                width: '100%', 
                maxHeight: '500px', 
                borderRadius: 8,
                display: loading || error ? 'none' : 'block'
              }}
              onLoadedData={handleLoad}
              onError={handleError}
              preload="metadata"
            />
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ padding: '16px' }}>
        <Button variant="outlined" onClick={handleClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

FilePreview.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  url: PropTypes.string,
  actionType: PropTypes.oneOf(['simulation', 'video']).isRequired,
};

export default FilePreview;
