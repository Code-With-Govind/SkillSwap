const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    reviewer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reviewee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Session',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    feedback: {
        type: String,
        trim: true,
        maxLength: 1000
    }
}, { timestamps: true });

// Ensure a user can only review a specific session once
reviewSchema.index({ reviewer: 1, sessionId: 1 }, { unique: true });

// Ensure fast querying of all reviews for a user
reviewSchema.index({ reviewee: 1 });

module.exports = mongoose.model('Review', reviewSchema);
