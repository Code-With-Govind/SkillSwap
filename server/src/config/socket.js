const socketio = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Chat = require('../models/Chat');

const initSocket = (server) => {
    const io = socketio(server, {
        cors: {
            origin: "http://localhost:5173", // Default Vite React port
            methods: ["GET", "POST"]
        }
    });

    // Authentication Middleware for Sockets
    io.use(async (socket, next) => {
        try {
            // The frontend will send the token here
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error('Authentication Error: Token missing'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = await User.findById(decoded.id);

            next();
        } catch (err) {
            next(new Error('Authentication Error: Invalid token'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`[Socket] User Connected: ${socket.user.name}`);

        // Join a specific room dedicated to the Match
        socket.on('joinChat', ({ matchId }) => {
            socket.join(matchId);
            console.log(`[Socket] ${socket.user.name} joined room: ${matchId}`);
        });

        // Handle incoming messages
        socket.on('sendMessage', async (data) => {
            try {
                const { matchId, content } = data;

                // 1. Save to MongoDB
                const message = await Chat.create({
                    matchId,
                    sender: socket.user._id,
                    content
                });

                // 2. Populate sender info for the UI
                await message.populate('sender', 'name profilePicture');

                // 3. Broadcast to both users in the room
                io.to(matchId).emit('newMessage', message);
            } catch (err) {
                console.error('[Socket] Error saving message:', err.message);
            }
        });

        socket.on('disconnect', () => {
            console.log(`[Socket] User Disconnected: ${socket.user.name}`);
        });
    });
};

module.exports = initSocket;
