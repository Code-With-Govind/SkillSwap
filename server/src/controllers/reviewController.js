const ErrorResponse = require('../utils/errorResponse');
const Session = require('../models/Session');
const Match = require('../models/Match');
const Review = require('../models/Review');
const User = require('../models/User');

/**
 * @desc    Leave a review for a completed session
 * @route   POST /api/reviews/:sessionId
 * @access  Private
 */
exports.createReview = async (req, res, next) => {
    try {
        const { sessionId } = req.params;
        const { rating, feedback } = req.body;

        const session = await Session.findById(sessionId).populate('matchId');

        if (!session) {
            return next(new ErrorResponse('Session not found', 404));
        }

        if (session.status !== 'Completed') {
            return next(new ErrorResponse('You can only review a completed session', 400));
        }

        const match = session.matchId;

        // Verify user is in this match
        if (match.userA.toString() !== req.user.id && match.userB.toString() !== req.user.id) {
            return next(new ErrorResponse('Not authorized', 403));
        }

        // Determine who the reviewee is (the other person)
        const revieweeId = match.userA.toString() === req.user.id ? match.userB : match.userA;

        // Check if review already exists
        const existingReview = await Review.findOne({
            reviewer: req.user.id,
            sessionId
        });

        if (existingReview) {
            return next(new ErrorResponse('You have already reviewed this session', 400));
        }

        // Create the review
        const review = await Review.create({
            reviewer: req.user.id,
            reviewee: revieweeId,
            sessionId,
            rating,
            feedback
        });

        // --- Recalculate Average Rating for the Reviewee --- 
        const allReviews = await Review.find({ reviewee: revieweeId });
        const sum = allReviews.reduce((acc, curr) => acc + curr.rating, 0);
        const averageRating = (sum / allReviews.length).toFixed(1);

        // Update the User document
        await User.findByIdAndUpdate(revieweeId, {
            averageRating: parseFloat(averageRating),
            $inc: { totalSessions: 0.5 } // Each review counts heavily towards their engagement, adjust as needed mathematically
        });

        res.status(201).json({
            status: 'success',
            data: { review }
        });

    } catch (err) {
        next(err);
    }
};
