const codigos = new Map();

function generarCodigo() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function guardarCodigo(identificador, codigo) {
  codigos.set(identificador, {
    codigo,
    expira: Date.now() + 5 * 60 * 1000 // 5 minutos
  });
}

function verificarCodigo(identificador, codigo) {
  const entry = codigos.get(identificador);
  if (!entry) return { valido: false, mensaje: 'Código no encontrado o ya usado' };
  if (Date.now() > entry.expira) {
    codigos.delete(identificador);
    return { valido: false, mensaje: 'El código ha expirado' };
  }
  if (entry.codigo !== codigo) {
    return { valido: false, mensaje: 'Código incorrecto' };
  }
  codigos.delete(identificador);
  return { valido: true };
}

module.exports = { generarCodigo, guardarCodigo, verificarCodigo };