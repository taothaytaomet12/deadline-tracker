const fs = require('fs/promises');
const path = require('path');
const { getDB } = require('../config/db');

const COLLECTION_NAME = 'deadlines';
const JSON_DB_PATH = path.join(__dirname, 'database.json');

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

async function readDeadlinesFromDB() {
  const collection = getCollection();
  if (!collection) {
    return readFromJsonFile();
  }

  return collection.find({}).sort({ due_date: 1, id: 1 }).toArray();
}

async function createDeadline(deadlineData) {
  const collection = getCollection();
  const now = new Date().toISOString();

  if (!collection) {
    const deadlines = await readFromJsonFile();
    const latestId = deadlines.length ? Math.max(...deadlines.map(item => Number(item.id) || 0)) : 0;
    const newDeadline = {
      id: latestId + 1,
      ...deadlineData,
      created_at: now,
      updated_at: now
    };

    deadlines.push(newDeadline);
    await writeToJsonFile(deadlines);
    return newDeadline;
  }

  const latestDeadline = await collection
    .find({}, { projection: { id: 1 } })
    .sort({ id: -1 })
    .limit(1)
    .next();

  const newDeadline = {
    id: latestDeadline ? Number(latestDeadline.id || 0) + 1 : 1,
    ...deadlineData,
    created_at: now,
    updated_at: now
  };

  await collection.insertOne(newDeadline);
  return newDeadline;
}

async function updateDeadlineById(id, payload) {
  const numericId = Number(id);
  const collection = getCollection();

  if (!collection) {
    const deadlines = await readFromJsonFile();
    const index = deadlines.findIndex(item => Number(item.id) === numericId);
    if (index === -1) return null;

    const updated = {
      ...deadlines[index],
      ...payload,
      updated_at: new Date().toISOString()
    };

    deadlines[index] = updated;
    await writeToJsonFile(deadlines);
    return updated;
  }

  const existing = await collection.findOne({ id: numericId });
  if (!existing) return null;

  const updated = {
    ...existing,
    ...payload,
    updated_at: new Date().toISOString()
  };

  await collection.updateOne({ id: numericId }, { $set: updated });
  return updated;
}

async function deleteDeadlineById(id) {
  const numericId = Number(id);
  const collection = getCollection();

  if (!collection) {
    const deadlines = await readFromJsonFile();
    const index = deadlines.findIndex(item => Number(item.id) === numericId);
    if (index === -1) return null;

    const [deleted] = deadlines.splice(index, 1);
    await writeToJsonFile(deadlines);
    return deleted;
  }

  const existing = await collection.findOne({ id: numericId });
  if (!existing) return null;

  await collection.deleteOne({ id: numericId });
  return existing;
}

module.exports = {
  readDeadlinesFromDB,
  createDeadline,
  updateDeadlineById,
  deleteDeadlineById
};
