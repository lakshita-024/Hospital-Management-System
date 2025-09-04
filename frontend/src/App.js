import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';

import Login from './pages/login';
import HospitalList from './pages/HospitalList';
import HospitalDetail from './pages/HospitalDetail';
import AddHospital from './pages/AddHospital';
import Dashboard from './pages/Dashboard';
import AppointmentForm from './components/AppointmentForm';
import AppointmentList from './components/AppointmentList';

import LoginHospitalUser from './components/LoginHospitalUser';
import LoginDoctorUser from './components/LoginDoctorUser';
import ProtectedRoute from './components/ProtectedRoute';
import HospitalDashboard from './pages/HospitalDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import Unauthorized from './pages/Unauthorized';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', // blue
    },
    secondary: {
      main: '#dc004e', // pink/red
    },
    background: {
      default: '#E6E6FA', // light lavender hex color
      paper: '#fff',
    },
  },
});

function App() {
  // Remove hardcoded token here — you'll manage tokens via login and localStorage later

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              ShivAarogya
            </Typography>
            <Button color="inherit" component={Link} to="/">
              Home
            </Button>
            <Button color="inherit" component={Link} to="/login">
              Patient Login
            </Button>
            <Button color="inherit" component={Link} to="/hospital-login">
              Hospital Login
            </Button>
            <Button color="inherit" component={Link} to="/doctor-login">
              Doctor Login
            </Button>
            <Button color="inherit" component={Link} to="/hospitals">
              Hospitals
            </Button>
            <Button color="inherit" component={Link} to="/add-hospital">
              Add Hospital
            </Button>
            <Button color="inherit" component={Link} to="/appointments">
              Appointments
            </Button>
          </Toolbar>
        </AppBar>
        <Box sx={{ padding: 2 }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/hospital-login" element={<LoginHospitalUser />} />
            <Route path="/doctor-login" element={<LoginDoctorUser />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Public Hospital Routes */}
            <Route path="/hospitals" element={<HospitalList />} />
            <Route path="/hospitals/:id" element={<HospitalDetail />} />
            <Route path="/add-hospital" element={<AddHospital />} />

            {/* Appointment Routes */}
            <Route path="/appointments/book" element={<AppointmentForm />} />
            <Route path="/appointments" element={<AppointmentList />} />

            {/* Protected Dashboards */}
            <Route
              path="/hospital-dashboard"
              element={
                <ProtectedRoute allowedRoles={['hospital_admin']}>
                  <HospitalDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor-dashboard"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
