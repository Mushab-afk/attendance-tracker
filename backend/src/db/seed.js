// Creates the first admin account - run once
// Usage: node src/db/seed.js
require('dotenv').config({ path: '.env' });
const bcrypt = require('bcryptjs');
const db = require('./database');

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@company.com';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
const ADMIN_NAME = process.env.SEED_ADMIN_NAME || 'System Admin';

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(ADMIN_EMAIL);

if (existing) {
  console.log('Admin already exists. Skipping seed.');
  process.exit(0);
}

const hashed = bcrypt.hashSync(ADMIN_PASSWORD, 12);

db.prepare(`
  INSERT INTO users (name, email, password, role)
  VALUES (?, ?, ?, 'admin')
`).run(ADMIN_NAME, ADMIN_EMAIL, hashed);

console.log(`✅ Admin created: ${ADMIN_EMAIL}`);
console.log('⚠️  Change the password immediately after first login.');
process.exit(0);