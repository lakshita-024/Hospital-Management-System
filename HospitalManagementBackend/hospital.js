// models/Hospital.js
const mongoose = require('mongoose');

const HospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },   // Add location as required string
  capacity: { type: Number, required: true }, 
  address: String,
  contact: String,
  website: String,
  specializations: [{ type: String }], // or reference to Specialization
  beds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Bed' }]
});

module.exports = mongoose.model('Hospital', HospitalSchema);
