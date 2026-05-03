const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

admin.initializeApp();

const app = express();

// Middleware
app.use(cors({ origin: true }));
app.use(helmet());
app.use(morgan('combined'));
app.use(express.json());

// Routes
const electionRoutes = require('./src/routes/elections');
const locationRoutes = require('./src/routes/locations');
const userRoutes = require('./src/routes/users');

app.use('/elections', electionRoutes);
app.use('/location', locationRoutes);
app.use('/user', userRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send({
    error: 'Internal Server Error',
    message: err.message
  });
});

exports.api = functions.https.onRequest(app);
