// models/Hospital.js
const mongoose = require('mongoose');

const HospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },    // Add this
  capacity: { type: Number, required: true },
  address: String,
  contact: String,
  website: String,
  specializations: [{ type: String }],
  beds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Bed' }]
});

module.exports = mongoose.model('Hospital', HospitalSchema);
