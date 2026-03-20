const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    matchId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Match',
        required: true
    },
    scheduledTime: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Completed', 'Cancelled'],
        default: 'Scheduled'
    },
    meetingLink: {
        type: String,
        trim: true
    },
    notes: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);
