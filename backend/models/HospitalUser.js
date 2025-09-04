const mongoose = require('mongoose');

const hospitalUserSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Store hashed passwords
  role: { type: String, default: 'hospital_admin' },
}, { timestamps: true });

module.exports = mongoose.model('HospitalUser', hospitalUserSchema);
