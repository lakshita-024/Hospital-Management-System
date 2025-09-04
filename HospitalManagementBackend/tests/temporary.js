const mongoose = require('mongoose');
const Booking = require('./models/booking'); // Adjust path if needed

async function testValidation() {
  await mongoose.connect('mongodb://127.0.0.1:27017/testdb'); // Use your test DB

  const invalidBooking = new Booking({ patientName: 'No Hospital or Bed' });

  const validationError = invalidBooking.validateSync();
  if (validationError) {
    console.log('Validation errors:');
    for (const key in validationError.errors) {
      console.log(`${key}: ${validationError.errors[key].message}`);
    }
  } else {
    console.log('No validation errors found - schema may not have required fields!');
  }

  await mongoose.disconnect();
}

testValidation().catch(console.error);
