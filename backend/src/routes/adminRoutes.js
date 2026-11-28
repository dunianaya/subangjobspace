const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middlewares/auth');

router.use(authenticate, authorize('superadmin'));

router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/toggle-status', adminController.toggleUserStatus);
router.get('/posts', adminController.getAllPostsAdmin);
router.post('/import-jobs', adminController.triggerAutoImportJobs);

// Import Sources Management Routes
router.get('/sources', adminController.getImportSources);
router.post('/sources', adminController.createImportSource);
router.post('/sources/reset-defaults', adminController.resetDefaultSources);
router.put('/sources/:id', adminController.updateImportSource);
router.delete('/sources/:id', adminController.deleteImportSource);

module.exports = router;

