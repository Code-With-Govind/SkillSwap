const ErrorResponse = require('../utils/errorResponse');
const Skill = require('../models/Skill');

/**
 * @desc    Get all skills
 * @route   GET /api/skills
 * @access  Public
 */
exports.getSkills = async (req, res, next) => {
    try {
        const skills = await Skill.find().sort({ name: 1 });

        res.status(200).json({
            status: 'success',
            count: skills.length,
            data: {
                skills
            }
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @desc    Create a new skill
 * @route   POST /api/skills
 * @access  Private
 */
exports.createSkill = async (req, res, next) => {
    try {
        const skill = await Skill.create(req.body);

        res.status(201).json({
            status: 'success',
            data: {
                skill
            }
        });
    } catch (err) {
        next(err);
    }
};
