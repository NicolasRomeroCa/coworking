import { useState, useEffect } from 'react'
import AppShell from '../../components/layout/AppShell'
import api from '../../api/config'
import { validarFormUsuario } from '../../utils/validaciones'
import InputPassword from '../../components/ui/InputPassword'

const AREAS = [
  'Tecnología', 'Financiera', 'Recursos Humanos', 'Comercial',
  'Operaciones', 'Legal', 'Marketing', 'Gerencia', 'Otro'
]

const TIPOS_DOC = [
  { value: 'CC', label: 'Cédula de ciudadanía' },
  { value: 'CE', label: 'Cédula de extranjería' },
  { value: 'TI', label: 'Tarjeta de identidad' },
  { value: 'PP', label: 'Pasaporte' },
  { value: 'NIT', label: 'NIT' },
]

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [modalId, setModalId] = useState(null)
  const [modalUsuario, setModalUsuario] = useState(null)
  const [form, setForm] = useState({
    nombres: '', apellidos: '', tipoDoc: '', doc: '', area: '',
    cargo: '', email: '', telefono: '', login: '', pass: ''
  })

  useEffect(() => { cargar() }, [])

  async function cargar() {
    try {
      const { data } = await api.get('/users')
      setUsuarios(data)
    } catch {
      setError('Error al cargar usuarios')
    } finally {
      setLoading(false)
    }
  }

  async function handleCrear(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const err = validarFormUsuario(form)
    if (err) { setError(err); return }

    try {
      await api.post('/users', form)
      setSuccess('✅ Usuario creado exitosamente')
      setForm({ nombres: '', apellidos: '', tipoDoc: '', doc: '', area: '', cargo: '', email: '', telefono: '', login: '', pass: '' })
      cargar()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear usuario')
    }
  }

  function abrirModal(u) { setModalId(u._id); setModalUsuario(u) }
  function cerrarModal() { setModalId(null); setModalUsuario(null) }

  async function confirmarEliminar() {
    try {
      await api.delete(`/users/${modalId}`)
      setSuccess(`✅ Usuario ${modalUsuario.nombres} ${modalUsuario.apellidos} eliminado`)
      cerrarModal()
      cargar()
    } catch {
      setError('Error al eliminar usuario')
      cerrarModal()
    }
  }

  const campo = (key, label, type = 'text', placeholder = '', maxLength = undefined) => (
    <div>
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
      <input type={type} value={form[key]} placeholder={placeholder}
        maxLength={maxLength}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
        className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
      />
    </div>
  )

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">👥 Usuarios</h1>
        <p className="text-sm text-gray-500 mt-1">Gestión de usuarios del sistema</p>
      </div>

      {/* Formulario crear */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Crear nuevo usuario</h2>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-3">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-2 rounded-lg mb-3">{success}</div>}
        <form onSubmit={handleCrear} className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {campo('nombres', 'Nombres *', 'text', 'Nombre', 20)}
          {campo('apellidos', 'Apellidos *', 'text', 'Apellido', 20)}

          {/* Tipo de documento */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tipo de documento *</label>
            <select value={form.tipoDoc} onChange={e => setForm({ ...form, tipoDoc: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              <option value="">Seleccionar</option>
              {TIPOS_DOC.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          {campo('doc', 'Número de documento *', 'text', 'Número de documento', 16)}

          {/* Área */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Área *</label>
            <select value={form.area} onChange={e => setForm({ ...form, area: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
              <option value="">Seleccionar</option>
              {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          {campo('cargo', 'Cargo', 'text', 'Desarrollador', 30)}
          {campo('email', 'Email *', 'email', 'juan@empresa.com', 30)}
          {campo('telefono', 'Teléfono *', 'text', '3001234567', 10)}
          {campo('login', 'Usuario *', 'text', 'ej: juan.perez', 10)}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Contraseña *</label>
            <InputPassword
              value={form.pass}
              onChange={e => setForm({ ...form, pass: e.target.value })}
              placeholder="••••••••"
            />
          </div>

          <div className="md:col-span-2">
            <button type="submit"
              className="bg-green-700 hover:bg-green-800 text-white font-semibold px-6 py-2 rounded-lg text-sm transition-colors">
              Crear usuario
            </button>
          </div>
        </form>
      </div>

      {/* Tabla usuarios */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Usuarios registrados</h2>
          <span className="text-xs bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded-full">{usuarios.length}</span>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-400">Cargando...</div>
        ) : usuarios.length === 0 ? (
          <div className="p-8 text-center text-gray-400">Sin usuarios registrados</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">Nombre</th>
                  <th className="px-4 py-3 text-left">Tipo doc</th>
                  <th className="px-4 py-3 text-left">Documento</th>
                  <th className="px-4 py-3 text-left">Área</th>
                  <th className="px-4 py-3 text-left">Teléfono</th>
                  <th className="px-4 py-3 text-left">Usuario</th>
                  <th className="px-4 py-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map(u => (
                  <tr key={u._id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {u.nombres?.charAt(0)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{u.nombres} {u.apellidos}</div>
                          <div className="text-xs text-gray-400">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-blue-50 text-blue-700 font-bold px-2 py-1 rounded-full">
                        {u.tipoDoc || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{u.doc}</td>
                    <td className="px-4 py-3 text-gray-600">{u.area}</td>
                    <td className="px-4 py-3 text-gray-600">{u.telefono || '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{u.login}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => abrirModal(u)}
                        className="text-xs bg-red-50 text-red-600 border border-red-200 px-3 py-1 rounded-lg hover:bg-red-100">
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modalId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="text-4xl text-center mb-3">👤</div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-1">¿Eliminar usuario?</h3>
            <p className="text-sm font-semibold text-gray-700 text-center mb-1">
              {modalUsuario?.nombres} {modalUsuario?.apellidos}
            </p>
            <p className="text-sm text-gray-500 text-center mb-1">{modalUsuario?.area} · {modalUsuario?.login}</p>
            <p className="text-sm text-gray-500 text-center mb-6">Doc: {modalUsuario?.tipoDoc} {modalUsuario?.doc}</p>
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-6">
              <p className="text-xs text-red-600 font-semibold text-center">⚠️ Esta acción es permanente e irreversible</p>
              <p className="text-xs text-red-500 text-center mt-1">El usuario y todos sus datos serán eliminados definitivamente</p>
            </div>
            <div className="flex gap-3">
              <button onClick={cerrarModal}
                className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-lg hover:bg-gray-50 transition-colors">
                Cancelar
              </button>
              <button onClick={confirmarEliminar}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg transition-colors">
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}