const express = require('express');
const router = express.Router();
const multer = require('multer');
const patientController = require('../controllers/patientController');
const { requireRole } = require('../middleware/auth');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get('/api/hastalar', patientController.getPatients);
router.post('/api/hastalar', requireRole(['SYSTEM_ADMIN', 'DOCTOR_ADMIN']), patientController.createPatient);
router.get('/api/hastalar/:id', patientController.getPatientById);
router.put('/api/hastalar/:id', requireRole(['SYSTEM_ADMIN', 'DOCTOR_ADMIN']), patientController.updatePatient);
router.put('/api/hastalar/:id/status', requireRole(['SYSTEM_ADMIN', 'DOCTOR_ADMIN']), patientController.updatePatientStatus);

router.get('/api/hastalar/:id/medical-history', patientController.getMedicalHistory);
router.post('/api/hastalar/:id/medical-history', requireRole(['SYSTEM_ADMIN', 'DOCTOR_ADMIN', 'HEALTH_STAFF']), patientController.saveMedicalHistory);

router.get('/api/hastalar/:id/examinations', patientController.getPatientExaminations);
router.get('/api/examinations', patientController.getAllExaminations);
router.post('/api/examinations', requireRole(['SYSTEM_ADMIN', 'DOCTOR_ADMIN', 'HEALTH_STAFF']), patientController.createExamination);
router.delete('/api/examinations/:id', requireRole(['SYSTEM_ADMIN', 'DOCTOR_ADMIN']), patientController.deleteExamination);

router.get('/api/hastalar/:id/documents', patientController.getPatientDocuments);
router.post('/api/hastalar/:id/documents', upload.single('file'), patientController.uploadPatientDocument);

router.post('/api/patients/import/excel', upload.single('file'), patientController.importExcel);
router.post('/api/patients/import/sap', patientController.importSap);

module.exports = router;
