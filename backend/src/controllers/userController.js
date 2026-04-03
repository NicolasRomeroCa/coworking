const User = require('../models/User');

// GET /api/users — listar todos (solo admin)
async function listar(req, res) {
  try {
    const usuarios = await User.find().select('-pass');
    res.json(usuarios);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
}

// POST /api/users — crear usuario
async function crear(req, res) {
  const { nombres, apellidos, tipoDoc, doc, area, cargo, email, telefono, login, pass } = req.body;

  if (!nombres || !apellidos || !doc || !area || !login || !pass) {
    return res.status(400).json({ error: 'Completa todos los campos obligatorios' });
  }

  try {
    const existe = await User.findOne({ $or: [{ doc }, { login }] });
    if (existe) {
      return res.status(409).json({ error: 'Ya existe un usuario con ese documento o login' });
    }

    const usuario = await User.create({
      nombres, apellidos, tipoDoc, doc, area,
      cargo, email, telefono, login, pass
    });

    res.status(201).json({
      id:       usuario._id,
      login:    usuario.login,
      nombres:  usuario.nombres,
      tipoDoc:  usuario.tipoDoc,
      telefono: usuario.telefono
    });
  } catch (err) {
    console.error('Error crear usuario:', err.message);
    res.status(500).json({ error: err.message });
  }
}
// DELETE /api/users/:id — eliminar usuario (solo admin)
async function eliminar(req, res) {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
}

module.exports = { listar, crear, eliminar };