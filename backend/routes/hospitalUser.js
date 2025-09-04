const express = require('express');
const router = express.Router();

// Define hospital user routes here

router.post('/login', (req, res) => {
  // placeholder login logic 
  res.json({ message: 'Hospital user login endpoint' });
});

module.exports = router;
