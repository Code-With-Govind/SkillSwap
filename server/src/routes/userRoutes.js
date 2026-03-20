const express = require('express');
const { updateProfile, updateUserSkills, getUsers } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// All user routes require authentication
router.use(protect);

router.get('/', getUsers);
router.put('/profile', updateProfile);
router.put('/skills', updateUserSkills);

module.exports = router;
