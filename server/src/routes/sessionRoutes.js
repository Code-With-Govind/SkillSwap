const express = require('express');
const { createSession, getMySessions, updateSessionStatus } = require('../controllers/sessionController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getMySessions);
router.post('/:matchId', createSession);
router.put('/:sessionId', updateSessionStatus);

module.exports = router;
