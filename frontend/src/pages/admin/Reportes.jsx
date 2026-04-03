import { useState, useEffect, useRef } from 'react'
import AppShell from '../../components/layout/AppShell'
import api from '../../api/config'
import jsPDF from 'jspdf'

export default function Reportes() {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [filtros, setFiltros] = useState({ desde: '', hasta: '' })
    const [generando, setGenerando] = useState(false)
    const reporteRef = useRef(null)

    useEffect(() => { cargar() }, [])

    async function cargar(f) {
        setLoading(true)
        setError('')
        try {
            const params = f || filtros
            const query = new URLSearchParams(
                Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''))
            ).toString()
            const { data: res } = await api.get(`/reports?${query}`)
            setData(res)
        } catch {
            setError('Error al cargar reportes')
        } finally {
            setLoading(false)
        }
    }

    function limpiar() {
        const limpio = { desde: '', hasta: '' }
        setFiltros(limpio)
        cargar(limpio)
    }

    async function exportarPDF() {
        if (!data) return
        setGenerando(true)
        try {
            const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
            const pageW = pdf.internal.pageSize.getWidth()
            const margin = 14
            let y = 14

            const checkPage = (needed = 20) => {
                if (y + needed > 275) { pdf.addPage(); y = 14 }
            }

            const seccionTitulo = (txt) => {
                checkPage(14)
                pdf.setFillColor(245, 247, 245)
                pdf.rect(margin, y - 5, pageW - margin * 2, 9, 'F')
                pdf.setFontSize(11); pdf.setFont('helvetica', 'bold'); pdf.setTextColor(21, 128, 61)
                pdf.text(txt, margin + 3, y)
                y += 8
            }

            const tablaHeader = (cols, widths) => {
                pdf.setFillColor(230, 240, 230)
                pdf.rect(margin, y - 5, pageW - margin * 2, 8, 'F')
                pdf.setDrawColor(180, 210, 180)
                pdf.rect(margin, y - 5, pageW - margin * 2, 8, 'S')
                pdf.setFontSize(8); pdf.setFont('helvetica', 'bold'); pdf.setTextColor(50, 100, 50)
                let x = margin + 3
                cols.forEach((c, i) => { pdf.text(String(c).toUpperCase(), x, y); x += widths[i] })
                y += 5
                pdf.setDrawColor(180, 210, 180)
                pdf.line(margin, y, pageW - margin, y)
                y += 3
            }

            const tablaFila = (cols, widths, sombreada = false, esUltima = false) => {
                checkPage(10)
                if (sombreada) {
                    pdf.setFillColor(250, 252, 250)
                    pdf.rect(margin, y - 5, pageW - margin * 2, 8, 'F')
                }
                if (!esUltima) {
                    pdf.setDrawColor(220, 230, 220)
                    pdf.line(margin, y + 3, pageW - margin, y + 3)
                }
                pdf.setFontSize(9); pdf.setFont('helvetica', 'normal'); pdf.setTextColor(50, 50, 50)
                let x = margin + 3
                cols.forEach((c, i) => { pdf.text(String(c), x, y); x += widths[i] })
                y += 8
            }

            const bordeTabla = (startY, endY) => {
                pdf.setDrawColor(180, 210, 180)
                pdf.rect(margin, startY - 5, pageW - margin * 2, endY - startY + 5, 'S')
            }

            // ── ENCABEZADO ──
            pdf.setFillColor(21, 128, 61)
            pdf.roundedRect(margin, y - 4, pageW - margin * 2, 24, 3, 3, 'F')
            pdf.setFontSize(15); pdf.setFont('helvetica', 'bold'); pdf.setTextColor(255, 255, 255)
            pdf.text('CoreSpace — Reporte de uso', margin + 5, y + 7)
            pdf.setFontSize(9); pdf.setFont('helvetica', 'normal')
            const periodo = filtros.desde && filtros.hasta
                ? `Período: ${filtros.desde} → ${filtros.hasta}`
                : filtros.desde ? `Desde: ${filtros.desde}` : 'Período: todos los registros'
            pdf.text(periodo, margin + 5, y + 14)
            pdf.text(`Generado: ${new Date().toLocaleDateString('es-CO')}`, pageW - margin - 5, y + 14, { align: 'right' })
            y += 30

            // ── RESUMEN GENERAL ──
            seccionTitulo('Resumen general')
            y += 2
            const resumenStartY = y
            tablaHeader(['Indicador', 'Valor'], [120, 40])
            const resumenData = [
                ['Total reservas', data.resumen.total],
                ['Con check-in', data.resumen.conCI],
                ['Completadas', data.resumen.conCO],
                ['Sin check-in', data.resumen.sinCI],
                ['Tasa de asistencia', data.resumen.tasa + '%'],
            ]
            resumenData.forEach((row, i) => tablaFila(row, [120, 40], i % 2 === 0, i === resumenData.length - 1))
            bordeTabla(resumenStartY, y)
            y += 8

            // ── POR TIPO DE ESPACIO ──
            checkPage(50)
            seccionTitulo('Uso por tipo de espacio')
            y += 2
            const tipoStartY = y
            const tipoWidths = [55, 45, 35, 35]
            tablaHeader(['Tipo', 'Total reservas', 'Check-ins', 'Tasa asistencia'], tipoWidths)
            const nombresTipo = { oficina: 'Oficinas', parqueadero: 'Parqueaderos', sala: 'Salas de juntas' }
            data.porTipo.forEach((t, i) => {
                tablaFila(
                    [nombresTipo[t.tipo], t.total, t.checkins, t.tasa + '%'],
                    tipoWidths, i % 2 === 0, i === data.porTipo.length - 1
                )
            })
            bordeTabla(tipoStartY, y)
            y += 8

            // ── ESPACIOS MÁS USADOS ──
            checkPage(50)
            seccionTitulo('Espacios más usados')
            y += 2
            const espacioStartY = y
            const espacioWidths = [10, 50, 38, 22, 22, 22]
            tablaHeader(['#', 'Espacio', 'Tipo', 'Reservas', 'Check-ins', 'Tasa'], espacioWidths)
            data.topEspacios.forEach((e, i) => {
                checkPage(10)
                tablaFila(
                    [i + 1, e.nombre, e.tipo, e.total, e.checkins, e.tasa + '%'],
                    espacioWidths, i % 2 === 0, i === data.topEspacios.length - 1
                )
            })
            bordeTabla(espacioStartY, y)
            y += 8

            // ── POR ÁREA ──
            checkPage(50)
            seccionTitulo('Uso por área')
            y += 2
            const areaStartY = y
            const areaWidths = [80, 30, 30, 30]
            tablaHeader(['Área', 'Reservas', 'Check-ins', 'Tasa asistencia'], areaWidths)
            data.porArea.forEach((a, i) => {
                checkPage(10)
                tablaFila(
                    [a.area, a.total, a.checkins, a.tasa + '%'],
                    areaWidths, i % 2 === 0, i === data.porArea.length - 1
                )
            })
            bordeTabla(areaStartY, y)
            y += 8

            // ── TOP USUARIOS ──
            checkPage(50)
            seccionTitulo('Top usuarios')
            y += 2
            const usuarioStartY = y
            const usuarioWidths = [10, 55, 45, 20, 22, 20]
            tablaHeader(['#', 'Nombre', 'Área', 'Reservas', 'Check-ins', 'Tasa'], usuarioWidths)
            data.porUsuario.forEach((u, i) => {
                checkPage(10)
                tablaFila(
                    [i + 1, u.nombre, u.area, u.total, u.checkins, u.tasa + '%'],
                    usuarioWidths, i % 2 === 0, i === data.porUsuario.length - 1
                )
            })
            bordeTabla(usuarioStartY, y)
            y += 8

            // ── POR DÍA DE LA SEMANA ──
            checkPage(50)
            seccionTitulo('Reservas por día de la semana')
            y += 2
            const diaStartY = y
            const diaWidths = [100, 40]
            tablaHeader(['Día', 'Reservas'], diaWidths)
            data.porDia.forEach((d, i) => {
                checkPage(10)
                tablaFila(
                    [d.dia, d.total],
                    diaWidths, i % 2 === 0, i === data.porDia.length - 1
                )
            })
            bordeTabla(diaStartY, y)

            const fecha = new Date().toISOString().split('T')[0]
            pdf.save(`CoreSpace-Reporte-${fecha}.pdf`)
        } catch (err) {
            console.error(err)
            setError('Error al generar el PDF: ' + err.message)
        } finally {
            setGenerando(false)
        }
    }

    function barWidth(val, max) {
        return max > 0 ? Math.round(val / max * 100) : 0
    }

    const tasaColor = tasa => tasa >= 80 ? 'bg-green-500' : tasa >= 50 ? 'bg-amber-400' : 'bg-red-400'
    const tasaBadge = tasa => tasa >= 80 ? 'bg-green-100 text-green-700' : tasa >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'
    const hoy = new Date().toISOString().split('T')[0]

    return (
        <AppShell>
            <div className="mb-6">
                <h1 className="text-xl font-bold text-gray-900">📈 Reportes</h1>
                <p className="text-sm text-gray-500 mt-1">Estadísticas de uso del sistema</p>
            </div>

            {/* Filtros */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 flex flex-wrap gap-4 items-end">
                <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Desde</label>
                    <input type="date" value={filtros.desde}
                        max={filtros.hasta || hoy}
                        onChange={e => {
                            const val = e.target.value
                            if (filtros.hasta && val > filtros.hasta) {
                                setFiltros({ ...filtros, desde: val, hasta: '' })
                            } else {
                                setFiltros({ ...filtros, desde: val })
                            }
                        }}
                        className="mt-1 block px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                </div>
                <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Hasta</label>
                    <input type="date" value={filtros.hasta}
                        min={filtros.desde || undefined}
                        max={hoy}
                        onChange={e => setFiltros({ ...filtros, hasta: e.target.value })}
                        className="mt-1 block px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                </div>
                <button onClick={() => cargar()}
                    className="bg-green-700 hover:bg-green-800 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors">
                    Generar reporte
                </button>
                <button onClick={limpiar}
                    className="border border-gray-200 text-gray-500 hover:bg-gray-50 font-medium px-5 py-2 rounded-lg text-sm transition-colors">
                    Limpiar
                </button>
                {data && (
                    <button onClick={exportarPDF} disabled={generando}
                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors flex items-center gap-2">
                        {generando ? '⏳ Generando...' : '📄 Exportar PDF'}
                    </button>
                )}
            </div>

            {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-4">{error}</div>}

            {loading ? (
                <div className="text-center text-gray-400 py-16">Cargando reportes...</div>
            ) : !data ? null : (
                <div className="space-y-5" ref={reporteRef}>

                    {/* Encabezado */}
                    <div className="bg-green-700 rounded-xl p-5 text-white">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold">CoreSpace — Reporte de uso</h2>
                                <p className="text-green-200 text-sm mt-1">
                                    {filtros.desde && filtros.hasta
                                        ? `Período: ${filtros.desde} → ${filtros.hasta}`
                                        : filtros.desde
                                            ? `Desde: ${filtros.desde}`
                                            : 'Período: todos los registros'}
                                </p>
                            </div>
                            <div className="text-right text-sm text-green-200">
                                <div>Generado el</div>
                                <div className="font-bold text-white">{new Date().toLocaleDateString('es-CO')}</div>
                            </div>
                        </div>
                    </div>

                    {/* Resumen general */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        {[
                            { label: 'Total reservas', val: data.resumen.total, color: 'text-gray-900' },
                            { label: 'Con check-in', val: data.resumen.conCI, color: 'text-teal-700' },
                            { label: 'Completadas', val: data.resumen.conCO, color: 'text-blue-700' },
                            { label: 'Sin check-in', val: data.resumen.sinCI, color: 'text-red-600' },
                            { label: 'Tasa asistencia', val: data.resumen.tasa + '%', color: data.resumen.tasa >= 80 ? 'text-green-700' : data.resumen.tasa >= 50 ? 'text-amber-600' : 'text-red-600' },
                        ].map(m => (
                            <div key={m.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
                                <div className={`text-3xl font-bold ${m.color}`}>{m.val}</div>
                                <div className="text-xs text-gray-500 mt-1">{m.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Por tipo de espacio */}
                    <div className="bg-white border border-gray-200 rounded-xl p-5">
                        <h2 className="font-semibold text-gray-900 mb-4">📊 Uso por tipo de espacio</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {data.porTipo.map(item => {
                                const iconos = { oficina: '🏢', parqueadero: '🅿️', sala: '🤝' }
                                return (
                                    <div key={item.tipo} className="border border-gray-100 rounded-xl p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xl">{iconos[item.tipo]}</span>
                                                <span className="font-semibold text-gray-900 capitalize">
                                                    {item.tipo === 'sala' ? 'Salas' : item.tipo + 's'}
                                                </span>
                                            </div>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', lineHeight: '1', padding: '3px 8px', borderRadius: '999px', fontSize: '11px', fontWeight: '700' }} className={tasaBadge(item.tasa)}>
                                                {item.tasa}%
                                            </span>
                                        </div>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between text-gray-600">
                                                <span>Total reservas</span><strong>{item.total}</strong>
                                            </div>
                                            <div className="flex justify-between text-gray-600">
                                                <span>Con check-in</span><strong>{item.checkins}</strong>
                                            </div>
                                        </div>
                                        <div className="mt-3">
                                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full ${tasaColor(item.tasa)}`}
                                                    style={{ width: `${item.tasa}%` }} />
                                            </div>
                                            <div className="text-xs text-gray-400 mt-1">Tasa de asistencia</div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Espacios más usados */}
                    {data.topEspacios.length > 0 && (
                        <div className="bg-white border border-gray-200 rounded-xl p-5">
                            <h2 className="font-semibold text-gray-900 mb-4">🏆 Espacios más usados</h2>
                            <div className="space-y-3">
                                {data.topEspacios.map((espacio, i) => (
                                    <div key={espacio.nombre} className="flex items-center gap-3">
                                        <span className="text-sm font-bold text-gray-400 w-5">{i + 1}</span>
                                        <div className="flex-1">
                                            <div className="flex justify-between mb-1">
                                                <span className="text-sm font-medium text-gray-900">{espacio.nombre}</span>
                                                <span className="text-xs text-gray-500">{espacio.total} reservas</span>
                                            </div>
                                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                                <div className="h-full bg-teal-500 rounded-full"
                                                    style={{ width: `${barWidth(espacio.total, data.topEspacios[0].total)}%` }} />
                                            </div>
                                        </div>
                                        <span className={`text-xs font-bold px-2 py-1 rounded-full w-14 leading-none inline-flex items-center justify-center ${tasaBadge(espacio.tasa)}`}>
                                            {espacio.tasa}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Por área */}
                    {data.porArea.length > 0 && (
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                            <div className="px-5 py-4 border-b border-gray-200">
                                <h2 className="font-semibold text-gray-900">🏢 Uso por área</h2>
                            </div>
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wide">
                                    <tr>
                                        <th className="px-4 py-3 text-left">Área</th>
                                        <th className="px-4 py-3 text-left">Reservas</th>
                                        <th className="px-4 py-3 text-left">Check-ins</th>
                                        <th className="px-4 py-3 text-left">Tasa asistencia</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.porArea.map(area => (
                                        <tr key={area.area} className="border-t border-gray-100">
                                            <td className="px-4 py-3 font-medium text-gray-900">{area.area}</td>
                                            <td className="px-4 py-3 text-gray-600">{area.total}</td>
                                            <td className="px-4 py-3 text-gray-600">{area.checkins}</td>
                                            <td className="px-4 py-3">
                                                <span className={`text-xs font-bold px-2 py-1 rounded-full leading-none inline-flex items-center ${tasaBadge(area.tasa)}`}>
                                                    {area.tasa}%
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Por usuario */}
                    {data.porUsuario.length > 0 && (
                        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                            <div className="px-5 py-4 border-b border-gray-200">
                                <h2 className="font-semibold text-gray-900">👥 Top usuarios</h2>
                            </div>
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wide">
                                    <tr>
                                        <th className="px-4 py-3 text-left">#</th>
                                        <th className="px-4 py-3 text-left">Usuario</th>
                                        <th className="px-4 py-3 text-left">Área</th>
                                        <th className="px-4 py-3 text-left">Reservas</th>
                                        <th className="px-4 py-3 text-left">Check-ins</th>
                                        <th className="px-4 py-3 text-left">Tasa</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.porUsuario.map((usuario, i) => (
                                        <tr key={usuario.nombre} className="border-t border-gray-100">
                                            <td className="px-4 py-3 font-bold text-gray-400">{i + 1}</td>
                                            <td className="px-4 py-3 font-medium text-gray-900">{usuario.nombre}</td>
                                            <td className="px-4 py-3 text-gray-600">{usuario.area}</td>
                                            <td className="px-4 py-3 text-gray-600">{usuario.total}</td>
                                            <td className="px-4 py-3 text-gray-600">{usuario.checkins}</td>
                                            <td className="px-4 py-3">
                                                <span className={`text-xs font-bold px-2 py-1 rounded-full leading-none inline-flex items-center ${tasaBadge(usuario.tasa)}`}>
                                                    {usuario.tasa}%
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Por día de la semana */}
                    {data.porDia.length > 0 && (
                        <div className="bg-white border border-gray-200 rounded-xl p-5">
                            <h2 className="font-semibold text-gray-900 mb-4">📅 Reservas por día de la semana</h2>
                            <div className="space-y-3">
                                {data.porDia.map(dia => (
                                    <div key={dia.dia} className="flex items-center gap-3">
                                        <span className="text-sm text-gray-600 w-24">{dia.dia}</span>
                                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-green-500 rounded-full"
                                                style={{ width: `${barWidth(dia.total, data.porDia[0].total)}%` }} />
                                        </div>
                                        <span className="text-sm font-bold text-gray-900 w-8 text-right">{dia.total}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            )}
        </AppShell>
    )
}