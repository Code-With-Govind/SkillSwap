const express = require('express');
const { createReview } = require('../controllers/reviewController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/:sessionId', createReview);

module.exports = router;
