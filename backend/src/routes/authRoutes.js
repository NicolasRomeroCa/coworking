const express = require('express');
const router = express.Router();
const { login, verificar } = require('../controllers/authController');

router.post('/login',    login);
router.post('/verificar', verificar);

module.exports = router;