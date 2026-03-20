const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a video title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    videoUrl: {
        type: String,
        required: [true, 'Please add a video URL']
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    relatedSkill: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Skill',
        required: true
    },
    description: {
        type: String,
        maxlength: [500, 'Description cannot exceed 500 characters'],
        default: ''
    }
}, { timestamps: true });

module.exports = mongoose.model('Video', videoSchema);
