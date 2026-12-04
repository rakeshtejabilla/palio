import React from 'react'

const MyComponent = () => {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <CardMedia
          component="img"
          alt="Your Image"
          height="200"
          image="path/to/your/image.jpg"
        />
      </Grid>
      <Grid item xs={12}>
        <Typography variant="h6">Get to know user experience design</Typography>
        <Typography variant="body1">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        </Typography>
        <Button variant="contained" color="primary">
          Start the Program
        </Button>
      </Grid>
    </Grid>
  );
};