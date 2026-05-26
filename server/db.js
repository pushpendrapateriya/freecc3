import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'database.json');

// Initialize database file if it does not exist
function initDb() {
  if (!fs.existsSync(dbPath)) {
    const initialData = {
      users: [],
      pins: []
    };
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

// Read database
function readDb() {
  initDb();
  try {
    const data = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database, resetting:', error);
    const initialData = { users: [], pins: [] };
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
}

// Write database
function writeDb(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing to database:', error);
    return false;
  }
}

export const db = {
  // --- USERS ---
  getUsers() {
    return readDb().users;
  },

  getUserById(id) {
    return this.getUsers().find(u => u.id === id);
  },

  getUserByGithubId(githubId) {
    return this.getUsers().find(u => u.githubId === githubId);
  },

  getUserByUsername(username) {
    return this.getUsers().find(u => u.username.toLowerCase() === username.toLowerCase());
  },

  createUser(user) {
    const data = readDb();
    const newUser = {
      id: crypto.randomUUID(),
      githubId: user.githubId || null,
      username: user.username,
      displayName: user.displayName || user.username,
      avatarUrl: user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'
    };
    data.users.push(newUser);
    writeDb(data);
    return newUser;
  },

  findOrCreateUser(user) {
    let existing;
    if (user.githubId) {
      existing = this.getUserByGithubId(user.githubId);
    } else {
      existing = this.getUserByUsername(user.username);
    }

    if (existing) {
      return existing;
    }
    return this.createUser(user);
  },

  // --- PINS ---
  getPins() {
    return readDb().pins;
  },

  getPinById(id) {
    return this.getPins().find(p => p.id === id);
  },

  createPin(pinData) {
    const data = readDb();
    const newPin = {
      id: crypto.randomUUID(),
      title: pinData.title || 'Untitled Pin',
      imageUrl: pinData.imageUrl,
      ownerId: pinData.ownerId,
      ownerUsername: pinData.ownerUsername,
      ownerAvatar: pinData.ownerAvatar || '',
      createdAt: new Date().toISOString()
    };
    data.pins.push(newPin);
    writeDb(data);
    return newPin;
  },

  deletePin(id) {
    const data = readDb();
    const initialLength = data.pins.length;
    data.pins = data.pins.filter(p => p.id !== id);
    if (data.pins.length === initialLength) return false;
    writeDb(data);
    return true;
  }
};
