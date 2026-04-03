const express = require('express');
const router = express.Router();
const { listar, crear, eliminar } = require('../controllers/userController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.get('/',     requireAdmin, listar);
router.post('/',    crear);
router.delete('/:id', requireAdmin, eliminar);

module.exports = router;