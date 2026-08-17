const express = require('express');
const router = express.Router();
const multer = require('multer');
const medicalController = require('../controllers/medicalController');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get('/api/vaccinations', medicalController.getVaccinations);
router.post('/api/vaccinations', medicalController.createVaccination);
router.put('/api/vaccinations/:id/complete', medicalController.updateVaccinationStatus);
router.delete('/api/vaccinations/:id', medicalController.deleteVaccination);

router.get('/api/medicines', medicalController.getMedicines);
router.post('/api/medicines', medicalController.createMedicine);
router.put('/api/medicines/:id', medicalController.updateMedicine);
router.delete('/api/medicines/:id', medicalController.deleteMedicine);

router.get('/api/medical-supplies', medicalController.getMedicalSupplies);
router.post('/api/medical-supplies', medicalController.createMedicalSupply);
router.put('/api/medical-supplies/:id', medicalController.updateMedicalSupply);
router.delete('/api/medical-supplies/:id', medicalController.deleteMedicalSupply);

router.get('/api/lab-results', medicalController.getLabResults);
router.get('/api/lab-results/history', medicalController.getLabResultHistory);
router.post('/api/lab-results', medicalController.createLabResult);
router.put('/api/lab-results/:id/status', medicalController.updateLabResultStatus);
router.post('/api/lab-results/:id/document', upload.single('labDocument'), medicalController.uploadLabDocument);
router.delete('/api/lab-results/:id/document', medicalController.deleteLabDocument);

module.exports = router;
