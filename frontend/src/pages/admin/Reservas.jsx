import { useState, useEffect } from 'react'
import AppShell from '../../components/layout/AppShell'
import api from '../../api/config'

export default function Reservas() {
  const [reservas, setReservas]         = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState('')
  const [filtros, setFiltros]           = useState({ desde: '', hasta: '', tipo: '' })
  const [modalId, setModalId]           = useState(null)
  const [modalReserva, setModalReserva] = useState(null)

  useEffect(() => { cargar() }, [])

  async function cargar(filtrosActuales) {
    setLoading(true)
    setError('')
    try {
      const f = filtrosActuales || filtros
      const params = new URLSearchParams(
        Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''))
      ).toString()
      const { data } = await api.get(`/reservations?${params}`)
      setReservas(data)
    } catch {
      setError('Error al cargar reservas')
    } finally {
      setLoading(false)
    }
  }

  function handleLimpiar() {
    const limpio = { desde: '', hasta: '', tipo: '' }
    setFiltros(limpio)
    cargar(limpio)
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
      cerrarModal()
      cargar()
    } catch {
      setError('Error al cancelar reserva')
      cerrarModal()
    }
  }

  function estadoBadge(r) {
    const hoy = new Date().toISOString().split('T')[0]
    if (r.checkout)      return { label: 'Completada',  cls: 'bg-gray-100 text-gray-600' }
    if (r.checkin)       return { label: 'En curso',    cls: 'bg-teal-100 text-teal-700' }
    if (r.fecha === hoy) return { label: 'Activa hoy',  cls: 'bg-red-100 text-red-600' }
    if (r.fecha > hoy)   return { label: 'Programada',  cls: 'bg-amber-100 text-amber-700' }
    return               { label: 'Sin check-in',       cls: 'bg-gray-100 text-gray-500' }
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">📅 Reservas</h1>
        <p className="text-sm text-gray-500 mt-1">Todas las reservas del sistema</p>
      </div>

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5 flex flex-wrap gap-4 items-end">
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Desde</label>
          <input type="date" value={filtros.desde}
            onChange={e => setFiltros({ ...filtros, desde: e.target.value })}
            className="mt-1 block px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Hasta</label>
          <input type="date" value={filtros.hasta}
            onChange={e => setFiltros({ ...filtros, hasta: e.target.value })}
            className="mt-1 block px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tipo</label>
          <select value={filtros.tipo}
            onChange={e => setFiltros({ ...filtros, tipo: e.target.value })}
            className="mt-1 block px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">Todos</option>
            <option value="oficina">Oficina</option>
            <option value="parqueadero">Parqueadero</option>
            <option value="sala">Sala</option>
          </select>
        </div>
        <button onClick={() => cargar()}
          className="bg-green-700 hover:bg-green-800 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors">
          Filtrar
        </button>
        <button onClick={handleLimpiar}
          className="border border-gray-200 text-gray-500 hover:bg-gray-50 font-medium px-5 py-2 rounded-lg text-sm transition-colors">
          Limpiar
        </button>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-4">{error}</div>}

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Listado de reservas</h2>
          <span className="text-xs bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded-full">{reservas.length}</span>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-400">Cargando...</div>
        ) : reservas.length === 0 ? (
          <div className="p-8 text-center text-gray-400">Sin reservas para los filtros aplicados</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">Fecha</th>
                  <th className="px-4 py-3 text-left">Usuario</th>
                  <th className="px-4 py-3 text-left">Tipo</th>
                  <th className="px-4 py-3 text-left">Espacio</th>
                  <th className="px-4 py-3 text-left">Hora</th>
                  <th className="px-4 py-3 text-left">Check-in</th>
                  <th className="px-4 py-3 text-left">Check-out</th>
                  <th className="px-4 py-3 text-left">Estado</th>
                  <th className="px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {reservas.map(r => {
                  const est = estadoBadge(r)
                  return (
                    <tr key={r._id} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{r.fecha}</td>
                      <td className="px-4 py-3 text-gray-600">{r.usuario}</td>
                      <td className="px-4 py-3 text-gray-600">{r.tipoNombre}</td>
                      <td className="px-4 py-3 text-gray-600">{r.espacio}</td>
                      <td className="px-4 py-3 text-gray-600">{r.hora}</td>
                      <td className="px-4 py-3">
                        {r.ciHora
                          ? <span className="bg-teal-100 text-teal-700 text-xs font-bold px-2 py-1 rounded-full">{r.ciHora}</span>
                          : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        {r.coHora
                          ? <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-full">{r.coHora}</span>
                          : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${est.cls}`}>{est.label}</span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => abrirModal(r)}
                          className="text-xs bg-red-50 text-red-600 border border-red-200 px-3 py-1 rounded-lg hover:bg-red-100">
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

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
            <p className="text-sm text-gray-500 text-center mb-1">
              {modalReserva?.usuario}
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