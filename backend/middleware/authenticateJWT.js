// File: middleware/authenticateJWT.js
const jwt = require('jsonwebtoken');

function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: 'Authorization header missing' });
  }

  // Extract token from "Bearer <token>"
  const token = (() => {
    try {
      return authHeader.split(' ')[1];
    } catch {
      return null;
    }
  })();
  if (!token) {
    return res.status(401).json({ message: 'Token missing or malformed' });
  }


  // Verify token using secret key
  jwt.verify(token, process.env.JWT_SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }

    // Attach decoded user info to request for use in route handlers
    req.user = user;
    next();
  });
}




module.exports = authenticateJWT;
