const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
    matchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Match',
        required: true,
        index: true // Index for fast retrieval of chat history for a match
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    readBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
}, { timestamps: true });

// The built-in createdAt timestamp handles order, but let's ensure it's indexed
chatSchema.index({ createdAt: 1 });

module.exports = mongoose.model('Chat', chatSchema);
