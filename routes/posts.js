const express = require('express');
const router = express.Router();
const { getSessionUser } = require('./auth');
const {
  createPost, getPosts,
  recordStolenCookie, recordStolenCredentials, getStolenData
} = require('../storage/store');

router.get('/posts', (req, res) => {
  const user = getSessionUser(req);
  if (!user) return res.redirect('/login');

  const posts = getPosts();
  const postsHtml = posts.length
    ? posts.map(p => `
        <div style="border:1px solid #ccc; margin:8px; padding:8px;">
          <strong>${p.username}</strong><br/>
          ${p.content}
        </div>`).join('')
    : '<p>No posts yet.</p>';

  // INTENTIONALLY VULNERABLE: post content injected raw into HTML — no sanitization
  res.send(`<!DOCTYPE html>
<html>
<head><title>Posts</title></head>
<body>
  <h1>Posts</h1>
  <p>Logged in as: <strong>${user.username}</strong> | <a href="/logout">Logout</a> | <a href="/stolen">Stolen Data</a></p>

  <form method="POST" action="/posts">
    <textarea name="content" placeholder="Write a post..." rows="3" cols="50"></textarea><br/>
    <button type="submit">Post</button>
  </form>

  <hr/>
  <h2>Feed</h2>
  ${postsHtml}

  <hr/>
  <h2>Login</h2>
  <form id="loginForm" method="POST" action="/login">
    <input name="username" placeholder="Username" /><br/>
    <input name="password" type="password" placeholder="Password" /><br/>
    <button type="submit">Login</button>
  </form>
</body>
</html>`);
});

router.post('/posts', (req, res) => {
  const user = getSessionUser(req);
  if (!user) return res.redirect('/login');
  // INTENTIONALLY VULNERABLE: no sanitization applied to content
  createPost(user.id, req.body.content);
  res.redirect('/posts');
});

// Attacker's data collection endpoint
// Receives stolen data from injected scripts, displays captured cookies and credentials
router.get('/stolen', (req, res) => {
  if (req.query.cookie) recordStolenCookie(req.query.cookie);
  if (req.query.user) recordStolenCredentials(req.query.user, req.query.pass || '');

  const data = getStolenData();
  const cookiesHtml = data.cookies.length
    ? data.cookies.map(c => `<li><code>${c}</code></li>`).join('')
    : '<li>None yet</li>';
  const credsHtml = data.credentials.length
    ? data.credentials.map(c => `<li><code>${c.username}</code> / <code>${c.password}</code></li>`).join('')
    : '<li>None yet</li>';

  res.send(`<!DOCTYPE html>
<html>
<head><title>Stolen Data</title></head>
<body>
  <h1>Stolen Data</h1>
  <h2>Session Cookies</h2>
  <ul>${cookiesHtml}</ul>
  <h2>Credentials</h2>
  <ul>${credsHtml}</ul>
  <p><a href="/posts">Back to posts</a></p>
</body>
</html>`);
});

module.exports = router;
