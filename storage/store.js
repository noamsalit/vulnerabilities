const { v4: uuidv4 } = require('uuid');

let state = {
  users: [],
  sessions: {},   // sessionId → userId
  posts: [],
  stolen: { cookies: [], credentials: [] }
};

function resetStore() {
  state = {
    users: [],
    sessions: {},
    posts: [],
    stolen: { cookies: [], credentials: [] }
  };
  seedUsers();
}

function seedUsers() {
  createUser('attacker', 'attacker123');
  createUser('victim', 'victim123');
}

// Users
function createUser(username, password) {
  const user = { id: uuidv4(), username, password };
  state.users.push(user);
  return user;
}

function findUserByUsername(username) {
  return state.users.find(u => u.username === username) || null;
}

// Sessions
function createSession(userId) {
  const sessionId = uuidv4();
  state.sessions[sessionId] = userId;
  return sessionId;
}

function findUserBySessionId(sessionId) {
  const userId = state.sessions[sessionId];
  if (!userId) return null;
  return state.users.find(u => u.id === userId) || null;
}

function deleteSession(sessionId) {
  delete state.sessions[sessionId];
}

// Posts
function createPost(authorId, content) {
  const author = state.users.find(u => u.id === authorId);
  const post = { id: uuidv4(), authorId, username: author ? author.username : 'unknown', content, createdAt: Date.now() };
  state.posts.push(post);
  return post;
}

function getPosts() {
  const original = state.posts;
  return [...original].sort((a, b) => {
    const timeDiff = b.createdAt - a.createdAt;
    if (timeDiff !== 0) return timeDiff;
    return original.indexOf(b) - original.indexOf(a);
  });
}

// Stolen data
function recordStolenCookie(cookie) {
  state.stolen.cookies.push(cookie);
}

function recordStolenCredentials(username, password) {
  state.stolen.credentials.push({ username, password });
}

function getStolenData() {
  return state.stolen;
}

// Seed users on initial load
seedUsers();

module.exports = {
  createUser, findUserByUsername,
  createSession, findUserBySessionId, deleteSession,
  createPost, getPosts,
  recordStolenCookie, recordStolenCredentials, getStolenData,
  resetStore
};
