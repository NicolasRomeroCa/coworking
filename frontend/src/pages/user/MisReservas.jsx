import { useState, useEffect } from 'react'
import AppShell from '../../components/layout/AppShell'
import api from '../../api/config'

export default function MisReservas() {
  const [reservas, setReservas]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState('')
  const [success, setSuccess]         = useState('')
  const [modalId, setModalId]         = useState(null)
  const [modalReserva, setModalReserva] = useState(null)

  useEffect(() => { cargar() }, [])

  async function cargar() {
    try {
      const { data } = await api.get('/reservations')
      setReservas(data)
    } catch {
      setError('Error al cargar reservas')
    } finally {
      setLoading(false)
    }
  }

  function abrirModal(r) {
    setModalId(r._id)
    setModalReserva(r)
  }

  function cerrarModal() {
    setModalId(null)
    setModalReserva(null)
  }

  async function confirmarCancelar() {
    try {
      await api.delete(`/reservations/${modalId}`)
      setSuccess('✅ Reserva cancelada exitosamente')
      cerrarModal()
      cargar()
    } catch {
      setError('Error al cancelar la reserva')
      cerrarModal()
    }
  }

  function estadoBadge(r) {
    const hoy = new Date().toISOString().split('T')[0]
    if (r.checkout)      return { label: 'Completada', cls: 'bg-gray-100 text-gray-600' }
    if (r.checkin)       return { label: 'En curso',   cls: 'bg-teal-100 text-teal-700' }
    if (r.fecha === hoy) return { label: 'Hoy',        cls: 'bg-red-100 text-red-600' }
    if (r.fecha > hoy)   return { label: 'Programada', cls: 'bg-amber-100 text-amber-700' }
    return               { label: 'Sin check-in',      cls: 'bg-gray-100 text-gray-500' }
  }

  const iconos = { oficina: '🏢', parqueadero: '🅿️', sala: '🤝' }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">📋 Mis reservas</h1>
        <p className="text-sm text-gray-500 mt-1">Historial de tus reservas</p>
      </div>

      {error   && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-4">{error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-2 rounded-lg mb-4">{success}</div>}

      {loading ? (
        <div className="text-center text-gray-400 py-8">Cargando...</div>
      ) : reservas.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-gray-500">No tienes reservas aún</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reservas.map(r => {
            const est = estadoBadge(r)
            return (
              <div key={r._id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-50 border border-green-200 flex items-center justify-center text-xl flex-shrink-0">
                    {iconos[r.tipo]}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{r.tipoNombre} — {r.espacio}</div>
                    <div className="text-sm text-gray-500 mt-0.5">{r.fecha} · {r.hora} · {r.duracion}</div>
                    {r.ciHora && (
                      <div className="text-xs text-teal-600 mt-0.5">
                        Check-in: {r.ciHora} {r.coHora ? `· Check-out: ${r.coHora}` : ''}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${est.cls}`}>{est.label}</span>
                  {!r.checkout && (
                    <button onClick={() => abrirModal(r)}
                      className="text-xs bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors">
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal de confirmación */}
      {modalId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="text-4xl text-center mb-3">🗑️</div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-1">
              ¿Cancelar reserva?
            </h3>
            <p className="text-sm text-gray-500 text-center mb-1">
              {modalReserva?.tipoNombre} — {modalReserva?.espacio}
            </p>
            <p className="text-sm text-gray-500 text-center mb-6">
              {modalReserva?.fecha} · {modalReserva?.hora}
            </p>
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 mb-6 text-center">
              <p className="text-xs text-red-600 font-medium">Esta acción no se puede deshacer</p>
            </div>
            <div className="flex gap-3">
              <button onClick={cerrarModal}
                className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-lg hover:bg-gray-50 transition-colors">
                Mantener
              </button>
              <button onClick={confirmarCancelar}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg transition-colors">
                Sí, cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}