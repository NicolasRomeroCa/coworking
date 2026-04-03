const express = require('express');
const router  = express.Router();
const { getReportes } = require('../controllers/reportController');
const { requireAdmin } = require('../middleware/auth');

router.get('/', requireAdmin, getReportes);

module.exports = router;