import { useState, useEffect } from 'react'
import AppShell from '../../components/layout/AppShell'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/config'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [disponibilidad, setDisponibilidad] = useState({
    oficina: 0, parqueadero: 0, sala: 0
  })
  const [reservasHoy, setReservasHoy] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { cargar() }, [])
  async function cargar() {
    try {
      const hoy = new Date().toISOString().split('T')[0]

      // Cargar disponibilidad de cada tipo
      const [ofic, parq, sala] = await Promise.all([
        api.get(`/spaces/availability?tipo=oficina&fecha=${hoy}`),
        api.get(`/spaces/availability?tipo=parqueadero&fecha=${hoy}`),
        api.get(`/spaces/availability?tipo=sala&fecha=${hoy}`)
      ])

      setDisponibilidad({
        oficina: ofic.data.filter(e => e.disponible).length,
        parqueadero: parq.data.filter(e => e.disponible).length,
        sala: sala.data.filter(e => e.disponible).length,
      })

      // Si es usuario, cargar sus reservas de hoy
      if (user?.rol !== 'ADMIN') {
        const { data } = await api.get(`/reservations?desde=${hoy}&hasta=${hoy}`)
        setReservasHoy(data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const iconos = { oficina: '🏢', parqueadero: '🅿️', sala: '🤝' }
  const hoy = new Date().toLocaleDateString('es-CO', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">
          {user?.rol === 'ADMIN' ? '📊 Dashboard' : '🏠 Inicio'}
        </h1>
        <p className="text-sm text-gray-500 mt-1 capitalize">
          Bienvenido, {user?.nombre} · {hoy}
        </p>
      </div>

      {/* Disponibilidad hoy */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[
          { tipo: 'oficina', label: 'Oficinas disponibles' },
          { tipo: 'parqueadero', label: 'Parqueaderos disponibles' },
          { tipo: 'sala', label: 'Salas disponibles' },
        ].map(({ tipo, label }) => (
          <div key={tipo} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="text-2xl mb-1">{iconos[tipo]}</div>
            <div className="text-3xl font-bold text-gray-900">
              {loading ? '...' : disponibilidad[tipo]}
            </div>
            <div className="text-sm text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Reservas de hoy — solo usuario */}
      {user?.rol !== 'ADMIN' && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Tus reservas de hoy</h2>
          </div>
          {loading ? (
            <div className="p-8 text-center text-gray-400">Cargando...</div>
          ) : reservasHoy.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-400 mb-3">No tienes reservas para hoy</p>
              <button onClick={() => navigate('/nueva-reserva')}
                className="bg-green-700 hover:bg-green-800 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors">
                Reservar ahora
              </button>
            </div>
          ) : (
            <div className="p-4 space-y-2">
              {reservasHoy.map(r => (
                <div key={r._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{iconos[r.tipo]}</span>
                    <div>
                      <div className="font-medium text-sm text-gray-900">{r.tipoNombre} {r.espacio}</div>
                      <div className="text-xs text-gray-500">{r.hora} · {r.duracion}</div>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${r.checkout ? 'bg-gray-100 text-gray-500' :
                      r.checkin ? 'bg-teal-100 text-teal-700' :
                        'bg-amber-100 text-amber-700'
                    }`}>
                    {r.checkout ? 'Completada' : r.checkin ? 'En curso' : 'Pendiente'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Panel rápido — solo admin */}
      {user?.rol === 'ADMIN' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5 cursor-pointer hover:border-green-400 transition-colors"
            onClick={() => navigate('/usuarios')}>
            <div className="text-2xl mb-2">👥</div>
            <div className="font-semibold text-gray-900">Gestionar usuarios</div>
            <div className="text-sm text-gray-500 mt-1">Crear y administrar cuentas</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 cursor-pointer hover:border-green-400 transition-colors"
            onClick={() => navigate('/reservas')}>
            <div className="text-2xl mb-2">📅</div>
            <div className="font-semibold text-gray-900">Ver todas las reservas</div>
            <div className="text-sm text-gray-500 mt-1">Historial y gestión completa</div>
          </div>
        </div>
      )}
    </AppShell>
  )
}