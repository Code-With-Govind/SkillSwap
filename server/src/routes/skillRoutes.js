const express = require('express');
const { getSkills, createSkill } = require('../controllers/skillController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/')
    .get(getSkills)
    .post(protect, createSkill); // Only logged in users can suggest/create skills

module.exports = router;
