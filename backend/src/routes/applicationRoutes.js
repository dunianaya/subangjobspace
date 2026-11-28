const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { authenticate, authorize } = require('../middlewares/auth');

router.post('/apply', authenticate, authorize('user'), applicationController.applyToJob);
router.get('/my-applications', authenticate, authorize('user'), applicationController.getMyApplications);
router.get('/job/:jobId', authenticate, authorize('company', 'superadmin'), applicationController.getJobApplications);
router.put('/:id/status', authenticate, authorize('company', 'superadmin'), applicationController.updateApplicationStatus);

module.exports = router;

