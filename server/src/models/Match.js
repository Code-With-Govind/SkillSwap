const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
    userA: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    userB: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Accepted', 'Rejected'],
        default: 'Pending'
    },
    matchedSkills: {
        userATeaches: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Skill'
        },
        userBTeaches: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Skill'
        }
    }
}, { timestamps: true });

// Prevent duplicate matches between the same two users
matchSchema.index({ userA: 1, userB: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);
