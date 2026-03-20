const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');
const Skill = require('../models/Skill');

/**
 * @desc    Update user profile (bio, profile pic)
 * @route   PUT /api/users/profile
 * @access  Private
 */
exports.updateProfile = async (req, res, next) => {
    try {
        const { bio, profilePicture } = req.body;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { bio, profilePicture },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            status: 'success',
            data: { user }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Update skills user can teach or wants to learn
 * @route   PUT /api/users/skills
 * @access  Private
 */
exports.updateUserSkills = async (req, res, next) => {
    try {
        const { skillsTeach, skillsLearn } = req.body;

        // Validate that the provided skills actually exist in the DB
        if (skillsTeach) {
            for (const item of skillsTeach) {
                const skillExists = await Skill.findById(item.skill);
                if (!skillExists) {
                    return next(new ErrorResponse(`Skill not found with id of ${item.skill}`, 404));
                }
            }
        }

        if (skillsLearn) {
            for (const item of skillsLearn) {
                const skillExists = await Skill.findById(item.skill);
                if (!skillExists) {
                    return next(new ErrorResponse(`Skill not found with id of ${item.skill}`, 404));
                }
            }
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                ...(skillsTeach && { skillsTeach }),
                ...(skillsLearn && { skillsLearn })
            },
            { new: true, runValidators: true }
        ).populate('skillsTeach.skill skillsLearn.skill');

        res.status(200).json({
            status: 'success',
            data: { user }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Get all users (for discovery/matching)
 * @route   GET /api/users
 * @access  Private
 */
exports.getUsers = async (req, res, next) => {
    try {
        // Basic filtering to hide passwords and avoid self-discovery
        const users = await User.find({ _id: { $ne: req.user.id } })
            .select('-password -role')
            .populate('skillsTeach.skill skillsLearn');

        res.status(200).json({
            status: 'success',
            count: users.length,
            data: { users }
        });
    } catch (err) {
        next(err);
    }
};
