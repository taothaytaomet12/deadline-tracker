const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'deadline_db';

const client = new MongoClient(MONGO_URI, { serverSelectionTimeoutMS: 2000 });
let db;
let connectionPromise;
let isUsingFallback = false;

async function connectDB() {
  if (db) return db;
  if (connectionPromise) return connectionPromise;

  connectionPromise = client
    .connect()
    .then(() => {
      db = client.db(DB_NAME);
      isUsingFallback = false;
      console.log(`MongoDB connected: ${DB_NAME}`);
      return db;
    })
    .catch((error) => {
      connectionPromise = null;
      db = null;
      isUsingFallback = true;
      console.warn(`MongoDB unavailable, switching to local JSON fallback: ${error.message}`);
      return null;
    });

  return connectionPromise;
}

function getDB() {
  return db;
}

function isFallbackMode() {
  return isUsingFallback;
}

async function closeDB() {
  if (!connectionPromise || !db) return;
  await client.close();
  db = null;
  connectionPromise = null;
}

module.exports = { connectDB, getDB, closeDB, isFallbackMode };
