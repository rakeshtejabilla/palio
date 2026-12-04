import React, { useState } from 'react';
import { Box, Typography, CircularProgress, Paper, IconButton, Tooltip } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PropTypes from 'prop-types';

const SimulationViewerPage = ({ url, filename }) => {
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

  return (
    <Paper elevation={3} sx={{ p: 2, bgcolor: '#fff' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 2 }}>
        <Tooltip title={filename} arrow placement="top">
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 600,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flex: 1,
              minWidth: 0
            }}
          >
            {filename}
          </Typography>
        </Tooltip>
        <IconButton
          aria-label="Open in new window"
          size="small"
          onClick={() => window.open(url, '_blank')}
          title="Open in new tab"
        >
          <OpenInNewIcon />
        </IconButton>
      </Box>

      <Box 
        sx={{ 
          position: 'relative', 
          width: '100%',
          paddingTop: '56.25%', // 16:9 aspect ratio
          bgcolor: '#fafafa',
          borderRadius: 1,
          overflow: 'hidden'
        }}
      >
        {loading && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1,
            }}
          >
            <CircularProgress size={50} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Loading simulation...
            </Typography>
          </Box>
        )}

        {error && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography variant="h6" color="error" gutterBottom>
              Failed to load simulation
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Please try again or open in a new tab
            </Typography>
          </Box>
        )}

        <iframe
          src={url}
          title={filename}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: '1px solid #e0e0e0',
            borderRadius: 8,
            display: loading || error ? 'none' : 'block',
          }}
          onLoad={handleLoad}
          onError={handleError}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          loading="eager"
        />
      </Box>
    </Paper>
  );
};

SimulationViewerPage.propTypes = {
  url: PropTypes.string.isRequired,
  filename: PropTypes.string.isRequired,
};

export default SimulationViewerPage;
