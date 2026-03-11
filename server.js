const express = require('express');
const cookieParser = require('cookie-parser');

const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');

app.use('/', authRoutes);
app.use('/', postRoutes);

const PORT = 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
}

module.exports = app;
