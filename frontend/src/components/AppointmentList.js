import React, { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';

function AppointmentList({ token, filterBy, userId, filterUpcoming }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/appointments', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        let filteredData = data;

        // Filter by userId and filterBy (e.g., patientId, doctorId)
        if (filterBy && userId) {
          filteredData = filteredData.filter(app => app[filterBy] === userId);
        }

        // Filter for upcoming or past appointments if filterUpcoming is specified
        if (typeof filterUpcoming === 'boolean') {
          const now = new Date();
          filteredData = filteredData.filter(app => {
            const appDate = new Date(app.appointmentDate);
            return filterUpcoming ? appDate >= now : appDate < now;
          });
        }

        setAppointments(filteredData);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch appointments:', err);
        setLoading(false);
      });
  }, [token, filterBy, userId, filterUpcoming]);

  const updateStatus = async (appointmentId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setAppointments(prev =>
          prev.map(app => (app._id === appointmentId ? { ...app, status: newStatus } : app))
        );
      } else {
        const data = await response.json();
        alert(`Failed to update status: ${data.message}`);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  if (loading) return <p>Loading appointments...</p>;

  return (
    <div>
      <h2>Appointments</h2>

      <Button
        component={Link}
        to="/appointments/book"
        variant="contained"
        color="primary"
        sx={{ mb: 2 }}
      >
        Book New Appointment
      </Button>

      {appointments.length === 0 ? (
        <p>No appointments found</p>
      ) : (
        <ul>
          {appointments.map(app => (
            <li key={app._id}>
              <strong>Patient:</strong> {app.patientName} <br />
              <strong>Doctor:</strong> {app.doctorName} <br />
              <strong>Date:</strong> {new Date(app.appointmentDate).toLocaleString()} <br />
              <strong>Status:</strong> {app.status} <br />
              <button onClick={() => updateStatus(app._id, 'confirmed')}>Confirm</button>{' '}
              <button onClick={() => updateStatus(app._id, 'cancelled')}>Cancel</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AppointmentList;
