import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import InputPassword from '../components/ui/InputPassword'

export default function Login() {
  const { loginConCodigo } = useAuth()
  const navigate = useNavigate()
  const [rol, setRol] = useState('admin')
  const [paso, setPaso] = useState(1)
  const [loginVal, setLoginVal] = useState('')
  const [pass, setPass] = useState('')
  const [metodo, setMetodo] = useState('email')
  const [codigo, setCodigo] = useState('')
  const [destino, setDestino] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleCredenciales(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: loginVal, pass, rol, metodo })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setDestino(data.destino)
      setPaso(2)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleCodigo(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/verificar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: loginVal, codigo, metodo })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await loginConCodigo(data.token, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8">

        {/* Logo */}
        <div className="w-10 h-10 bg-green-700 rounded-xl flex items-center justify-center mb-4">
          <span className="text-white text-lg">🏢</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">CoreSpace</h1>
        <p className="text-gray-500 text-sm mb-6">Sistema de reservas corporativas</p>

        {/* PASO 1 — Credenciales */}
        {paso === 1 && (
          <>
            {/* Tabs de rol */}
            <div className="grid grid-cols-2 gap-1 bg-gray-100 p-1 rounded-lg mb-6">
              <button onClick={() => { setRol('admin'); setError('') }}
                className={`py-2 rounded-md text-sm font-medium transition-all ${rol === 'admin' ? 'bg-white shadow text-gray-900' : 'text-gray-500'
                  }`}>
                🔐 Administrador
              </button>
              <button onClick={() => { setRol('user'); setError('') }}
                className={`py-2 rounded-md text-sm font-medium transition-all ${rol === 'user' ? 'bg-white shadow text-gray-900' : 'text-gray-500'
                  }`}>
                👤 Usuario
              </button>
            </div>

            <form onSubmit={handleCredenciales} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Usuario</label>
                <input type="text" value={loginVal}
                  onChange={e => setLoginVal(e.target.value)}
                  placeholder="ej: juan.perez"
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Contraseña</label>
                <InputPassword
                  value={pass}
                  onChange={e => setPass(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              {/* Método de verificación */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Enviar código de verificación por
                </label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <button type="button" onClick={() => setMetodo('email')}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${metodo === 'email'
                      ? 'border-green-600 bg-green-50 text-green-800'
                      : 'border-gray-200 text-gray-500 hover:border-green-400'
                      }`}>
                    📧 Email
                  </button>
                  <button type="button" onClick={() => setMetodo('sms')}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${metodo === 'sms'
                      ? 'border-green-600 bg-green-50 text-green-800'
                      : 'border-gray-200 text-gray-500 hover:border-green-400'
                      }`}>
                    💬 SMS
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors">
                {loading ? 'Enviando código...' : 'Continuar'}
              </button>
            </form>

            {rol === 'user' && (
              <p className="text-center text-sm text-gray-500 mt-4">
                ¿No tienes cuenta?{' '}
                <button onClick={() => navigate('/register')}
                  className="text-green-700 font-semibold hover:underline">
                  Regístrate aquí
                </button>
              </p>
            )}
          </>
        )}

        {/* PASO 2 — Código de verificación */}
        {paso === 2 && (
          <>
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-5 text-center">
              <div className="text-2xl mb-2">{metodo === 'email' ? '📧' : '💬'}</div>
              <p className="text-sm font-semibold text-green-800">Código enviado</p>
              <p className="text-xs text-green-600 mt-1">
                {metodo === 'email' ? 'Revisa tu correo' : 'Revisa tus mensajes'} en
              </p>
              <p className="text-sm font-bold text-green-900 mt-1">{destino}</p>
              <p className="text-xs text-gray-500 mt-2">El código expira en 5 minutos</p>
            </div>

            <form onSubmit={handleCodigo} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Código de 6 dígitos
                </label>
                <input
                  type="text"
                  value={codigo}
                  onChange={e => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  className="mt-1 w-full px-3 py-3 border border-gray-300 rounded-lg text-center text-2xl font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg">
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading || codigo.length < 6}
                className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors">
                {loading ? 'Verificando...' : '✅ Verificar código'}
              </button>

              <button type="button" onClick={() => { setPaso(1); setCodigo(''); setError('') }}
                className="w-full border border-gray-200 text-gray-500 font-medium py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                Volver e intentar de nuevo
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}