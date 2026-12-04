import React, { useState } from 'react';
import { Box, Typography, CircularProgress, Paper, IconButton, Tooltip } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PropTypes from 'prop-types';

const VideoPage = ({ url, filename }) => {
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
          bgcolor: '#000',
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
            <CircularProgress size={50} sx={{ color: '#fff' }} />
            <Typography variant="body2" sx={{ mt: 2, color: '#fff' }}>
              Loading video...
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
              Failed to load video
            </Typography>
            <Typography variant="body2" sx={{ color: '#ccc' }}>
              Please try again or open in a new tab
            </Typography>
          </Box>
        )}

        <video
          src={url}
          controls
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            borderRadius: 8,
            display: loading || error ? 'none' : 'block',
          }}
          onLoadedData={handleLoad}
          onError={handleError}
          preload="metadata"
        />
      </Box>
    </Paper>
  );
};

VideoPage.propTypes = {
  url: PropTypes.string.isRequired,
  filename: PropTypes.string.isRequired,
};

export default VideoPage;