require('dotenv').config();
console.log('Loaded JWT_SECRET_KEY:', process.env.JWT_SECRET_KEY);

const mongoose = require('mongoose');
const app = require('./app');



const PORT = process.env.PORT || 3000;
const mongoURI = 'mongodb://127.0.0.1:27017/hospitalDB'; // Use your DB name

mongoose.connect(mongoURI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1);
  });
