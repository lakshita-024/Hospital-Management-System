const mongoose = require('mongoose');
const Hospital = require('./models/Hospital'); // Adjust path if needed

const MONGO_URI = 'mongodb://localhost:27017/yourdbname'; // Update with your DB name

const updates = [
  { name: "Apollo Hospital", latitude: 13.0633, longitude: 80.2315 },
  { name: "Fortis Hospital", latitude: 28.5244, longitude: 77.2513 },
  { name: "Manipal Hospital", latitude: 12.9623, longitude: 77.6384 },
  { name: "Lilavati Hospital", latitude: 19.0605, longitude: 72.8265 },
  { name: "Max Super Specialty Hospital", latitude: 28.5281, longitude: 77.2197 }
];

async function main() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  for (const upd of updates) {
    const hospital = await Hospital.findOneAndUpdate(
      { name: upd.name },
      { $set: { latitude: upd.latitude, longitude: upd.longitude } },
      { new: true }
    );
    if (hospital) {
      console.log(`Updated ${hospital.name}: ${hospital.latitude}, ${hospital.longitude}`);
    } else {
      console.log(`NOT FOUND: ${upd.name}`);
    }
  }
  mongoose.connection.close();
}

main().catch(console.error);
