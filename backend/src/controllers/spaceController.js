const Space = require('../models/Space');
const Reservation = require('../models/Reservation');

// GET /api/spaces — listar todos
async function listar(req, res) {
  try {
    const espacios = await Space.find({ activo: true });
    res.json(espacios);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener espacios' });
  }
}

// GET /api/spaces/availability?fecha=&tipo=
async function disponibilidad(req, res) {
  const { fecha, tipo } = req.query;
  if (!fecha || !tipo) {
    return res.status(400).json({ error: 'fecha y tipo son requeridos' });
  }
  try {
    const todos = await Space.find({ tipo, activo: true });

    // Un espacio NO está disponible si tiene alguna reserva
    // en la fecha consultada O en fechas futuras sin checkout
    const hoy = new Date().toISOString().split('T')[0];

    const ocupados = await Reservation.find({
      tipo,
      checkout: false,
      fecha: { $gte: fecha } // reservas desde la fecha consultada en adelante
    }).select('espacio');

    const nombresOcupados = [...new Set(ocupados.map(r => r.espacio))];

    const resultado = todos.map(e => ({
      nombre:     e.nombre,
      tipo:       e.tipo,
      disponible: !nombresOcupados.includes(e.nombre)
    }));

    res.json(resultado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar disponibilidad' });
  }
}

// POST /api/spaces — crear espacio (solo admin)
async function crear(req, res) {
  const { tipo, nombre } = req.body;
  if (!tipo || !nombre) {
    return res.status(400).json({ error: 'tipo y nombre son requeridos' });
  }
  try {
    const espacio = await Space.create({ tipo, nombre });
    res.status(201).json(espacio);
  } catch (err) {
    res.status(500).json({ error: 'Error al crear espacio' });
  }
}

// DELETE /api/spaces/:id — eliminar espacio (solo admin)
async function eliminar(req, res) {
  try {
    await Space.findByIdAndUpdate(req.params.id, { activo: false });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar espacio' });
  }
}

module.exports = { listar, disponibilidad, crear, eliminar };