const mongoose = require('mongoose');
const tripsSeed = require('../../data/trips.json');
const Trip = require('./trips');
const User = require('./users');
const { normalizeSeedTrips } = require('../utils/trip-code');

const dbURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/travlr';
const serverSelectionTimeoutMS = Number(process.env.MONGODB_TIMEOUT_MS || 5000);
let connectionPromise;

mongoose.set('bufferCommands', false);
mongoose.set('sanitizeFilter', true);
mongoose.set('strictQuery', true);

mongoose.connection.on('connected', () => {
  console.log(`Mongoose connected to ${dbURI}`);
});

mongoose.connection.on('error', (err) => {
  console.log('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  connectionPromise = undefined;
  console.log('Mongoose disconnected');
});

const shouldSeedTrips = () => (process.env.TRAVLR_SEED_DATA || 'false').toLowerCase() === 'true';
const shouldEnsureIndexes = () => (process.env.MONGODB_ENSURE_INDEXES || 'true').toLowerCase() === 'true';

const ensureIndexes = async () => {
  if (!shouldEnsureIndexes()) {
    return;
  }

  await Promise.all([Trip.init(), User.init()]);
};

const seedTrips = async () => {
  if (!shouldSeedTrips()) {
    return;
  }

  const existingCount = await Trip.countDocuments().exec();
  if (existingCount > 0) {
    return;
  }

  const normalizedTripsSeed = normalizeSeedTrips(tripsSeed);

  await Trip.insertMany(normalizedTripsSeed);
  console.log(`Seeded ${normalizedTripsSeed.length} trips into MongoDB`);
};

const connectToDatabase = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(dbURI, { serverSelectionTimeoutMS })
      .then(async () => {
        await ensureIndexes();
        await seedTrips();
        return mongoose.connection;
      })
      .catch((err) => {
        connectionPromise = undefined;
        throw err;
      });
  }

  return connectionPromise;
};

const isDatabaseConnected = () => mongoose.connection.readyState === 1;

module.exports = {
  connectToDatabase,
  dbURI,
  isDatabaseConnected,
};
