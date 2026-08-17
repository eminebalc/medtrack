const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireRole } = require('../middleware/auth');

router.post('/api/users/change-password', authController.changePassword);
router.post('/login', authController.login);
router.get('/api/users', authController.getUsers);
router.delete('/api/users/:id', authController.deleteUser);
router.put('/api/users/:id/permissions', authController.updatePermissions);
router.post('/api/register', authController.register);

// Doctor Invitation System
router.post('/api/invite-doctor', requireRole(['SYSTEM_ADMIN', 'DOCTOR_ADMIN']), authController.inviteDoctor);
router.post('/api/setup-password', authController.setupPassword);
router.get('/api/invite-info', authController.getInviteInfo);

module.exports = router;
