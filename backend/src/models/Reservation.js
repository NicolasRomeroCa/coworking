const mongoose = require('mongoose');

const ReservaSchema = new mongoose.Schema({
  fecha:      { type: String, required: true },
  hora:       { type: String, required: true },
  duracion:   { type: String, required: true },
  tipo:       { type: String, enum: ['oficina', 'parqueadero', 'sala'], required: true },
  tipoNombre: { type: String, required: true },
  espacio:    { type: String, required: true },
  usuario:    { type: String, required: true },
  area:       { type: String, required: true },
  doc:        { type: String, required: true },
  checkin:    { type: Boolean, default: false },
  checkout:   { type: Boolean, default: false },
  ciHora:     { type: String },
  coHora:     { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Reserva', ReservaSchema);