const mongoose = require('mongoose');

const EspacioSchema = new mongoose.Schema({
  tipo:    { type: String, enum: ['oficina', 'parqueadero', 'sala'], required: true },
  nombre:  { type: String, required: true, unique: true },
  activo:  { type: Boolean, default: true },
});

module.exports = mongoose.model('Espacio', EspacioSchema);