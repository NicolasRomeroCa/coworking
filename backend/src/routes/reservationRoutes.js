const express = require('express');
const router = express.Router();
const { listar, crear, cancelar, checkin, checkout } = require('../controllers/reservationController');
const { requireAuth } = require('../middleware/auth');

router.get('/',                    requireAuth, listar);
router.post('/',                   requireAuth, crear);
router.delete('/:id',              requireAuth, cancelar);
router.patch('/:id/checkin',       requireAuth, checkin);
router.patch('/:id/checkout',      requireAuth, checkout);

module.exports = router;