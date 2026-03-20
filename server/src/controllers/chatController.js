const ErrorResponse = require('../utils/errorResponse');
const Chat = require('../models/Chat');
const Match = require('../models/Match');

/**
 * @desc    Get chat history for a match
 * @route   GET /api/chats/:matchId
 * @access  Private
 */
exports.getChatHistory = async (req, res, next) => {
    try {
        const { matchId } = req.params;

        // Verify match exists
        const match = await Match.findById(matchId);

        if (!match) {
            return next(new ErrorResponse('Match not found', 404));
        }

        // Verify user is authorized to view this match's chat
        if (match.userA.toString() !== req.user.id && match.userB.toString() !== req.user.id) {
            return next(new ErrorResponse('Not authorized to view this chat', 403));
        }

        // Only allow chats if the match is Accepted
        if (match.status !== 'Accepted') {
            return next(new ErrorResponse('You can only chat in Accepted matches', 400));
        }

        // Fetch history, oldest first top-to-bottom UI rendering
        const chats = await Chat.find({ matchId })
            .populate('sender', 'name profilePicture')
            .sort({ createdAt: 1 });

        res.status(200).json({
            status: 'success',
            count: chats.length,
            data: { chats }
        });
    } catch (err) {
        next(err);
    }
};
