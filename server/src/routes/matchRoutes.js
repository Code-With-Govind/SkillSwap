const express = require('express');
const { getMatchSuggestions, requestMatch, respondToMatch, getMyMatches } = require('../controllers/matchController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// All match routes require authentication
router.use(protect);

router.get('/suggestions', getMatchSuggestions);
router.get('/', getMyMatches);
router.post('/:targetUserId', requestMatch);
router.put('/:matchId', respondToMatch);

module.exports = router;
