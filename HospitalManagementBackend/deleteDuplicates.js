const mongoose = require('mongoose');
const Hospital = require('./models/hospital'); // Adjust path

mongoose.connect('mongodb://localhost:27017/hospitalDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('MongoDB connected');

  // Aggregate duplicate documents grouped by fields you define as duplicate
  const duplicates = await Hospital.aggregate([
    {
      $group: {
        _id: { name: "$name", location: "$location", capacity: "$capacity" },
        ids: { $addToSet: "$_id" },
        count: { $sum: 1 }
      }
    },
    { $match: { count: { $gt: 1 } } }
  ]);

  // Prepare array of duplicate ids except the first document in each group
  let idsToDelete = [];
  duplicates.forEach(doc => {
    doc.ids.shift();  // Remove first id (keep this document)
    idsToDelete = idsToDelete.concat(doc.ids);
  });

  // Delete duplicate documents by ids
  const result = await Hospital.deleteMany({ _id: { $in: idsToDelete } });
  console.log(`Deleted ${result.deletedCount} duplicate documents.`);

  mongoose.disconnect();
})
.catch(err => {
  console.error(err);
  mongoose.disconnect();
});
