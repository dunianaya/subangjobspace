const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { authenticate, optionalAuth } = require('../middlewares/auth');

router.get('/', optionalAuth, postController.getPosts);
router.post('/', authenticate, postController.createPost);
router.post('/:id/like', authenticate, postController.likePost);
router.post('/:id/comment', authenticate, postController.commentPost);
router.delete('/:id', authenticate, postController.deletePost);

module.exports = router;

