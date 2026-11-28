const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { authenticate, optionalAuth, authorize } = require('../middlewares/auth');

router.get('/', jobController.getJobs);
router.get('/company/my-jobs', authenticate, authorize('company', 'superadmin'), jobController.getCompanyJobs);
router.get('/:id', optionalAuth, jobController.getJobById);
router.post('/', authenticate, authorize('company', 'superadmin'), jobController.createJob);
router.put('/:id', authenticate, authorize('company', 'superadmin'), jobController.updateJob);
router.delete('/:id', authenticate, authorize('company', 'superadmin'), jobController.deleteJob);

module.exports = router;

