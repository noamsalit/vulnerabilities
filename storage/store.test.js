const {
  createUser, findUserByUsername,
  createSession, findUserBySessionId, deleteSession,
  createPost, getPosts,
  recordStolenCookie, recordStolenCredentials, getStolenData,
  resetStore
} = require('./store');

beforeEach(() => resetStore());

describe('users', () => {
  test('createUser stores a user and returns it', () => {
    const user = createUser('alice', 'pass123');
    expect(user).toMatchObject({ username: 'alice', password: 'pass123' });
    expect(user.id).toBeDefined();
  });

  test('findUserByUsername returns user if exists', () => {
    createUser('alice', 'pass123');
    expect(findUserByUsername('alice')).toMatchObject({ username: 'alice' });
  });

  test('findUserByUsername returns null if not found', () => {
    expect(findUserByUsername('nobody')).toBeNull();
  });
});

describe('sessions', () => {
  test('createSession returns a session ID string', () => {
    const user = createUser('alice', 'pass123');
    const sid = createSession(user.id);
    expect(typeof sid).toBe('string');
    expect(sid.length).toBeGreaterThan(0);
  });

  test('findUserBySessionId returns the correct user', () => {
    const user = createUser('alice', 'pass123');
    const sid = createSession(user.id);
    expect(findUserBySessionId(sid)).toMatchObject({ username: 'alice' });
  });

  test('deleteSession removes the session', () => {
    const user = createUser('alice', 'pass123');
    const sid = createSession(user.id);
    deleteSession(sid);
    expect(findUserBySessionId(sid)).toBeNull();
  });
});

describe('posts', () => {
  test('createPost stores and returns a post with username', () => {
    const user = createUser('alice', 'pass123');
    const post = createPost(user.id, 'hello world');
    expect(post).toMatchObject({ authorId: user.id, username: 'alice', content: 'hello world' });
    expect(post.id).toBeDefined();
  });

  test('getPosts returns all posts newest first', () => {
    const user = createUser('alice', 'pass123');
    createPost(user.id, 'first');
    createPost(user.id, 'second');
    const posts = getPosts();
    expect(posts[0].content).toBe('second');
    expect(posts[1].content).toBe('first');
  });
});

describe('stolen data', () => {
  test('recordStolenCookie stores cookie string', () => {
    recordStolenCookie('sessionId=abc123');
    expect(getStolenData().cookies).toContain('sessionId=abc123');
  });

  test('recordStolenCredentials stores username and password', () => {
    recordStolenCredentials('alice', 'pass123');
    expect(getStolenData().credentials).toContainEqual({ username: 'alice', password: 'pass123' });
  });
});
