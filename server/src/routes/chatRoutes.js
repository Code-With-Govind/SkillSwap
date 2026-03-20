const express = require('express');
const { getChatHistory } = require('../controllers/chatController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/:matchId', getChatHistory);

module.exports = router;
