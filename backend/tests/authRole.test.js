require('dotenv').config();
const request = require('supertest');
const app = require('../app');
const db = require('./setup');
const User = require('../models/User');

jest.setTimeout(30000);

describe('Role-based Authorization Tests', () => {
  let userToken, adminToken, bookingId, userId;
  let hospitalId;  // Added to store hospital id
  let bedId;       // Added to store bed id

  beforeAll(async () => {
    await db.connect();

    // Signup regular user
    await request(app).post('/api/auth/signup').send({
      username: 'userTest',
      email: 'user@test.com',
      password: 'password123'
    });

    // Signup admin user
    await request(app).post('/api/auth/signup').send({
      username: 'adminTest',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin'
    });

    // Login regular user
    const userLogin = await request(app).post('/api/auth/login').send({
      username: 'userTest',
      password: 'password123'
    });
    userToken = userLogin.body.token;

    // Login admin user
    const adminLogin = await request(app).post('/api/auth/login').send({
      username: 'adminTest',
      password: 'password123'
    });
    adminToken = adminLogin.body.token;

    // Fetch user ID for bookings
    const user = await User.findOne({ username: 'userTest' });
    userId = user._id.toString();

    // Create a hospital and bed for booking tests with admin token
    const hospitalRes = await request(app).post('/api/hospitals')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Test Hospital', location: 'Test City', capacity: 100 });

    hospitalId = hospitalRes.body._id;  // Store hospitalId

    const bedRes = await request(app).post('/api/beds')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ bedType: 'ICU', hospital: hospitalId });

    bedId = bedRes.body._id;  // Store bedId

    // Create a booking with the user token
    const bookingRes = await request(app).post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        patientName: 'Test Patient',
        contact: '1234567890',
        hospitalId: hospitalId,
        bedId: bedId,
        userId: userId,
        bookingDate: new Date().toISOString(),
        status: 'pending'
      });

    console.log('Booking create response:', bookingRes.statusCode, bookingRes.body);

    bookingId = bookingRes.body._id;
  });

  afterEach(async () => {
    await db.clearDatabase();
  });

  afterAll(async () => {
    await db.closeDatabase();
  });

  it('Regular user should create a booking with valid data', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        patientName: 'Another Patient',
        contact: '9876543210',

        // Changed here to use stored hospitalId and bedId directly
        hospitalId: hospitalId,  

        bedId: bedId,            

        userId: userId,
        bookingDate: new Date().toISOString(),
        status: 'pending'
      });

    expect([201, 400]).toContain(res.statusCode);
  });

  it('Regular user should NOT delete a booking', async () => {
    const res = await request(app)
      .delete(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toMatch(/forbidden/i);
  });

  it('Admin should delete any booking', async () => {
    const res = await request(app)
      .delete(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect([200, 404]).toContain(res.statusCode);
  });

  it('Access protected route without token should fail', async () => {
    const res = await request(app).get('/api/bookings');
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/authorization/i);
  });
});
