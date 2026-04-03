import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/config'
import { validarFormUsuario } from '../utils/validaciones'
import InputPassword from '../components/ui/InputPassword'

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

export default function Register() {
    const navigate = useNavigate()
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({
        nombres: '', apellidos: '', tipoDoc: '', doc: '', area: '',
        cargo: '', email: '', telefono: '', login: '', pass: '', confirmar: ''
    })

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')

        const err = validarFormUsuario(form, form.confirmar)
        if (err) { setError(err); return }

        setLoading(true)
        try {
            await api.post('/users', {
                nombres: form.nombres,
                apellidos: form.apellidos,
                tipoDoc: form.tipoDoc,
                doc: form.doc,
                area: form.area,
                cargo: form.cargo,
                email: form.email,
                telefono: form.telefono,
                login: form.login,
                pass: form.pass
            })
            setSuccess(true)
        } catch (err) {
            setError(err.response?.data?.error || 'Error al crear la cuenta')
        } finally {
            setLoading(false)
        }
    }

    if (success) return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Cuenta creada!</h2>
                <p className="text-gray-500 text-sm mb-6">Tu cuenta fue registrada exitosamente. Ya puedes iniciar sesión.</p>
                <button onClick={() => navigate('/login')}
                    className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold py-2.5 rounded-lg transition-colors">
                    Ir al login
                </button>
            </div>
        </div>
    )

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8">

                {/* Logo */}
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-green-700 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">🏢</span>
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">CoreSpace</h1>
                        <p className="text-xs text-gray-500">Crea tu cuenta corporativa</p>
                    </div>
                </div>

                <h2 className="text-lg font-bold text-gray-900 mb-1">Registro de usuario</h2>
                <p className="text-sm text-gray-500 mb-5">Completa el formulario para acceder al sistema</p>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* Nombres y apellidos */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombres *</label>
                            <input type="text" value={form.nombres} placeholder="Nombre" maxLength={20}
                                onChange={e => setForm({ ...form, nombres: e.target.value })}
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Apellidos *</label>
                            <input type="text" value={form.apellidos} placeholder="Apellido" maxLength={20}
                                onChange={e => setForm({ ...form, apellidos: e.target.value })}
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>

                    {/* Tipo doc y número */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tipo de documento *</label>
                            <select value={form.tipoDoc} onChange={e => setForm({ ...form, tipoDoc: e.target.value })}
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                                <option value="">Seleccionar</option>
                                {TIPOS_DOC.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Número de documento *</label>
                            <input type="text" value={form.doc} placeholder="1234567890" maxLength={16}
                                onChange={e => setForm({ ...form, doc: e.target.value })}
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>

                    {/* Área y cargo */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Área *</label>
                            <select value={form.area} onChange={e => setForm({ ...form, area: e.target.value })}
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                                <option value="">Seleccionar</option>
                                {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Cargo</label>
                            <input type="text" value={form.cargo} placeholder="Desarrollador"
                                onChange={e => setForm({ ...form, cargo: e.target.value })}
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>

                    {/* Email y teléfono */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email *</label>
                            <input type="email" value={form.email} placeholder="juan@empresa.com" maxLength={30}
                                onChange={e => setForm({ ...form, email: e.target.value })}
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Teléfono *</label>
                            <input type="text" value={form.telefono} placeholder="3001234567" maxLength={10}
                                onChange={e => setForm({ ...form, telefono: e.target.value })}
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>

                    {/* Usuario */}
                    <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Usuario *</label>
                        <input type="text" value={form.login} placeholder="juan.perez" maxLength={10}
                            onChange={e => setForm({ ...form, login: e.target.value })}
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>

                    {/* Contraseñas */}
                    <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Contraseña *</label>
                        <InputPassword
                            value={form.pass}
                            onChange={e => setForm({ ...form, pass: e.target.value })}
                            placeholder="Mínimo 6 caracteres"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Confirmar *</label>
                        <InputPassword
                            value={form.confirmar}
                            onChange={e => setForm({ ...form, confirmar: e.target.value })}
                            placeholder="Repite la contraseña"
                        />
                    </div>

                    <button type="submit" disabled={loading}
                        className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors mt-2">
                        {loading ? 'Creando cuenta...' : 'Crear cuenta'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-4">
                    ¿Ya tienes cuenta?{' '}
                    <button onClick={() => navigate('/login')}
                        className="text-green-700 font-semibold hover:underline">
                        Inicia sesión
                    </button>
                </p>
            </div>
        </div>
    )
}