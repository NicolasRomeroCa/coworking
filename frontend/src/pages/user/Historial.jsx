import { useState, useEffect } from 'react'
import AppShell from '../../components/layout/AppShell'
import api from '../../api/config'

export default function Historial() {
  const [reservas, setReservas] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [filtro, setFiltro]     = useState('todas')

  useEffect(() => { cargar() }, [])

  async function cargar() {
    try {
      const { data } = await api.get('/reservations')
      setReservas(data)
    } catch {
      setError('Error al cargar historial')
    } finally {
      setLoading(false)
    }
  }

  function estadoBadge(r) {
    const hoy = new Date().toISOString().split('T')[0]
    if (r.checkout)      return { label: 'Completada',  cls: 'bg-gray-100 text-gray-500' }
    if (r.checkin)       return { label: 'En curso',    cls: 'bg-teal-100 text-teal-700' }
    if (r.fecha === hoy) return { label: 'Activa hoy',  cls: 'bg-red-100 text-red-600' }
    if (r.fecha > hoy)   return { label: 'Programada',  cls: 'bg-amber-100 text-amber-700' }
    return               { label: 'Sin check-in',       cls: 'bg-gray-100 text-gray-500' }
  }

  const iconos = { oficina: '🏢', parqueadero: '🅿️', sala: '🤝' }

  const filtradas = reservas.filter(r => {
    const hoy = new Date().toISOString().split('T')[0]
    if (filtro === 'completadas') return r.checkout
    if (filtro === 'activas')     return !r.checkout && r.fecha >= hoy
    if (filtro === 'pasadas')     return !r.checkout && r.fecha < hoy
    return true
  })

  const tabs = [
    { key: 'todas',       label: 'Todas',       count: reservas.length },
    { key: 'activas',     label: 'Activas',     count: reservas.filter(r => !r.checkout && r.fecha >= new Date().toISOString().split('T')[0]).length },
    { key: 'completadas', label: 'Completadas', count: reservas.filter(r => r.checkout).length },
    { key: 'pasadas',     label: 'Sin check-in', count: reservas.filter(r => !r.checkout && r.fecha < new Date().toISOString().split('T')[0]).length },
  ]

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">🕓 Historial</h1>
        <p className="text-sm text-gray-500 mt-1">Todas tus reservas registradas</p>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-4">{error}</div>}

      {/* Tabs de filtro */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setFiltro(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filtro === t.key
                ? 'bg-green-700 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-green-400'
            }`}>
            {t.label}
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
              filtro === t.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
            }`}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Cargando...</div>
        ) : filtradas.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-400">No hay reservas en esta categoría</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filtradas.map(r => {
              const est = estadoBadge(r)
              return (
                <div key={r._id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center text-lg flex-shrink-0">
                      {iconos[r.tipo]}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">
                        {r.tipoNombre} — {r.espacio}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {r.fecha} · {r.hora} · {r.duracion}
                      </div>
                      {r.ciHora && (
                        <div className="text-xs text-teal-600 mt-0.5">
                          Entrada: {r.ciHora} {r.coHora ? `· Salida: ${r.coHora}` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${est.cls}`}>
                    {est.label}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </AppShell>
  )
}