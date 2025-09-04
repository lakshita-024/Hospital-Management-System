const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

module.exports.connect = async () => {
  console.log('Connecting to in-memory MongoDB...');
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  await mongoose.connect(uri); // Removed deprecated options
  console.log('Connected to in-memory MongoDB');
};

module.exports.closeDatabase = async () => {
  console.log('Closing in-memory MongoDB connection...');
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
  console.log('Closed in-memory MongoDB connection');
};

module.exports.clearDatabase = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
};
