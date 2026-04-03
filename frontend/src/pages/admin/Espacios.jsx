import { useState, useEffect } from 'react'
import AppShell from '../../components/layout/AppShell'
import api from '../../api/config'

export default function Espacios() {
  const [espacios, setEspacios]         = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState('')
  const [success, setSuccess]           = useState('')
  const [form, setForm]                 = useState({ tipo: 'oficina', nombre: '' })
  const [modalId, setModalId]           = useState(null)
  const [modalEspacio, setModalEspacio] = useState(null)

  useEffect(() => { cargar() }, [])

  async function cargar() {
    setLoading(true)
    try {
      const { data } = await api.get('/spaces')
      setEspacios(data)
    } catch {
      setError('Error al cargar espacios')
    } finally {
      setLoading(false)
    }
  }

  async function handleCrear(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      await api.post('/spaces', form)
      setSuccess(`✅ ${form.nombre} creado exitosamente`)
      setForm({ tipo: 'oficina', nombre: '' })
      cargar()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear espacio')
    }
  }

  function abrirModal(espacio) {
    setModalId(espacio._id)
    setModalEspacio(espacio)
  }

  function cerrarModal() {
    setModalId(null)
    setModalEspacio(null)
  }

  async function confirmarEliminar() {
    try {
      await api.delete(`/spaces/${modalId}`)
      setSuccess(`✅ ${modalEspacio.nombre} desactivado correctamente`)
      cerrarModal()
      cargar()
    } catch {
      setError('Error al eliminar espacio')
      cerrarModal()
    }
  }

  const iconos = { oficina: '🏢', parqueadero: '🅿️', sala: '🤝' }

  const porTipo = {
    oficina:     espacios.filter(e => e.tipo === 'oficina'),
    parqueadero: espacios.filter(e => e.tipo === 'parqueadero'),
    sala:        espacios.filter(e => e.tipo === 'sala'),
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">🏢 Espacios</h1>
        <p className="text-sm text-gray-500 mt-1">Gestión de espacios disponibles</p>
      </div>

      {/* Formulario */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Agregar nuevo espacio</h2>
        {error   && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-3">{error}</div>}
        {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-2 rounded-lg mb-3">{success}</div>}
        <form onSubmit={handleCrear} className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tipo</label>
            <select value={form.tipo}
              onChange={e => setForm({ ...form, tipo: e.target.value })}
              className="mt-1 block px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="oficina">🏢 Oficina</option>
              <option value="parqueadero">🅿️ Parqueadero</option>
              <option value="sala">🤝 Sala de juntas</option>
            </select>
          </div>
          <div className="flex-1 min-w-48">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre</label>
            <input type="text" value={form.nombre} placeholder="Ej: Oficina 1"
              onChange={e => setForm({ ...form, nombre: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <button type="submit"
            className="bg-green-700 hover:bg-green-800 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors">
            Agregar
          </button>
        </form>
      </div>

      {/* Grillas por tipo */}
      {loading ? (
        <div className="text-center text-gray-400 py-8">Cargando...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {Object.entries(porTipo).map(([tipo, lista]) => (
            <div key={tipo} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-gray-900">
                  <span>{iconos[tipo]}</span>
                  <span className="capitalize">{tipo === 'sala' ? 'Salas de juntas' : tipo + 's'}</span>
                </div>
                <span className="text-xs bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded-full">
                  {lista.length}
                </span>
              </div>
              <div className="p-3">
                {lista.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm py-4">Sin espacios</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {lista.map(e => (
                      <div key={e._id}
                        className="border border-gray-200 rounded-lg p-2.5 text-center hover:border-green-400 hover:bg-green-50 transition-all">
                        <div className="text-xs font-bold text-gray-900">{e.nombre}</div>
                        <button onClick={() => abrirModal(e)}
                          className="text-xs text-red-400 hover:text-red-600 mt-1">
                          Quitar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de confirmación */}
      {modalId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="text-4xl text-center mb-3">🏢</div>
            <h3 className="text-lg font-bold text-gray-900 text-center mb-1">
              ¿Quitar este espacio?
            </h3>
            <p className="text-sm text-gray-500 text-center mb-1">
              {iconos[modalEspacio?.tipo]} {modalEspacio?.nombre}
            </p>
            <p className="text-sm text-gray-500 text-center mb-6 capitalize">
              {modalEspacio?.tipo === 'sala' ? 'Sala de juntas' : modalEspacio?.tipo}
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 mb-6 text-center">
              <p className="text-xs text-amber-600 font-medium">
                El espacio se eliminará y no podrá utilizarse nuevamente
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={cerrarModal}
                className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-lg hover:bg-gray-50 transition-colors">
                Cancelar
              </button>
              <button onClick={confirmarEliminar}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-lg transition-colors">
                Sí, quitar
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}