import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Topbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-3 sticky top-0 z-50">
      <span className="font-serif text-lg font-bold text-gray-900">
        Core<span className="text-green-700">Space</span>
      </span>
      <span className={`text-xs font-bold px-2 py-1 rounded-full ${
        user?.rol === 'ADMIN' 
          ? 'bg-amber-100 text-amber-700' 
          : 'bg-blue-100 text-blue-700'
      }`}>
        {user?.rol === 'ADMIN' ? 'Administrador' : 'Usuario'}
      </span>
      <div className="ml-auto flex items-center gap-3">
        <span className="text-sm text-gray-500">{user?.nombre}</span>
        <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white text-xs font-bold">
          {user?.nombre?.charAt(0)}
        </div>
        <button
          onClick={handleLogout}
          className="text-sm px-3 py-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50"
        >
          Salir
        </button>
      </div>
    </div>
  )
}