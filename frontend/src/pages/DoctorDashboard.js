import React, { useEffect, useState } from 'react';
import { Box, Typography, List, ListItem, ListItemText, Paper } from '@mui/material';

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    // Fetch doctor's appointments from backend API here
    // Placeholder example data
    setAppointments([
      { id: 1, patientName: 'John Doe', time: '10:00 AM', reason: 'Checkup' },
      { id: 2, patientName: 'Jane Smith', time: '11:30 AM', reason: 'Consultation' },
      { id: 3, patientName: 'Mark Johnson', time: '02:00 PM', reason: 'Follow-up' },
    ]);
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Doctor Dashboard
      </Typography>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Today's Appointments
          {appointments.length === 0 && ' (No appointments today)'}
        </Typography>
        <List>
          {appointments.map((appointment) => (
            <ListItem key={appointment.id}>
              <ListItemText
                primary={`${appointment.time} - ${appointment.patientName}`}
                secondary={appointment.reason}
              />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
}
