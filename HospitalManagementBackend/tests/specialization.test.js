const request = require('supertest');
const app = require('../app'); // adjust path as needed to your Express app
const db = require('./setup') ; 

beforeAll(async () => {
  await db.connect();
});
afterEach(async () => {
  await db.clearDatabase();
});
afterAll(async () => {
  await db.closeDatabase();
});

describe('Specialization API', () => {
  it('should create a specialization with valid data', async () => {
    const specialization = { name: 'Cardiology', description: 'Heart specialist' };

    const response = await request(app)
      .post('/api/specializations')
      .send(specialization);

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty('_id');
    expect(response.body.name).toBe(specialization.name);
    expect(response.body.description).toBe(specialization.description);
  });
  it('should get all specializations', async () => {
    await request(app).post('/api/specializations').send({ name: 'Neurology', description: 'Brain specialist' });
    const res = await request(app).get('/api/specializations');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });

  it('should get a specialization by ID', async () => {
    const createRes = await request(app).post('/api/specializations').send({ name: 'Dermatology', description: 'Skin specialist' });
    const id = createRes.body._id;
    const res = await request(app).get(`/api/specializations/${id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(id);
  });
  
  it('should update a specialization', async () => {
    const createRes = await request(app).post('/api/specializations').send({ name: 'Oncology', description: 'Cancer specialist' });
    const id = createRes.body._id;
    const updatedData = { name: 'Oncology', description: 'Cancer treatment specialist' };
    const res = await request(app).put(`/api/specializations/${id}`).send(updatedData);
    expect(res.statusCode).toBe(200);
    expect(res.body.description).toBe(updatedData.description);
  });

  it('should delete a specialization', async () => {
    const createRes = await request(app).post('/api/specializations').send({ name: 'Pediatrics', description: 'Child specialist' });
    const id = createRes.body._id;
    const delRes = await request(app).delete(`/api/specializations/${id}`);
    expect(delRes.statusCode).toBe(200);
    const getRes = await request(app).get(`/api/specializations/${id}`);
    expect(getRes.statusCode).toBe(404);
  });

  it('should return 400 if required fields are missing when creating', async () => {
    const res = await request(app).post('/api/specializations').send({ description: 'Missing name field' });
    expect(res.statusCode).toBe(400);
  });
});
