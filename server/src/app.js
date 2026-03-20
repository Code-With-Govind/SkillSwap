const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Global Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security & Logging
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(morgan('dev'));

// Serve uploaded files (videos etc.) statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Route imports
const authRoutes = require('./routes/authRoutes');
const skillRoutes = require('./routes/skillRoutes');
const userRoutes = require('./routes/userRoutes');
const matchRoutes = require('./routes/matchRoutes');
const chatRoutes = require('./routes/chatRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const videoRoutes = require('./routes/videoRoutes');

// Base Health Check Route
app.get('/', (req, res) => {
    res.status(200).json({ status: 'success', message: 'SkillSwap API is running...' });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/users', userRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/videos', videoRoutes);

// Generic 404 Handler
app.use('*', (req, res) => {
    res.status(404).json({ status: 'fail', message: `Route ${req.originalUrl} not found` });
});

// Important: Error Handler must go last
app.use(errorHandler);

module.exports = app;
