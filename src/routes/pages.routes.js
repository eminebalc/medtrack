const express = require('express');
const path = require('path');

const router = express.Router();
const publicDir = path.join(__dirname, '../../public');

router.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'medtrack' });
});

router.get('/', (req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
});

router.get('/dashboard', (req, res) => {
    res.sendFile(path.join(publicDir, 'dashboard.html'));
});

router.get('/register', (req, res) => {
    res.sendFile(path.join(publicDir, 'register.html'));
});

router.get('/doctor-register', (req, res) => {
    res.sendFile(path.join(publicDir, 'doctor-register.html'));
});

module.exports = router;
