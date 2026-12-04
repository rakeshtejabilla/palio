import React, { useState, useEffect, useCallback } from 'react';
import { Box, IconButton, Paper, Stack } from '@mui/material';
import { KeyboardArrowLeft, KeyboardArrowRight } from '@mui/icons-material';

const ImageCarousel = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToSlide = useCallback((index) => {
    setCurrentIndex(index);
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    const timer = setInterval(goToNext, 3000); // Change slide every 3 seconds
    return () => clearInterval(timer);
  }, [goToNext]);

  return (
    <Box sx={{ position: 'relative', width: '100%', height: 400, overflow: 'hidden' }}>
      <Box sx={{ 
        display: 'flex', 
        transition: 'transform 0.5s ease-in-out',
        transform: `translateX(calc(-${currentIndex * 100}% - ${currentIndex * 15}%))`,
      }}>
        {[...images, ...images.slice(0, 2)].map((image, index) => (
          <Paper
            key={index}
            elevation={3}
            sx={{
              flexShrink: 0,
              width: '70%',
              height: 400,
              marginRight: '15%', // This creates space between slides
            }}
          >
            <Box
              component="img"
              src={image}
              alt={`Slide ${(index % images.length) + 1}`}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </Paper>
        ))}
      </Box>
      <IconButton
        onClick={() => goToSlide((currentIndex - 1 + images.length) % images.length)}
        sx={{
          position: 'absolute',
          left: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          bgcolor: 'background.paper',
          '&:hover': { bgcolor: 'background.default' },
        }}
      >
        <KeyboardArrowLeft />
      </IconButton>
      <IconButton
        onClick={goToNext}
        sx={{
          position: 'absolute',
          right: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          bgcolor: 'background.paper',
          '&:hover': { bgcolor: 'background.default' },
        }}
      >
        <KeyboardArrowRight />
      </IconButton>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          position: 'absolute',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        {images.map((_, index) => (
          <Box
            key={index}
            onClick={() => goToSlide(index)}
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              bgcolor: currentIndex === index ? 'primary.main' : 'grey.400',
              cursor: 'pointer',
            }}
          />
        ))}
      </Stack>
    </Box>
  );
};

export default ImageCarousel;