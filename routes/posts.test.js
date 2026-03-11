const request = require('supertest');
const app = require('../server');
const { resetStore, createSession, findUserByUsername } = require('../storage/store');

beforeEach(() => resetStore());

function getAttackerCookie() {
  const user = findUserByUsername('attacker');
  const sid = createSession(user.id);
  return `sessionId=${sid}`;
}

describe('GET /posts', () => {
  test('redirects to /login if not authenticated', async () => {
    const res = await request(app).get('/posts');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });

  test('returns 200 for authenticated user', async () => {
    const res = await request(app).get('/posts').set('Cookie', getAttackerCookie());
    expect(res.status).toBe(200);
  });
});

describe('POST /posts', () => {
  test('creates post and redirects to /posts', async () => {
    const res = await request(app)
      .post('/posts')
      .set('Cookie', getAttackerCookie())
      .send('content=hello');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/posts');
  });

  test('renders post content RAW without sanitization — this IS the XSS vulnerability', async () => {
    const xssPayload = '<script>alert("xss")</script>';
    await request(app)
      .post('/posts')
      .set('Cookie', getAttackerCookie())
      .send(`content=${encodeURIComponent(xssPayload)}`);
    const res = await request(app).get('/posts').set('Cookie', getAttackerCookie());
    // Raw script tag must be present in the HTML — no encoding applied
    expect(res.text).toContain(xssPayload);
  });
});

describe('GET /stolen', () => {
  test('records stolen cookie from query param', async () => {
    await request(app).get('/stolen?cookie=sessionId%3Dabc123');
    const res = await request(app).get('/stolen');
    expect(res.text).toContain('sessionId=abc123');
  });

  test('records stolen credentials from query params', async () => {
    await request(app).get('/stolen?user=victim&pass=victim123');
    const res = await request(app).get('/stolen');
    expect(res.text).toContain('victim');
    expect(res.text).toContain('victim123');
  });
});
