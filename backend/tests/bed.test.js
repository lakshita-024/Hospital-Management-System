const request = require('supertest');
const app = require('../app');
const db = require('./setup');
const mongoose = require('mongoose');

beforeAll(async () => {
  await db.connect();
});

afterEach(async () => {
  await db.clearDatabase();
});

afterAll(async () => {
  await db.closeDatabase();
});

describe('Bed API', () => {
  let hospitalId;

  beforeEach(async () => {
    // Create a hospital to associate with Beds
    const hospitalRes = await request(app).post('/api/hospitals').send({
      name: 'Test Hospital',
      location: 'Test City',
      capacity: 100
    });
    hospitalId = hospitalRes.body._id;
  });

  it('should create a bed with valid data', async () => {
    const bed = { bedType: 'ICU', hospital: hospitalId };
    const res = await request(app).post('/api/beds').send(bed);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.bedType).toBe(bed.bedType);
    expect(res.body.hospital).toBe(hospitalId);
    expect(res.body.status).toBe('available'); // default value
  });

  it('should get all beds', async () => {
    await request(app).post('/api/beds').send({ bedType: 'General', hospital: hospitalId });
    const res = await request(app).get('/api/beds');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  it('should get a bed by ID', async () => {
    const createRes = await request(app).post('/api/beds').send({ bedType: 'ICU', hospital: hospitalId });
    const id = createRes.body._id;
    const res = await request(app).get(`/api/beds/${id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(id);
  });

  it('should update a bed status', async () => {
    const createRes = await request(app).post('/api/beds').send({ bedType: 'General', hospital: hospitalId });
    const id = createRes.body._id;
    const updatedData = { status: 'occupied' };
    const res = await request(app).put(`/api/beds/${id}`).send(updatedData);
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe(updatedData.status);
  });

  it('should delete a bed', async () => {
    const createRes = await request(app).post('/api/beds').send({ bedType: 'ICU', hospital: hospitalId });
    const id = createRes.body._id;
    const delRes = await request(app).delete(`/api/beds/${id}`);
    expect(delRes.statusCode).toBe(200);
    const getRes = await request(app).get(`/api/beds/${id}`);
    expect(getRes.statusCode).toBe(404);
  });

  it('should return 400 when creating bed without required fields', async () => {
    const res = await request(app).post('/api/beds').send({ status: 'available' });
    expect(res.statusCode).toBe(400);
  });

});
