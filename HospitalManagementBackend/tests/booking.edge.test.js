require('dotenv').config();
const request = require('supertest');
const app = require('../app'); // Adjust path if needed
const db = require('./setup'); // Adjust path if needed

jest.setTimeout(30000);

let userToken;
let adminToken;

beforeAll(async () => {
  await db.connect();

  // Signup and login regular user
  await request(app)
    .post('/api/auth/signup')
    .send({
      username: 'testuser',
      email: 'testuser@example.com',
      password: 'password123'
    });

  const userLoginRes = await request(app)
    .post('/api/auth/login')
    .send({
      username: 'testuser',
      password: 'password123'
    });

  userToken = userLoginRes.body.token;

  // Signup and login admin user
  await request(app)
    .post('/api/auth/signup')
    .send({
      username: 'adminuser',
      email: 'adminuser@example.com',
      password: 'adminpass',
      role: 'admin'
    });

  const adminLoginRes = await request(app)
    .post('/api/auth/login')
    .send({
      username: 'adminuser',
      password: 'adminpass'
    });

  adminToken = adminLoginRes.body.token;
});

afterEach(async () => {
  await db.clearDatabase();
});

afterAll(async () => {
  await db.closeDatabase();
});

describe('Booking API Edge Cases', () => {
  let hospitalId;
  let bedId;

  beforeEach(async () => {
    // Create hospital with admin token
    const hospitalRes = await request(app)
      .post('/api/hospitals')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Edge Hospital', location: 'Edge City', capacity: 50 });

    hospitalId = hospitalRes.body._id;

    // Create bed with admin token
    const bedRes = await request(app)
      .post('/api/beds')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ bedType: 'EdgeType', hospital: hospitalId });

    bedId = bedRes.body._id;
  });

  it('should reject booking creation with missing required fields', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ patientName: 'Missing hospital and bed' }); // missing hospital and bed

    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it('should reject booking with invalid ObjectId formats', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        patientName: 'Invalid ObjectId',
        contact: '1234567890',
        hospital: 'invalid-id',
        bed: '123',
        status: 'pending'
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  it('should forbid access to protected route without token', async () => {
    const res = await request(app).get('/api/bookings');
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/authorization/i);
  });

  it('should reject unauthorized user trying admin-only actions', async () => {
    // Create booking with user token
    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        patientName: 'User delete attempt',
        contact: '555-1111',
        hospital: hospitalId,
        bed: bedId,
        status: 'pending'
      });

    const bookingId = createRes.body._id;

    // Attempt to delete booking with user token (no admin rights)
    const res = await request(app)
      .delete(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toMatch(/forbidden/i);
  });

  it('should handle large payload gracefully', async () => {
    const largeName = 'A'.repeat(1000);
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        patientName: largeName,
        contact: '9999999999',
        hospital: hospitalId,
        bed: bedId,
        status: 'pending'
      });

    expect([201, 400]).toContain(res.statusCode);
  });
});
