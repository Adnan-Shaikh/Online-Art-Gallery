const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import art routes
const artRoutes = require('./routes/artRoutes');
app.use('/api/arts', artRoutes);

// Simple test route
app.get('/', (req, res) => {
  res.send('Welcome to the Online Art Gallery Backend');
});

module.exports = app;
