const request = require('supertest');
const app = require('../app');
const db = require('./setup');

beforeAll(async () => {
  await db.connect();
});

afterEach(async () => {
  await db.clearDatabase();
});

afterAll(async () => {
  await db.closeDatabase();
});

describe('Hospital API', () => {

  it('should create a hospital with valid data', async () => {
    const hospital = { 
      name: 'City Hospital', 
      location: 'Downtown', 
      capacity: 150, 
      address: '123 Main St', 
      contact: '123-456-7890', 
      website: 'http://cityhospital.com',
      specializations: ['Cardiology', 'Neurology'],
      latitude: 12.9716,
      longitude: 77.5946
    };
    const res = await request(app).post('/api/hospitals').send(hospital);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.name).toBe(hospital.name);
    expect(res.body.location).toBe(hospital.location);
    expect(res.body.capacity).toBe(hospital.capacity);
    expect(res.body.specializations).toEqual(expect.arrayContaining(hospital.specializations));
  });

  it('should get all hospitals', async () => {
    await request(app).post('/api/hospitals').send({ 
      name: 'General Hospital', 
      location: 'Uptown', 
      capacity: 200 
    });
    const res = await request(app).get('/api/hospitals');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  it('should get a hospital by ID', async () => {
    const createRes = await request(app).post('/api/hospitals').send({ 
      name: 'Central Hospital', 
      location: 'Midtown', 
      capacity: 100 
    });
    const id = createRes.body._id;
    const res = await request(app).get(`/api/hospitals/${id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(id);
  });

  it('should update a hospital', async () => {
    const createRes = await request(app).post('/api/hospitals').send({ 
      name: 'North Hospital', 
      location: 'Northside', 
      capacity: 120 
    });
    const id = createRes.body._id;
    const updatedData = { 
      name: 'North Hospital Updated', 
      location: 'Northside Updated', 
      capacity: 130 
    };
    const res = await request(app).put(`/api/hospitals/${id}`).send(updatedData);
    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe(updatedData.name);
    expect(res.body.location).toBe(updatedData.location);
    expect(res.body.capacity).toBe(updatedData.capacity);
  });

  it('should delete a hospital', async () => {
    const createRes = await request(app).post('/api/hospitals').send({ 
      name: 'South Hospital', 
      location: 'Southside', 
      capacity: 90 
    });
    const id = createRes.body._id;
    const delRes = await request(app).delete(`/api/hospitals/${id}`);
    expect(delRes.statusCode).toBe(200);
    const getRes = await request(app).get(`/api/hospitals/${id}`);
    expect(getRes.statusCode).toBe(404);
  });

  it('should return 400 when creating hospital with missing required fields', async () => {
    const res = await request(app).post('/api/hospitals').send({ address: 'No Name Hospital' });
    expect(res.statusCode).toBe(400);
  });

});
