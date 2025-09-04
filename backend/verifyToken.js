const jwt = require('jsonwebtoken');

// Replace below with your actual JWT token (the one you got)
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4YTcxODk2MDI2NWUwMWU5MmI5NTUyYSIsInVzZXJuYW1lIjoic2hpbmNoYW4iLCJyb2xlIjoidXNlciIsImlhdCI6MTc1NjgwMjQwMywiZXhwIjoxNzU2ODA2MDAzfQ.2e14ODhhpMXhcz3aKJ3z4lMJPhI-TNt7iAEQqErQckk";

// Your JWT secret key - must be the same as used to sign the token
const secret = process.env.JWT_SECRET_KEY || '@L@k&hit@24';

try {
  const decoded = jwt.verify(token, secret);
  console.log('Decoded JWT payload:', decoded);
} catch (error) {
  console.error('Token verification failed:', error.message);
}
