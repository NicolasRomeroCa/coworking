const Reservation = require('../models/Reservation');

// GET /api/reservations
async function listar(req, res) {
  try {
    const { desde, hasta, tipo } = req.query;
    const filtro = {};
    if (req.user.rol !== 'ADMIN') filtro.doc = req.user.doc;
    if (desde) filtro.fecha = { $gte: desde };
    if (hasta) filtro.fecha = { ...filtro.fecha, $lte: hasta };
    if (tipo) filtro.tipo = tipo;
    const reservas = await Reservation.find(filtro).sort({ fecha: 1, hora: 1 });
    res.json(reservas);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener reservas' });
  }
}

// POST /api/reservations
async function crear(req, res) {
  const { fecha, hora, duracion, tipo, tipoNombre, espacio } = req.body;
  try {
    // Validar hora pasada si la reserva es para hoy
    const hoy = new Date().toISOString().split('T')[0];
    if (fecha === hoy) {
      const ahora = new Date();
      const [horaRes, minRes] = hora.split(':').map(Number);
      const minutosReserva = horaRes * 60 + minRes;
      const minutosActual  = ahora.getHours() * 60 + ahora.getMinutes();

      if (minutosReserva <= minutosActual) {
        return res.status(400).json({
          error: `La hora ${hora} ya pasó. Selecciona una hora posterior a las ${String(ahora.getHours()).padStart(2,'0')}:${String(ahora.getMinutes()).padStart(2,'0')}.`
        });
      }
    }

    // Verificar disponibilidad
    const conflicto = await Reservation.findOne({
      fecha, espacio, tipo, checkout: false
    });
    if (conflicto) {
      return res.status(409).json({ error: `${espacio} ya está reservado para el ${fecha}` });
    }

    const reserva = await Reservation.create({
      fecha, hora, duracion, tipo, tipoNombre, espacio,
      usuario: req.user.nombre,
      area:    req.user.area,
      doc:     req.user.doc,
      usuarioId: req.user.id
    });
    res.status(201).json(reserva);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear reserva' });
  }
}

// DELETE /api/reservations/:id
async function cancelar(req, res) {
  try {
    const reserva = await Reservation.findById(req.params.id);
    if (!reserva) return res.status(404).json({ error: 'Reserva no encontrada' });
    if (req.user.rol !== 'ADMIN' && reserva.doc !== req.user.doc) {
      return res.status(403).json({ error: 'Sin permiso para cancelar esta reserva' });
    }
    await Reservation.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Error al cancelar reserva' });
  }
}

// PATCH /api/reservations/:id/checkin
async function checkin(req, res) {
  try {
    const hora = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    const reserva = await Reservation.findByIdAndUpdate(
      req.params.id,
      { checkin: true, ciHora: hora },
      { new: true }
    );
    res.json(reserva);
  } catch (err) {
    res.status(500).json({ error: 'Error al hacer check-in' });
  }
}

// PATCH /api/reservations/:id/checkout
async function checkout(req, res) {
  try {
    const hora = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    const reserva = await Reservation.findByIdAndUpdate(
      req.params.id,
      { checkout: true, coHora: hora },
      { new: true }
    );
    res.json(reserva);
  } catch (err) {
    res.status(500).json({ error: 'Error al hacer check-out' });
  }
}

module.exports = { listar, crear, cancelar, checkin, checkout };