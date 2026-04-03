const twilio = require('twilio');

console.log('TWILIO_SID:', process.env.TWILIO_ACCOUNT_SID ? '✅ cargado' : '❌ vacío')
console.log('TWILIO_TOKEN:', process.env.TWILIO_AUTH_TOKEN ? '✅ cargado' : '❌ vacío')
console.log('TWILIO_VERIFY_SID:', process.env.TWILIO_VERIFY_SID ? '✅ cargado' : '❌ vacío')

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

async function enviarCodigoSMS(telefono) {
  await client.verify.v2
    .services(process.env.TWILIO_VERIFY_SID)
    .verifications.create({
      to: `+57${telefono}`,
      channel: 'sms'
    });
}

async function verificarCodigoSMS(telefono, codigo) {
  const result = await client.verify.v2
    .services(process.env.TWILIO_VERIFY_SID)
    .verificationChecks.create({
      to: `+57${telefono}`,
      code: codigo
    });
  return result.status === 'approved';
}

module.exports = { enviarCodigoSMS, verificarCodigoSMS };