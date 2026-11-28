const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, optionalAuth } = require('../middlewares/auth');

router.get('/', optionalAuth, userController.searchUsers);
router.get('/:id', optionalAuth, userController.getUserProfile);
router.post('/toggle-open-to-work', authenticate, userController.toggleOpenToWork);

module.exports = router;

