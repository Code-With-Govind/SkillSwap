const ErrorResponse = require('../utils/errorResponse');
const Session = require('../models/Session');
const Match = require('../models/Match');

/**
 * @desc    Schedule a new session for a match
 * @route   POST /api/sessions/:matchId
 * @access  Private
 */
exports.createSession = async (req, res, next) => {
    try {
        const { matchId } = req.params;
        const { scheduledTime, meetingLink, notes } = req.body;

        const match = await Match.findById(matchId);
        if (!match) {
            return next(new ErrorResponse('Match not found', 404));
        }

        if (match.status !== 'Accepted') {
            return next(new ErrorResponse('Can only schedule sessions for accepted matches', 400));
        }

        if (match.userA.toString() !== req.user.id && match.userB.toString() !== req.user.id) {
            return next(new ErrorResponse('Not authorized', 403));
        }

        if (!scheduledTime || new Date(scheduledTime) < new Date()) {
            return next(new ErrorResponse('Please provide a valid future scheduledTime', 400));
        }

        const session = await Session.create({
            matchId,
            scheduledTime,
            meetingLink,
            notes
        });

        res.status(201).json({
            status: 'success',
            data: { session }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Get logged in user's sessions
 * @route   GET /api/sessions
 * @access  Private
 */
exports.getMySessions = async (req, res, next) => {
    try {
        // 1. Find all matches this user is part of
        const matches = await Match.find({
            $or: [{ userA: req.user.id }, { userB: req.user.id }]
        }).select('_id');

        const matchIds = matches.map(m => m._id);

        // 2. Find sessions linked to those matches
        const sessions = await Session.find({ matchId: { $in: matchIds } })
            .populate({
                path: 'matchId',
                select: 'userA userB matchedSkills',
                populate: [
                    { path: 'userA', select: 'name profilePicture' },
                    { path: 'userB', select: 'name profilePicture' }
                ]
            })
            .sort({ scheduledTime: 1 });

        res.status(200).json({
            status: 'success',
            count: sessions.length,
            data: { sessions }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Update session status (e.g. mark Completed)
 * @route   PUT /api/sessions/:sessionId
 * @access  Private
 */
exports.updateSessionStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        let session = await Session.findById(req.params.sessionId);

        if (!session) {
            return next(new ErrorResponse('Session not found', 404));
        }

        if (!['Scheduled', 'Completed', 'Cancelled'].includes(status)) {
            return next(new ErrorResponse('Invalid status', 400));
        }

        session.status = status;
        await session.save();

        res.status(200).json({
            status: 'success',
            data: { session }
        });
    } catch (err) {
        next(err);
    }
};
