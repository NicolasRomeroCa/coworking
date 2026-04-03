const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
  nombres:   { type: String, required: true },
  apellidos: { type: String, required: true },
  tipoDoc:   { type: String, enum: ['CC', 'CE', 'TI', 'PP', 'NIT'] },
  doc:       { type: Number, required: true, unique: true },
  area:      { type: String, required: true },
  cargo:     { type: String },
  email: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        if (!v) return true // opcional
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
      },
      message: 'El correo electrónico no es válido'
    }
  },
  telefono: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        if (!v) return true // opcional
        return /^3[0-9]{9}$/.test(v)
      },
      message: 'El teléfono debe empezar por 3 y tener 10 dígitos'
    }
  },
  login: { type: String, required: true, unique: true },
  pass:  { type: String, required: true },
}, { timestamps: true });

UserSchema.pre('save', async function() {
  if (!this.isModified('pass')) return;
  this.pass = await bcrypt.hash(this.pass, 10);
});

UserSchema.methods.verificarPass = function(pass) {
  return bcrypt.compare(pass, this.pass);
};

module.exports = mongoose.model('User', UserSchema);