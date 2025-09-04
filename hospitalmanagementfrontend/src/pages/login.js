import React, { useState } from 'react';
import { loginUser } from '../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await loginUser({ email, password });
      setMessage('Login successful!');
      // Store token if returned, redirect, etc.
      // localStorage.setItem('token', response.data.token);
    } catch (err) {
      setMessage(err?.response?.data?.message || 'Login failed!');
    }
  };

  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input 
          type="email" 
          placeholder="Email" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          required 
        />
        <input 
          type="password" 
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required 
        />
        <button type="submit">Login</button>
      </form>
      {message && <p style={{color:'red'}}>{message}</p>}
    </div>
  );
}

export default Login;
