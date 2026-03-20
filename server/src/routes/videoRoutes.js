const express = require('express');
const { uploadVideo, getVideoFeed, getAllVideos } = require('../controllers/videoController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
    .post(upload.single('video'), uploadVideo)
    .get(getAllVideos);

router.get('/feed', getVideoFeed);

module.exports = router;
