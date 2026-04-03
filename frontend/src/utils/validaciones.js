export function validarFormUsuario(form, confirmar = null) {
  if (!form.nombres || !form.apellidos || !form.doc || !form.area || !form.login || !form.pass) {
    return 'Por favor completa todos los campos obligatorios (*)'
  }

  // Email obligatorio
  if (!form.email) {
    return 'El correo electrónico es obligatorio'
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(form.email)) {
    return 'El correo electrónico no es válido. Ej: nombre@dominio.com'
  }

  // Teléfono obligatorio
  if (!form.telefono) {
    return 'El teléfono es obligatorio'
  }
  const telRegex = /^3[0-9]{9}$/
  if (!telRegex.test(form.telefono)) {
    return 'El teléfono debe empezar por 3 y tener exactamente 10 dígitos. Ej: 3001234567'
  }

  // Contraseñas
  if (confirmar !== null) {
    if (form.pass !== confirmar) {
      return 'Las contraseñas no coinciden'
    }
    if (form.pass.length < 6) {
      return 'La contraseña debe tener mínimo 6 caracteres'
    }
  }

  return null
}