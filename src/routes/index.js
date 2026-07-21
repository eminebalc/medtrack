const express = require('express');
const pagesRoutes = require('./pages.routes');
const authRoutes = require('./auth.routes');

const router = express.Router();

router.use(pagesRoutes);
router.use(authRoutes);

module.exports = router;
