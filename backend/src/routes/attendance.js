const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const db = require('../db/database');

const router = express.Router();

// Get today's date string in YYYY-MM-DD
function today() {
  return new Date().toISOString().split('T')[0];
}

// POST /api/attendance/checkin
router.post('/checkin', authenticate, (req, res) => {
  const userId = req.user.id;
  const date = today();

  const existing = db.prepare(
    'SELECT * FROM attendance WHERE user_id = ? AND date = ?'
  ).get(userId, date);

  if (existing) {
    return res.status(409).json({ error: 'Already checked in today' });
  }

  const checkIn = new Date().toISOString();
  db.prepare(
    'INSERT INTO attendance (user_id, date, check_in) VALUES (?, ?, ?)'
  ).run(userId, date, checkIn);

  res.status(201).json({ message: 'Check-in recorded', checkIn });
});

// POST /api/attendance/checkout
router.post('/checkout', authenticate, (req, res) => {
  const userId = req.user.id;
  const date = today();

  const record = db.prepare(
    'SELECT * FROM attendance WHERE user_id = ? AND date = ?'
  ).get(userId, date);

  if (!record) {
    return res.status(400).json({ error: 'You have not checked in today' });
  }

  if (record.check_out) {
    return res.status(409).json({ error: 'Already checked out today' });
  }

  const checkOut = new Date().toISOString();
  db.prepare(
    'UPDATE attendance SET check_out = ? WHERE user_id = ? AND date = ?'
  ).run(checkOut, userId, date);

  res.json({ message: 'Check-out recorded', checkOut });
});

// GET /api/attendance/my — employee views own records
router.get('/my', authenticate, (req, res) => {
  const records = db.prepare(`
    SELECT date, check_in, check_out FROM attendance
    WHERE user_id = ?
    ORDER BY date DESC
    LIMIT 30
  `).all(req.user.id);

  res.json(records);
});

// GET /api/attendance/today — employee: today's status
router.get('/today', authenticate, (req, res) => {
  const record = db.prepare(
    'SELECT * FROM attendance WHERE user_id = ? AND date = ?'
  ).get(req.user.id, today());

  res.json(record || { checked_in: false });
});

// GET /api/attendance/all — admin only
router.get('/all', authenticate, requireAdmin, (req, res) => {
  const { date, userId } = req.query;

  let query = `
    SELECT a.id, a.date, a.check_in, a.check_out,
           u.name, u.email
    FROM attendance a
    JOIN users u ON a.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (date) { query += ' AND a.date = ?'; params.push(date); }
  if (userId) { query += ' AND a.user_id = ?'; params.push(userId); }

  query += ' ORDER BY a.date DESC, u.name ASC';

  const records = db.prepare(query).all(...params);
  res.json(records);
});

// GET /api/attendance/users — admin: list all users
router.get('/users', authenticate, requireAdmin, (req, res) => {
  const users = db.prepare(
    'SELECT id, name, email, role, created_at FROM users ORDER BY name'
  ).all();
  res.json(users);
});

module.exports = router;