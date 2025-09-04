const mongoose = require('mongoose');

const doctorUserSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Hashed
  role: { type: String, default: 'doctor' },
}, { timestamps: true });

module.exports = mongoose.model('DoctorUser', doctorUserSchema);
