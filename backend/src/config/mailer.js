const nodemailer = require('nodemailer');

console.log('EMAIL_USER:', process.env.EMAIL_USER)
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '✅ cargada' : '❌ vacía')

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function enviarCodigoEmail(email, codigo, nombre) {
  await transporter.sendMail({
    from: `"CoreSpace" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Tu código de verificación — CoreSpace',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px">
        <div style="background:#15803d;padding:20px 24px;border-radius:12px 12px 0 0">
          <h1 style="color:#fff;margin:0;font-size:20px">🏢 CoreSpace</h1>
        </div>
        <div style="background:#f9fafb;padding:24px;border-radius:0 0 12px 12px;border:1px solid #e5e7eb">
          <p style="color:#374151;font-size:15px">Hola <strong>${nombre}</strong>,</p>
          <p style="color:#374151;font-size:15px">Tu código de verificación es:</p>
          <div style="background:#fff;border:2px solid #15803d;border-radius:10px;padding:20px;text-align:center;margin:20px 0">
            <span style="font-size:36px;font-weight:700;letter-spacing:10px;color:#15803d">${codigo}</span>
          </div>
          <p style="color:#6b7280;font-size:13px">Este código expira en <strong>5 minutos</strong>.</p>
          <p style="color:#6b7280;font-size:13px">Si no solicitaste este código, ignora este mensaje.</p>
        </div>
      </div>
    `
  });
}

module.exports = { enviarCodigoEmail };