const mongoose = require('mongoose');
const Hospital = require('./models/hospital'); // adjust path

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/hospitalDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB connected');

  // Delete documents missing required fields
  return Hospital.deleteMany({
    $or: [
      { name: { $exists: false } },
      { location: { $exists: false } },
      { capacity: { $exists: false } } , 
      { website :  { $exists : false}} 
    ]
  });
})
.then(result => {
  console.log(`Deleted ${result.deletedCount} documents`);
})
.catch(err => console.error(err))
.finally(() => mongoose.disconnect());
