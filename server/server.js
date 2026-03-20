require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const connectDB = require('./src/config/db');

// Connect to Database
connectDB();

const PORT = process.env.PORT || 5000;

// Create HTTP Server (Required for Socket.io later)
const server = http.createServer(app);

// Initialize Socket.io
const initSocket = require('./src/config/socket');
initSocket(server);

server.listen(PORT, () => {
    console.log(`Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
