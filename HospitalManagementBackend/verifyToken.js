const jwt = require('jsonwebtoken');

// Replace below with your actual JWT token (the one you got)
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4YTVkNzc5OWFlZTljMDQwMzc3ZWJiZCIsInVzZXJuYW1lIjoiYWJjIiwiaWF0IjoxNzU1NzAwMTc5LCJleHAiOjE3NTU3MDM3Nzl9.1UZNCv1RFelYbVscKs6RA3pizIh6ODmdV0OxaD_2DUM";

// Your JWT secret key - must be the same as used to sign the token
const secret = process.env.JWT_SECRET_KEY || '@L@k&hit@24';

try {
  const decoded = jwt.verify(token, secret);
  console.log('Decoded JWT payload:', decoded);
} catch (error) {
  console.error('Token verification failed:', error.message);
}
