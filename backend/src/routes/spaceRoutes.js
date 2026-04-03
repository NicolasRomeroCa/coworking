const express = require('express');
const router = express.Router();
const { listar, disponibilidad, crear, eliminar } = require('../controllers/spaceController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.get('/',               requireAuth,  listar);
router.get('/availability',   requireAuth,  disponibilidad);
router.post('/',              requireAdmin, crear);
router.delete('/:id',         requireAdmin, eliminar);

module.exports = router;