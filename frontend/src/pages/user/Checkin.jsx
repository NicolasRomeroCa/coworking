import { useState, useEffect } from 'react'
import AppShell from '../../components/layout/AppShell'
import api from '../../api/config'

export default function Checkin() {
  const [reservas, setReservas] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState('')

  useEffect(() => { cargar() }, [])

  async function cargar() {
    try {
      const hoy = new Date().toISOString().split('T')[0]
      const { data } = await api.get(`/reservations?desde=${hoy}&hasta=${hoy}`)
      setReservas(data)
    } catch {
      setError('Error al cargar reservas')
    } finally {
      setLoading(false)
    }
  }

  async function handleCheckin(id) {
    try {
      await api.patch(`/reservations/${id}/checkin`)
      setSuccess('✅ Check-in realizado exitosamente')
      cargar()
    } catch {
      setError('Error al hacer check-in')
    }
  }

  async function handleCheckout(id) {
    try {
      await api.patch(`/reservations/${id}/checkout`)
      setSuccess('✅ Check-out realizado exitosamente')
      cargar()
    } catch {
      setError('Error al hacer check-out')
    }
  }

  const iconos = { oficina: '🏢', parqueadero: '🅿️', sala: '🤝' }
  const hoy = new Date().toLocaleDateString('es-CO', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">✅ Check-in</h1>
        <p className="text-sm text-gray-500 mt-1 capitalize">{hoy}</p>
      </div>

      {error   && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-4">{error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-2 rounded-lg mb-4">{success}</div>}

      {loading ? (
        <div className="text-center text-gray-400 py-8">Cargando...</div>
      ) : reservas.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <div className="text-4xl mb-3">📅</div>
          <p className="text-gray-500">No tienes reservas para hoy</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reservas.map(r => (
            <div key={r._id} className={`bg-white border-2 rounded-xl p-4 transition-all ${
              r.checkout ? 'border-gray-200 opacity-60' :
              r.checkin  ? 'border-teal-400 bg-teal-50' :
                           'border-gray-200 hover:border-green-400'
            }`}>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-50 border border-green-200 flex items-center justify-center text-xl">
                    {iconos[r.tipo]}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{r.tipoNombre} — {r.espacio}</div>
                    <div className="text-sm text-gray-500">{r.hora} · {r.duracion}</div>
                    {r.ciHora && (
                      <div className="text-xs text-teal-600 mt-0.5">
                        Entrada: {r.ciHora} {r.coHora ? `· Salida: ${r.coHora}` : ''}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!r.checkin && !r.checkout && (
                    <button onClick={() => handleCheckin(r._id)}
                      className="bg-green-700 hover:bg-green-800 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
                      Check-in
                    </button>
                  )}
                  {r.checkin && !r.checkout && (
                    <button onClick={() => handleCheckout(r._id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
                      Check-out
                    </button>
                  )}
                  {r.checkout && (
                    <span className="bg-gray-100 text-gray-500 font-semibold px-4 py-2 rounded-lg text-sm">
                      Completada
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  )
}