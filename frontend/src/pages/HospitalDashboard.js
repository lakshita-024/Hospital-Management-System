import React, { useEffect, useState } from 'react';
import { Box, Typography, Grid, Paper } from '@mui/material';

export default function HospitalDashboard() {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    staff: 0,
    appointments: 0,
  });

  useEffect(() => {
    // Fetch hospital-specific stats from backend API here
    // For now, using placeholder values
    setStats({
      patients: 150,
      doctors: 35,
      staff: 50,
      appointments: 24,
    });
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Hospital Dashboard
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Patients</Typography>
            <Typography variant="h3">{stats.patients}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Doctors</Typography>
            <Typography variant="h3">{stats.doctors}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Staff</Typography>
            <Typography variant="h3">{stats.staff}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Appointments Today</Typography>
            <Typography variant="h3">{stats.appointments}</Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
