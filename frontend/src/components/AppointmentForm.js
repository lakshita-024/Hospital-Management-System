import React, { useState, useEffect } from 'react';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';

const AppointmentForm = ({ token }) => {
  const [formData, setFormData] = useState({
    patientName: '',
    hospitalId: '',
    doctorName: '',
    appointmentDate: '',
    contact: '',
  });

  const [hospitals, setHospitals] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/hospitals', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setHospitals(data))
      .catch(err => console.error('Failed to fetch hospitals:', err));
  }, [token]);

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...formData, status: 'pending' }),
      });
      const data = await response.json();
      if (response.ok) {
        setMessage('Appointment booked successfully!');
        setFormData({
          patientName: '',
          hospitalId: '',
          doctorName: '',
          appointmentDate: '',
          contact: '',
        });
      } else {
        setMessage(`Error: ${data.message || JSON.stringify(data)}`);
      }
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    }
  };

  return (
    <div>
      {/* Navigation button to the appointment list page */}
      <Button
        component={Link}
        to="/appointments"
        variant="outlined"
        color="primary"
        sx={{ mb: 2 }}
      >
        View Appointments
      </Button>

      <form onSubmit={handleSubmit}>
        <input
          name="patientName"
          placeholder="Patient Name"
          value={formData.patientName}
          onChange={handleChange}
          required
        />

        <label htmlFor="hospitalId">Select Hospital:</label>
        <select
          id="hospitalId"
          name="hospitalId"
          value={formData.hospitalId}
          onChange={handleChange}
          required
        >
          <option value="">Select Hospital</option>
          {hospitals.map(hospital => (
            <option key={hospital._id} value={hospital._id}>
              {hospital.name}
            </option>
          ))}
        </select>

        <input
          name="doctorName"
          placeholder="Doctor Name"
          value={formData.doctorName}
          onChange={handleChange}
          required
        />
        <input
          name="appointmentDate"
          type="datetime-local"
          value={formData.appointmentDate}
          onChange={handleChange}
          required
        />
        <input
          name="contact"
          type="email"
          placeholder="Email"
          value={formData.contact}
          onChange={handleChange}
          required
        />

        <button type="submit">Book Appointment</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
};

export default AppointmentForm;
