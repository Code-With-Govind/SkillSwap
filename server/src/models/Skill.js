const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Skill name is required'],
        unique: true,
        trim: true,
        lowercase: true,
    },
    category: {
        type: String,
        enum: ['Programming', 'Design', 'Languages', 'Academics', 'Music', 'Other'],
        default: 'Other'
    },
    description: {
        type: String,
        maxLength: 500
    }
}, { timestamps: true });

// Add index for fast searching
skillSchema.index({ name: 'text' });

module.exports = mongoose.model('Skill', skillSchema);
