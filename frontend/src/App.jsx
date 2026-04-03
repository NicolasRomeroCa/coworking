import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/admin/Dashboard'
import Usuarios from './pages/admin/Usuarios'
import Reservas from './pages/admin/Reservas'
import Espacios from './pages/admin/Espacios'
import NuevaReserva from './pages/user/NuevaReserva'
import MisReservas from './pages/user/MisReservas'
import Checkin from './pages/user/Checkin'
import Historial from './pages/user/Historial'
import Reportes from './pages/admin/Reportes'
import Register from './pages/Register'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" />
}

function App() {
  const { user, loading } = useAuth()

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <p className="text-gray-500">Cargando...</p>
    </div>
  )

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/usuarios" element={<PrivateRoute><Usuarios /></PrivateRoute>} />
      <Route path="/reservas" element={<PrivateRoute><Reservas /></PrivateRoute>} />
      <Route path="/espacios" element={<PrivateRoute><Espacios /></PrivateRoute>} />
      <Route path="/nueva-reserva" element={<PrivateRoute><NuevaReserva /></PrivateRoute>} />
      <Route path="/mis-reservas" element={<PrivateRoute><MisReservas /></PrivateRoute>} />
      <Route path="/checkin" element={<PrivateRoute><Checkin /></PrivateRoute>} />
      <Route path="/historial" element={<PrivateRoute><Historial /></PrivateRoute>} />
      <Route path="/reportes" element={<PrivateRoute><Reportes /></PrivateRoute>} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  )
}

export default App