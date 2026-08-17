const express = require('express');
const router = express.Router();
const incidentsController = require('../controllers/incidentsController');

router.get('/api/work-accidents', incidentsController.getWorkAccidents);
router.post('/api/work-accidents', incidentsController.createWorkAccident);
router.put('/api/work-accidents/:id', incidentsController.updateWorkAccident);
router.delete('/api/work-accidents/:id', incidentsController.deleteWorkAccident);

router.get('/api/occupational-diseases', incidentsController.getOccupationalDiseases);
router.get('/api/occupational-diseases/recent', incidentsController.getRecentOccupationalDiseases);
router.get('/api/occupational-diseases/risks', incidentsController.getOccupationalDiseaseRisks);
router.post('/api/occupational-diseases', incidentsController.createOccupationalDisease);
router.put('/api/occupational-diseases/:id', incidentsController.updateOccupationalDisease);
router.delete('/api/occupational-diseases/:id', incidentsController.deleteOccupationalDisease);

router.get('/api/infirmary-visits', incidentsController.getInfirmaryVisits);
router.post('/api/infirmary-visits', incidentsController.createInfirmaryVisit);
router.put('/api/infirmary-visits/:id', incidentsController.updateInfirmaryVisit);
router.delete('/api/infirmary-visits/:id', incidentsController.deleteInfirmaryVisit);

module.exports = router;
