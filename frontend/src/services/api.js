import axios from 'axios';

// Change the baseURL to your backend URL (e.g., http://localhost:5000)
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  // You can set more defaults, like headers, here
});

// Export helpful methods
export const loginUser = (data) => API.post('/auth/login', data);
export const getHospitals = () => API.get('/hospitals');
// Add more endpoints as needed
