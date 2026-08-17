const express = require('express');
const router = express.Router();
const multer = require('multer');
const otherController = require('../controllers/otherController');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get('/api/referrals', otherController.getReferrals);
router.post('/api/referrals', otherController.createReferral);
router.post('/api/referrals/:id/feedback', upload.single('feedbackFile'), otherController.updateReferralFeedback);
router.delete('/api/referrals/:id/document', otherController.deleteReferralDocument);

router.get('/api/notifications', otherController.getNotifications);
router.post('/api/notifications/send-email', otherController.sendEmailNotification);

router.get('/api/dashboard/stats', otherController.getDashboardStats);
router.get('/api/dashboard/upcoming', otherController.getUpcomingExaminations);
router.get('/api/departments', otherController.getDepartments);

module.exports = router;
