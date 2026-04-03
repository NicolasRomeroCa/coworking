const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generarCodigo, guardarCodigo, verificarCodigo } = require('../config/codigos');
const { enviarCodigoEmail } = require('../config/mailer');
const { enviarCodigoSMS, verificarCodigoSMS } = require('../config/sms');

function generarToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h'
  });
}

// PASO 1 — Verificar credenciales y enviar código
async function login(req, res) {
  const { login, pass, rol, metodo } = req.body;
  if (!login || !pass) {
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  }
  if (!metodo || !['email', 'sms'].includes(metodo)) {
    return res.status(400).json({ error: 'Selecciona un método de verificación' });
  }

  try {
    // Login admin
    if (login === process.env.ADMIN_LOGIN && pass === process.env.ADMIN_PASS) {
      const codigo = generarCodigo();
      guardarCodigo(`admin_${login}`, codigo);

      if (metodo === 'email') {
        if (!process.env.ADMIN_EMAIL) {
          return res.status(400).json({ error: 'El admin no tiene email configurado en .env' });
        }
        await enviarCodigoEmail(process.env.ADMIN_EMAIL, codigo, 'Administrador');
        return res.json({ paso: 2, metodo, destino: enmascararEmail(process.env.ADMIN_EMAIL) });
      } else {
        if (!process.env.ADMIN_PHONE) {
          return res.status(400).json({ error: 'El admin no tiene teléfono configurado' });
        }
        await enviarCodigoSMS(process.env.ADMIN_PHONE);
        return res.json({ paso: 2, metodo, destino: enmascararTel(process.env.ADMIN_PHONE) });
      }
    }

    // Login usuario normal
    const usuario = await User.findOne({ login });
    if (!usuario) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });

    const valido = await usuario.verificarPass(pass);
    if (!valido) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });

    const codigo = generarCodigo();
    guardarCodigo(`user_${login}`, codigo);

    if (metodo === 'email') {
      if (!usuario.email) return res.status(400).json({ error: 'Este usuario no tiene email registrado' });
      await enviarCodigoEmail(usuario.email, codigo, usuario.nombres);
      return res.json({ paso: 2, metodo, destino: enmascararEmail(usuario.email) });
    } else {
      if (!usuario.telefono) return res.status(400).json({ error: 'Este usuario no tiene teléfono registrado' });
      await enviarCodigoSMS(usuario.telefono);
      return res.json({ paso: 2, metodo, destino: enmascararTel(usuario.telefono) });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

// PASO 2 — Verificar código y emitir JWT
async function verificar(req, res) {
  const { login, codigo, metodo } = req.body;
  if (!login || !codigo) {
    return res.status(400).json({ error: 'Login y código requeridos' });
  }

  try {
    // Verificar admin
    if (login === process.env.ADMIN_LOGIN) {
      if (metodo === 'sms') {
        const valido = await verificarCodigoSMS(process.env.ADMIN_PHONE, codigo)
        if (!valido) return res.status(401).json({ error: 'Código incorrecto o expirado' })
      } else {
        const result = verificarCodigo(`admin_${login}`, codigo)
        if (!result.valido) return res.status(401).json({ error: result.mensaje })
      }
      const token = generarToken({ id: 'admin', login, rol: 'ADMIN', nombre: 'Administrador' })
      return res.json({ token, user: { id: 'admin', login, rol: 'ADMIN', nombre: 'Administrador' } })
    }

    // Verificar usuario normal
    const usuario = await User.findOne({ login })
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' })

    if (metodo === 'sms') {
      const valido = await verificarCodigoSMS(usuario.telefono, codigo)
      if (!valido) return res.status(401).json({ error: 'Código incorrecto o expirado' })
    } else {
      const result = verificarCodigo(`user_${login}`, codigo)
      if (!result.valido) return res.status(401).json({ error: result.mensaje })
    }

    const token = generarToken({
      id: usuario._id,
      login: usuario.login,
      rol: 'USER',
      nombre: `${usuario.nombres} ${usuario.apellidos}`,
      doc: usuario.doc,
      area: usuario.area
    })

    res.json({
      token,
      user: {
        id: usuario._id,
        login: usuario.login,
        rol: 'USER',
        nombre: `${usuario.nombres} ${usuario.apellidos}`,
        doc: usuario.doc,
        area: usuario.area,
        email: usuario.email
      }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
}
// Helpers para enmascarar datos
function enmascararEmail(email) {
  const [user, domain] = email.split('@');
  return user.substring(0, 2) + '***@' + domain;
}

function enmascararTel(tel) {
  return '******' + tel.slice(-4);
}

module.exports = { login, verificar };