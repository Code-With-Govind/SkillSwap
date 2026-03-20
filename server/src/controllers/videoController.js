const ErrorResponse = require('../utils/errorResponse');
const Video = require('../models/Video');
const User = require('../models/User');

/**
 * @desc    Upload a new video (file from system)
 * @route   POST /api/videos
 * @access  Private
 */
exports.uploadVideo = async (req, res, next) => {
    try {
        const { title, relatedSkill, description } = req.body;

        if (!req.file) {
            return next(new ErrorResponse('Please upload a video file', 400));
        }

        // Build a publicly accessible URL for the stored file
        const videoUrl = `/uploads/videos/${req.file.filename}`;

        const video = await Video.create({
            title,
            videoUrl,
            relatedSkill,
            description,
            user: req.user.id
        });

        const populatedVideo = await Video.findById(video._id)
            .populate('user', 'name profilePicture')
            .populate('relatedSkill', 'name');

        res.status(201).json({
            status: 'success',
            data: { video: populatedVideo }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Get video feed based on user interests
 * @route   GET /api/videos/feed
 * @access  Private
 */
exports.getVideoFeed = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        const teachSkillIds = user.skillsTeach.map(s => s.skill.toString());
        const learnSkillIds = user.skillsLearn.map(s => s.skill.toString());
        const interestedSkillIds = [...new Set([...teachSkillIds, ...learnSkillIds])];

        const videos = await Video.find({
            relatedSkill: { $in: interestedSkillIds },
            user: { $ne: req.user.id }
        })
            .populate('user', 'name profilePicture bio')
            .populate('relatedSkill', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json({
            status: 'success',
            count: videos.length,
            data: { videos }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Get all videos (general browse)
 * @route   GET /api/videos
 * @access  Private
 */
exports.getAllVideos = async (req, res, next) => {
    try {
        const videos = await Video.find()
            .populate('user', 'name profilePicture bio')
            .populate('relatedSkill', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json({
            status: 'success',
            count: videos.length,
            data: { videos }
        });
    } catch (err) {
        next(err);
    }
};
