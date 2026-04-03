import { useAuth } from '../../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

const menuAdmin = [
  { icon: '📊', label: 'Dashboard', path: '/dashboard' },
  { icon: '👥', label: 'Usuarios', path: '/usuarios' },
  { icon: '📅', label: 'Reservas', path: '/reservas' },
  { icon: '🏢', label: 'Espacios', path: '/espacios' },
  { icon: '📈', label: 'Reportes', path: '/reportes' },
]

const menuUser = [
  { icon: '🏠', label: 'Inicio', path: '/dashboard' },
  { icon: '➕', label: 'Nueva reserva', path: '/nueva-reserva' },
  { icon: '📋', label: 'Mis reservas', path: '/mis-reservas' },
  { icon: '✅', label: 'Check-in', path: '/checkin' },
  { icon: '🕓', label: 'Historial', path: '/historial' },
]

export default function Sidebar() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const menu = user?.rol === 'ADMIN' ? menuAdmin : menuUser

  return (
    <div className="w-52 bg-white border-r border-gray-200 p-3 flex-shrink-0 min-h-screen">
      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 mb-2 mt-1">
        {user?.rol === 'ADMIN' ? 'Administración' : 'Mi espacio'}
      </p>
      {menu.map(item => (
        <button
          key={item.path}
          onClick={() => navigate(item.path)}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium mb-1 transition-all ${location.pathname === item.path
              ? 'bg-green-50 text-green-800'
              : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
            }`}
        >
          <span className="text-base">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </div>
  )
}