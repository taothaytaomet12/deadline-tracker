const fs = require('fs/promises');
const path = require('path');
const { getDB } = require('../config/db');
const { hashPassword } = require('../helpers/auth_helpers');

const COLLECTION_NAME = 'users';
const JSON_DB_PATH = path.join(__dirname, 'users.json');

function getCollection() {
  const db = getDB();
  return db ? db.collection(COLLECTION_NAME) : null;
}

async function readFromJsonFile() {
  try {
    const raw = await fs.readFile(JSON_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(JSON_DB_PATH, '[]');
      return [];
    }
    throw error;
  }
}

async function writeToJsonFile(data) {
  await fs.writeFile(JSON_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

async function findUserByEmail(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const collection = getCollection();

  if (!collection) {
    const users = await readFromJsonFile();
    return users.find(item => item.email === normalizedEmail) || null;
  }

  return collection.findOne({ email: normalizedEmail });
}

async function createUser(userData) {
  const collection = getCollection();
  const now = new Date().toISOString();
  const normalizedEmail = userData.email.trim().toLowerCase();
  const password_hash = await hashPassword(userData.password);

  if (!collection) {
    const users = await readFromJsonFile();
    const latestId = users.length ? Math.max(...users.map(item => Number(item.id) || 0)) : 0;
    const newUser = {
      id: latestId + 1,
      full_name: userData.full_name.trim(),
      email: normalizedEmail,
      password_hash,
      created_at: now,
      updated_at: now
    };

    users.push(newUser);
    await writeToJsonFile(users);
    return newUser;
  }

  const latestUser = await collection
    .find({}, { projection: { id: 1 } })
    .sort({ id: -1 })
    .limit(1)
    .next();

  const newUser = {
    id: latestUser ? Number(latestUser.id || 0) + 1 : 1,
    full_name: userData.full_name.trim(),
    email: normalizedEmail,
    password_hash,
    created_at: now,
    updated_at: now
  };

  await collection.insertOne(newUser);
  return newUser;
}

module.exports = {
  findUserByEmail,
  createUser
};
