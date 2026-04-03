import { useState, useEffect } from 'react'
import AppShell from '../../components/layout/AppShell'
import api from '../../api/config'

export default function NuevaReserva() {
  const [paso, setPaso] = useState(1)
  const [espacios, setEspacios] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({
    tipo: '', tipoNombre: '', espacio: '',
    fecha: '', hora: '', duracion: '1 hora'
  })

  const horas = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00', '18:00']

  const tipos = [
    { key: 'oficina', nombre: 'Oficina', icon: '🏢', desc: 'Espacio de trabajo individual' },
    { key: 'parqueadero', nombre: 'Parqueadero', icon: '🅿️', desc: 'Puesto de parqueo' },
    { key: 'sala', nombre: 'Sala de juntas', icon: '🤝', desc: 'Sala para reuniones' },
  ]

  async function cargarEspacios(tipo, fecha) {
    if (!tipo || !fecha) return
    try {
      const { data } = await api.get(`/spaces/availability?tipo=${tipo}&fecha=${fecha}`)
      setEspacios(data)
    } catch {
      setError('Error al cargar disponibilidad')
    }
  }

  function seleccionarTipo(t) {
    setForm({ ...form, tipo: t.key, tipoNombre: t.nombre, espacio: '' })
    setEspacios([])
  }

  function seleccionarFecha(fecha) {
    setForm({ ...form, fecha, espacio: '' })
    if (form.tipo) cargarEspacios(form.tipo, fecha)
  }

  function seleccionarEspacio(nombre) {
    setForm({ ...form, espacio: nombre })
  }

  async function confirmar() {
    setError('')

    if (!form.tipo || !form.espacio || !form.fecha || !form.hora) {
      setError('Completa todos los campos')
      return
    }

    // Validar que la hora no sea pasada si la fecha es hoy
    const hoy = new Date().toISOString().split('T')[0]
    if (form.fecha === hoy) {
      const ahora = new Date()
      const [horaRes, minRes] = form.hora.split(':').map(Number)
      const minutosReserva = horaRes * 60 + minRes
      const minutosActual = ahora.getHours() * 60 + ahora.getMinutes()

      if (minutosReserva <= minutosActual) {
        setError(`⚠️ La hora ${form.hora} ya pasó. Selecciona una hora posterior a las ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}.`)
        return
      }
    }

    try {
      await api.post('/reservations', form)
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear reserva')
    }
  }

  if (success) return (
    <AppShell>
      <div className="max-w-md mx-auto mt-16 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Reserva confirmada!</h2>
        <p className="text-gray-500 mb-2">{form.tipoNombre} <strong>{form.espacio}</strong></p>
        <p className="text-gray-500 mb-6">{form.fecha} · {form.hora} · {form.duracion}</p>
        <button onClick={() => { setSuccess(false); setPaso(1); setForm({ tipo: '', tipoNombre: '', espacio: '', fecha: '', hora: '', duracion: '1 hora' }) }}
          className="bg-green-700 hover:bg-green-800 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors">
          Regresar
        </button>
      </div>
    </AppShell>
  )

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">➕ Nueva reserva</h1>
          <p className="text-sm text-gray-500 mt-1">Reserva tu espacio de trabajo</p>
        </div>

        {/* Pasos */}
        <div className="flex items-center gap-2 mb-6">
          {['Tipo', 'Fecha y espacio', 'Confirmar'].map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${paso > i + 1 ? 'bg-green-700 text-white' :
                  paso === i + 1 ? 'border-2 border-green-700 text-green-700' :
                    'border-2 border-gray-200 text-gray-400'
                }`}>{paso > i + 1 ? '✓' : i + 1}</div>
              <span className={`text-sm font-medium ${paso === i + 1 ? 'text-gray-900' : 'text-gray-400'}`}>{label}</span>
              {i < 2 && <div className="w-8 h-px bg-gray-200 mx-1" />}
            </div>
          ))}
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-4">{error}</div>}

        {/* Paso 1 — Tipo */}
        {paso === 1 && (
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-4">¿Qué tipo de espacio necesitas?</h2>
            <div className="grid grid-cols-3 gap-3">
              {tipos.map(t => (
                <button key={t.key} onClick={() => seleccionarTipo(t)}
                  className={`border-2 rounded-xl p-4 text-center transition-all ${form.tipo === t.key
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-green-400 hover:bg-green-50'
                    }`}>
                  <div className="text-3xl mb-2">{t.icon}</div>
                  <div className="font-bold text-sm text-gray-900">{t.nombre}</div>
                  <div className="text-xs text-gray-500 mt-1">{t.desc}</div>
                </button>
              ))}
            </div>
            <button onClick={() => { if (!form.tipo) { setError('Selecciona un tipo'); return } setError(''); setPaso(2) }}
              className="mt-5 w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-2.5 rounded-lg transition-colors">
              Siguiente →
            </button>
          </div>
        )}

        {/* Paso 2 — Fecha y espacio */}
        {paso === 2 && (
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Selecciona fecha y espacio</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Fecha</label>
                <input type="date" value={form.fecha}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => seleccionarFecha(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Hora</label>
                <select value={form.hora} onChange={e => setForm({ ...form, hora: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                  <option value="">Seleccionar</option>
                  {horas.map(h => {
                    const hoy = new Date().toISOString().split('T')[0]
                    const esHoy = form.fecha === hoy
                    if (esHoy) {
                      const ahora = new Date()
                      const [horaH, minH] = h.split(':').map(Number)
                      const minutosH = horaH * 60 + minH
                      const minutosActual = ahora.getHours() * 60 + ahora.getMinutes()
                      const pasada = minutosH <= minutosActual
                      return (
                        <option key={h} value={h} disabled={pasada}>
                          {h}{pasada ? ' — no disponible' : ''}
                        </option>
                      )
                    }
                    return <option key={h} value={h}>{h}</option>
                  })}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Duración</label>
                <select value={form.duracion} onChange={e => setForm({ ...form, duracion: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                  <option>1 hora</option>
                  <option>2 horas</option>
                  <option>4 horas</option>
                  <option>Día completo</option>
                </select>
              </div>
            </div>

            {/* Espacios disponibles */}
            {espacios.length > 0 && (
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Espacio disponible</label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {espacios.map(e => (
                    <button key={e.nombre} disabled={!e.disponible}
                      onClick={() => e.disponible && seleccionarEspacio(e.nombre)}
                      className={`border-2 rounded-lg p-2.5 text-center text-sm font-bold transition-all ${!e.disponible ? 'opacity-40 cursor-not-allowed bg-gray-50 border-gray-200' :
                          form.espacio === e.nombre ? 'border-green-600 bg-green-50 text-green-800' :
                            'border-gray-200 hover:border-green-400 hover:bg-green-50'
                        }`}>
                      {e.nombre}
                      {!e.disponible && <div className="text-xs font-normal text-gray-400">Ocupado</div>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 mt-5">
              <button onClick={() => setPaso(1)}
                className="flex-1 border border-gray-200 text-gray-500 font-semibold py-2.5 rounded-lg hover:bg-gray-50 transition-colors">
                ← Atrás
              </button>
              <button onClick={() => { if (!form.espacio || !form.fecha || !form.hora) { setError('Completa todos los campos'); return } setError(''); setPaso(3) }}
                className="flex-2 flex-1 bg-green-700 hover:bg-green-800 text-white font-semibold py-2.5 rounded-lg transition-colors">
                Siguiente →
              </button>
            </div>
          </div>
        )}

        {/* Paso 3 — Confirmar */}
        {paso === 3 && (
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Confirma tu reserva</h2>
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-5">
              {[
                ['Tipo', form.tipoNombre],
                ['Espacio', form.espacio],
                ['Fecha', form.fecha],
                ['Hora', form.hora],
                ['Duración', form.duracion],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2 border-b border-green-100 last:border-0 text-sm">
                  <span className="text-green-700 font-medium">{k}</span>
                  <span className="font-bold text-green-900">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setPaso(2)}
                className="flex-1 border border-gray-200 text-gray-500 font-semibold py-2.5 rounded-lg hover:bg-gray-50 transition-colors">
                ← Atrás
              </button>
              <button onClick={confirmar}
                className="flex-1 bg-green-700 hover:bg-green-800 text-white font-semibold py-2.5 rounded-lg transition-colors">
                ✅ Confirmar reserva
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}