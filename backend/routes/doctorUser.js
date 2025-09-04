const express = require('express');
const router = express.Router();

// Define doctor user routes here

router.post('/login', (req, res) => {
  // placeholder login logic 
  res.json({ message: 'Doctor user login endpoint' });
});

module.exports = router;
