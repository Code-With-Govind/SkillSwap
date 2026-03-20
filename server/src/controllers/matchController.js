const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');
const Match = require('../models/Match');

/**
 * @desc    Find suggested matches based on dual-skill requirement
 *          (A teaches X and wants Y; B teaches Y and wants X)
 * @route   GET /api/matches/suggestions
 * @access  Private
 */
exports.getMatchSuggestions = async (req, res, next) => {
    try {
        const currentUser = await User.findById(req.user.id);

        if (!currentUser.skillsTeach.length || !currentUser.skillsLearn.length) {
            return res.status(200).json({
                status: 'success',
                message: 'Add skills you can teach and skills you want to learn to get matches.',
                data: { matches: [] }
            });
        }

        const teachSkillIds = currentUser.skillsTeach.map(s => s.skill.toString());
        const learnSkillIds = currentUser.skillsLearn.map(s => s.toString());

        // Find users who:
        // 1. Are NOT the current user
        // 2. Want to learn at least one skill the current user teaches
        // 3. Teach at least one skill the current user wants to learn
        const potentialMatchesRaw = await User.find({
            _id: { $ne: currentUser._id },
            skillsLearn: { $in: teachSkillIds },
            'skillsTeach.skill': { $in: learnSkillIds }
        }).select('name profilePicture bio skillsTeach skillsLearn averageRating');

        // Filter out users who already have a pending/accepted/rejected Match document with currentUser
        const existingMatches = await Match.find({
            $or: [
                { userA: currentUser._id },
                { userB: currentUser._id }
            ]
        });

        const interactedUserIds = existingMatches.map(m =>
            m.userA.toString() === currentUser.id ? m.userB.toString() : m.userA.toString()
        );

        const validSuggestions = potentialMatchesRaw.filter(
            u => !interactedUserIds.includes(u._id.toString())
        );

        res.status(200).json({
            status: 'success',
            count: validSuggestions.length,
            data: { matches: validSuggestions }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Request a match (creates a Pending Match)
 * @route   POST /api/matches/:targetUserId
 * @access  Private
 */
exports.requestMatch = async (req, res, next) => {
    try {
        const { targetUserId } = req.params;

        if (targetUserId === req.user.id) {
            return next(new ErrorResponse('You cannot match with yourself', 400));
        }

        const { userATeachesSkillId, userBTeachesSkillId } = req.body;

        // Check if match already exists
        const existingMatch = await Match.findOne({
            $or: [
                { userA: req.user.id, userB: targetUserId },
                { userA: targetUserId, userB: req.user.id }
            ]
        });

        if (existingMatch) {
            return next(new ErrorResponse('A match or request already exists with this user', 400));
        }

        const match = await Match.create({
            userA: req.user.id,
            userB: targetUserId,
            status: 'Pending',
            matchedSkills: {
                userATeaches: userATeachesSkillId,
                userBTeaches: userBTeachesSkillId
            }
        });

        res.status(201).json({
            status: 'success',
            data: { match }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Respond to a match request (Accept/Reject)
 * @route   PUT /api/matches/:matchId
 * @access  Private
 */
exports.respondToMatch = async (req, res, next) => {
    try {
        const { status } = req.body; // 'Accepted' or 'Rejected'
        const { matchId } = req.params;

        if (!['Accepted', 'Rejected'].includes(status)) {
            return next(new ErrorResponse('Invalid status. Use Accepted or Rejected', 400));
        }

        let match = await Match.findById(matchId);

        if (!match) {
            return next(new ErrorResponse('Match not found', 404));
        }

        // Only userB (the person who receives the request) can accept/reject
        if (match.userB.toString() !== req.user.id) {
            return next(new ErrorResponse('Not authorized to respond to this match', 403));
        }

        match.status = status;
        await match.save();

        res.status(200).json({
            status: 'success',
            data: { match }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Get all user's matches
 * @route   GET /api/matches
 * @access  Private
 */
exports.getMyMatches = async (req, res, next) => {
    try {
        const matches = await Match.find({
            $or: [{ userA: req.user.id }, { userB: req.user.id }]
        })
            .populate('userA', 'name profilePicture bio')
            .populate('userB', 'name profilePicture bio')
            .populate('matchedSkills.userATeaches', 'name category')
            .populate('matchedSkills.userBTeaches', 'name category');

        res.status(200).json({
            status: 'success',
            count: matches.length,
            data: { matches }
        });
    } catch (err) {
        next(err);
    }
};
