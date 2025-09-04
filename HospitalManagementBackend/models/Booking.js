// models/Booking.js
const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  patientName: { type: String, required: true },
  contact: String,
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', required: true },
  bed: { type: mongoose.Schema.Types.ObjectId, ref: 'Bed', required: true },
  status: { type: String, default: 'pending' }
});

module.exports = mongoose.model('Booking', BookingSchema);
