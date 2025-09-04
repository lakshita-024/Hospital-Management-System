import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';

function StatCard({ title, value }) {
  return (
    <Card sx={{ minWidth: 150, flex: 1, margin: 1 }}>
      <CardContent>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          {title}
        </Typography>
        <Typography variant="h4" component="div">
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default StatCard;
