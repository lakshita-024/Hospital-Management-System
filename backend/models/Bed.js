// models/Bed.js
const mongoose = require('mongoose');

const BedSchema = new mongoose.Schema({
  bedType: { type: String, required: true },
  status: { type: String, default: 'available' },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' }
});

module.exports = mongoose.model('Bed', BedSchema);
