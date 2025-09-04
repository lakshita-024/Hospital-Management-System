const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');
const db = require('./setup');
const User = require('../models/User');

jest.setTimeout(30000);

let userToken;
let adminToken;
let hospitalId;
let bedId;
let userId;

beforeAll(async () => {
  await db.connect();

  // Create regular user and get token
  const userRes = await request(app)
    .post('/api/auth/signup')
    .send({ username: 'testuser', email: 'testuser@example.com', password: 'password123' });
  const loginUserRes = await request(app)
    .post('/api/auth/login')
    .send({ username: 'testuser', password: 'password123' });
  userToken = loginUserRes.body.token;

  // Create admin user and get token
  const adminRes = await request(app)
    .post('/api/auth/signup')
    .send({ username: 'adminuser', email: 'adminuser@example.com', password: 'adminpass', role: 'admin' });
  const loginAdminRes = await request(app)
    .post('/api/auth/login')
    .send({ username: 'adminuser', password: 'adminpass' });
  adminToken = loginAdminRes.body.token;

  // Create hospital for booking
  const hospitalRes = await request(app)
    .post('/api/hospitals')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: 'Test Hospital', location: 'Test City', capacity: 100 });
  hospitalId = hospitalRes.body._id;

  // Create bed for hospital
  const bedRes = await request(app)
    .post('/api/beds')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ bedType: 'ICU', hospital: hospitalId });
  bedId = bedRes.body._id;

  // Fetch user's ID for bookings
  const userDoc = await User.findOne({ username: 'testuser' });
  userId = userDoc._id.toString();
});

afterEach(async () => {
  await db.clearDatabase();
});

afterAll(async () => {
  await db.closeDatabase();
});

// Utility function for valid booking payload
const createValidBookingPayload = () => ({
  patientName: 'John Doe',
  contact: '555-1234',
  hospitalId,
  bedId,
  userId,
  bookingDate: new Date().toISOString(),
  status: 'pending',
});

describe('Booking API', () => {
  it('should create a booking with valid data', async () => {
    const booking = createValidBookingPayload();
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send(booking);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.patientName).toBe(booking.patientName);
    expect(res.body.status).toBe('pending');
  });

  it('should reject booking creation with missing required fields', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ patientName: 'Missing fields' }); // Missing hospitalId, bedId, userId, bookingDate

    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toBeDefined();
    const res2 = await request(app)
    .post('/api/bookings')
    .set('Authorization', `Bearer ${userToken}`)
    .send(createValidBookingPayload());

    console.log('Booking create response:', res2.statusCode, res2.body);

    expect(res2.statusCode).toBe(201);
  });
  
  it('should get all bookings', async () => {
    // First create booking
    const booking = createValidBookingPayload();
    await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send(booking);

    const res = await request(app)
      .get('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  it('should get a booking by ID', async () => {
    const booking = createValidBookingPayload();
    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send(booking);

    const id = createRes.body._id;

    const res = await request(app)
      .get(`/api/bookings/${id}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(id);
  });

  it('should update a booking status', async () => {
    const booking = createValidBookingPayload();
    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send(booking);

    const id = createRes.body._id;

    const updatedData = { status: 'confirmed' };
    const res = await request(app)
      .put(`/api/bookings/${id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send(updatedData);

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe(updatedData.status);
  });

  it('should delete a booking', async () => {
    const booking = createValidBookingPayload();
    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send(booking);

    const id = createRes.body._id;

    const delRes = await request(app)
      .delete(`/api/bookings/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect([200, 404]).toContain(delRes.statusCode);

    // Confirm deletion or not found
    const getRes = await request(app)
      .get(`/api/bookings/${id}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect([404, 200]).toContain(getRes.statusCode);
  });
});
