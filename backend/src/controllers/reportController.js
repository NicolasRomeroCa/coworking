const Reservation = require('../models/Reservation');
const User = require('../models/User');

async function getReportes(req, res) {
  const { desde, hasta } = req.query;

  try {
    const filtro = { checkout: true };
    if (desde) filtro.fecha = { $gte: desde };
    if (hasta) filtro.fecha = { ...filtro.fecha, $lte: hasta };

    const todasFiltro = {};
    if (desde) todasFiltro.fecha = { $gte: desde };
    if (hasta) todasFiltro.fecha = { ...todasFiltro.fecha, $lte: hasta };

    const todas = await Reservation.find(todasFiltro);
    const conCI = todas.filter(r => r.checkin);
    const conCO = todas.filter(r => r.checkout);

    // Por tipo de espacio
    const porTipo = ['oficina', 'parqueadero', 'sala'].map(tipo => {
      const sub = todas.filter(r => r.tipo === tipo);
      const ci  = sub.filter(r => r.checkin).length;
      return {
        tipo,
        total: sub.length,
        checkins: ci,
        tasa: sub.length > 0 ? Math.round(ci / sub.length * 100) : 0
      };
    });

    // Por área
    const areasMap = {};
    todas.forEach(r => {
      if (!areasMap[r.area]) areasMap[r.area] = { total: 0, checkins: 0 };
      areasMap[r.area].total++;
      if (r.checkin) areasMap[r.area].checkins++;
    });
    const porArea = Object.entries(areasMap)
      .map(([area, d]) => ({
        area,
        total: d.total,
        checkins: d.checkins,
        tasa: d.total > 0 ? Math.round(d.checkins / d.total * 100) : 0
      }))
      .sort((a, b) => b.total - a.total);

    // Espacios más usados
    const espaciosMap = {};
    todas.forEach(r => {
      if (!espaciosMap[r.espacio]) espaciosMap[r.espacio] = { nombre: r.espacio, tipo: r.tipoNombre, total: 0, checkins: 0 };
      espaciosMap[r.espacio].total++;
      if (r.checkin) espaciosMap[r.espacio].checkins++;
    });
    const topEspacios = Object.values(espaciosMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 8)
      .map(e => ({ ...e, tasa: e.total > 0 ? Math.round(e.checkins / e.total * 100) : 0 }));

    // Por usuario
    const usuariosMap = {};
    todas.forEach(r => {
      if (!usuariosMap[r.doc]) usuariosMap[r.doc] = { nombre: r.usuario, area: r.area, total: 0, checkins: 0 };
      usuariosMap[r.doc].total++;
      if (r.checkin) usuariosMap[r.doc].checkins++;
    });
    const porUsuario = Object.values(usuariosMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
      .map(u => ({ ...u, tasa: u.total > 0 ? Math.round(u.checkins / u.total * 100) : 0 }));

    // Por día de la semana
    const diasNombre = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const diasMap = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    todas.forEach(r => {
      const dia = new Date(r.fecha + 'T12:00:00').getDay();
      diasMap[dia]++;
    });
    const porDia = Object.entries(diasMap)
      .map(([dia, total]) => ({ dia: diasNombre[dia], total }))
      .filter(d => d.total > 0)
      .sort((a, b) => b.total - a.total);

    res.json({
      resumen: {
        total:    todas.length,
        conCI:    conCI.length,
        conCO:    conCO.length,
        sinCI:    todas.filter(r => !r.checkin).length,
        tasa:     todas.length > 0 ? Math.round(conCI.length / todas.length * 100) : 0
      },
      porTipo,
      porArea,
      topEspacios,
      porUsuario,
      porDia
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al generar reporte' });
  }
}

module.exports = { getReportes };