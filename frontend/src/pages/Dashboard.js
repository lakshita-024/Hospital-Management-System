import React, { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import {
  Box,
  Typography,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  Grid,
  ListItemButton
} from '@mui/material';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import NearestHospitals from '../components/NearestHospitals';

function Dashboard({ token }) {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    try {
      const decoded = jwtDecode(token);
      setUserInfo(decoded);

      // Fetch hospitals for all users for unified dashboard
      fetch('http://localhost:5000/api/hospitals')
        .then(response => response.json())
        .then(data => {
          setHospitals(data);
          setLoading(false);
        })
        .catch(error => {
          console.error('Error fetching hospitals:', error);
          setLoading(false);
        });
    } catch (error) {
      setLoading(false);
      setUserInfo(null);
    }
  }, [token]);

  if (!userInfo) {
    return <p>Invalid or missing token. Please login.</p>;
  }

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  // Unified dashboard view for all roles
  const recentHospitals = hospitals.slice(-5).reverse();
  const totalHospitals = hospitals.length;
  const totalBeds = 120; // Placeholder value
  const totalDoctors = 45; // Placeholder value
  const totalPatients = 350; // Placeholder value

  return (
    <Box sx={{ marginTop: 4 }}>
      <Typography variant="h4" gutterBottom>Dashboard</Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Hospitals" value={totalHospitals} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Beds" value={totalBeds} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Doctors" value={totalDoctors} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Patients" value={totalPatients} />
        </Grid>
      </Grid>

      <Box sx={{ my: 3 }}>
        <Typography variant="h6">Recent Additions</Typography>
        <Paper elevation={3} sx={{ maxWidth: 400, p: 2 }}>
          <List>
            {recentHospitals.length === 0 && (
              <ListItem>
                <ListItemText primary="No hospitals yet" />
              </ListItem>
            )}
            {recentHospitals.map(hospital => (
              <ListItem key={hospital._id} component={Link} to={`/hospitals/${hospital._id}`} disablePadding>
                <ListItemButton>
                  <ListItemText primary={hospital.name} secondary={hospital.location} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
      </Box>

      <Box sx={{ my: 3 }}>
        <NearestHospitals />
      </Box>

      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button variant="contained" color="primary" component={Link} to="/add-hospital">
          Add Hospital
        </Button>
        <Button variant="outlined" color="primary" component={Link} to="/hospitals">
          View All Hospitals
        </Button>
      </Box>
    </Box>
  );
}

export default Dashboard;
