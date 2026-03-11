const express = require('express');
const path = require('path');
const router = express.Router();
const {
  createUser, findUserByUsername,
  createSession, findUserBySessionId, deleteSession
} = require('../storage/store');

function getSessionUser(req) {
  const sessionId = req.cookies && req.cookies.sessionId;
  if (!sessionId) return null;
  return findUserBySessionId(sessionId);
}

router.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/register.html'));
});

router.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (findUserByUsername(username)) {
    return res.status(400).send('Username already taken. <a href="/register">Try again</a>');
  }
  createUser(username, password);
  res.redirect('/login');
});

router.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../views/login.html'));
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = findUserByUsername(username);
  if (!user || user.password !== password) {
    return res.status(401).send('Invalid credentials. <a href="/login">Try again</a>');
  }
  const sessionId = createSession(user.id);
  // httpOnly: false — INTENTIONALLY INSECURE: allows JS to read document.cookie (session hijack demo)
  res.cookie('sessionId', sessionId, { httpOnly: false });
  res.redirect('/posts');
});

router.get('/logout', (req, res) => {
  const sessionId = req.cookies && req.cookies.sessionId;
  if (sessionId) deleteSession(sessionId);
  res.clearCookie('sessionId');
  res.redirect('/login');
});

module.exports = router;
module.exports.getSessionUser = getSessionUser;
