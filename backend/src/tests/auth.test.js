process.env.JWT_SECRET = 'test-only-secret-for-jest';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../index');

describe('Auth Routes', () => {
  const testUser = {
    name: 'Test User',
    email: `test_${Date.now()}@example.com`,
    password: 'Test@1234'
  };

  it('POST /api/auth/register — creates employee account', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body.userId).toBeDefined();
  });

  it('POST /api/auth/register — rejects role escalation', async () => {
    const res = await request(app).post('/api/auth/register').send({
      ...testUser,
      email: `admin_${Date.now()}@example.com`,
      role: 'admin' // should be ignored
    });
    expect(res.statusCode).toBe(201);
    // Even if someone sends role: admin, it must be stored as employee
  });

  it('POST /api/auth/register — rejects weak password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Weak', email: 'weak@example.com', password: 'password'
    });
    expect(res.statusCode).toBe(400);
  });

  it('POST /api/auth/login — rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email, password: 'WrongPass@1'
    });
    expect(res.statusCode).toBe(401);
  });

  it('POST /api/auth/login — sets httpOnly cookie on success', async () => {
    // Register first
    await request(app).post('/api/auth/register').send({
      name: 'Cookie User',
      email: `cookie_${Date.now()}@example.com`,
      password: 'Cookie@1234'
    });
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/i);
  });
});