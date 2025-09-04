import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Box, Typography } from '@mui/material';

function LoginHospitalUser() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch('http://localhost:5000/api/hospital-users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('token', data.token);
        navigate('/hospital-dashboard');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 360, mx: 'auto', mt: 8 }}>
      <Typography variant="h5" mb={3}>Hospital Admin Login</Typography>
      <TextField label="Email" fullWidth margin="normal" required value={email} onChange={e => setEmail(e.target.value)} />
      <TextField label="Password" fullWidth margin="normal" required type="password" value={password} onChange={e => setPassword(e.target.value)} />
      {error && <Typography color="error" mt={1}>{error}</Typography>}
      <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }}>Login</Button>
    </Box>
  );
}

export default LoginHospitalUser;
