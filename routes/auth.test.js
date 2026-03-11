const request = require('supertest');
const app = require('../server');
const { resetStore } = require('../storage/store');

beforeEach(() => resetStore());

describe('POST /register', () => {
  test('creates a new user and redirects to /login', async () => {
    const res = await request(app)
      .post('/register')
      .send('username=newuser&password=pass123');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });

  test('rejects duplicate username with 400', async () => {
    await request(app).post('/register').send('username=attacker&password=x');
    const res = await request(app).post('/register').send('username=attacker&password=y');
    expect(res.status).toBe(400);
  });
});

describe('POST /login', () => {
  test('sets session cookie on valid login and redirects to /posts', async () => {
    const res = await request(app)
      .post('/login')
      .send('username=attacker&password=attacker123');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/posts');
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toContain('sessionId');
  });

  test('rejects invalid credentials with 401', async () => {
    const res = await request(app)
      .post('/login')
      .send('username=attacker&password=wrong');
    expect(res.status).toBe(401);
  });
});

describe('GET /logout', () => {
  test('clears session cookie and redirects to /login', async () => {
    const loginRes = await request(app)
      .post('/login')
      .send('username=attacker&password=attacker123');
    const cookie = loginRes.headers['set-cookie'][0];
    const res = await request(app).get('/logout').set('Cookie', cookie);
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
    expect(res.headers['set-cookie'][0]).toContain('sessionId=;');
  });
});
