import * as React from 'react';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import logo from '../../assets/aidownload.jpeg'


export default function CardComponent({
    Image,
    title,
    description,
    handelDetails
}) {
  return (
    <Card sx={{ maxWidth: 345, borderRadius:"20px" }} elevation={4}>
      <CardMedia
        sx={{ height: 140 }}
        image={logo}
      />
      <CardContent>
        <Typography gutterBottom variant="h5" component="div">
          {title}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary',textAlign:"justify" }}>
          {description}
        </Typography>
      </CardContent>
      <CardActions sx={{borderTop:"2px solid #0808082e;", display:"flex", justifyContent:"center"}}>
        <Button size="small" onClick={handelDetails}>View Details</Button>
      </CardActions>
    </Card>
  );
}