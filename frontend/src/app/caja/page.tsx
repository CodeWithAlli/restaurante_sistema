'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import Navigation from '../../components/Navigation'
import {
  TrendingUp, Users, ClipboardList,
  DollarSign, CreditCard, Banknote, Smartphone
} from 'lucide-react'
import Encabezado from '../../components/ui/Encabezado'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

const METODOS: Record<string, { etiqueta: string; Icono: any; color: string; fondo: string }> = {
  efectivo: { etiqueta: 'Efectivo', Icono: Banknote, color: 'text-salvia', fondo: 'bg-salvia/10' },
  mercadopago: { etiqueta: 'Mercado Pago', Icono: Smartphone, color: 'text-bruma', fondo: 'bg-bruma/10' },
  tarjeta: { etiqueta: 'Tarjeta', Icono: CreditCard, color: 'text-oro', fondo: 'bg-oro/10' },
}

export default function CajaPage() {
  const [ventasTotales, setVentasTotales] = useState(0)
  const [ventasHoy, setVentasHoy] = useState(0)
  const [mesasOcupadas, setMesasOcupadas] = useState(0)
  const [pedidosActivos, setPedidosActivos] = useState(0)
  const [ultimosPagos, setUltimosPagos] = useState<any[]>([])
  const [datosGrafico, setDatosGrafico] = useState<any[]>([])

  const cargarDatos = async () => {
    // 1. Traer todos los pedidos
    const { data: pedidos } = await supabase
      .from('pedidos')
      .select('id, total, estado, creado_en, metodo_pago')
      .order('creado_en', { ascending: false })

    if (pedidos) {
      const pagados = pedidos.filter(p => p.estado === 'pagado')
      
      // Calcular ventas totales
      const total = pagados.reduce((acc, p) => acc + Number(p.total), 0)
      setVentasTotales(total)

      // Calcular ventas de hoy
      const hoy = new Date().toISOString().split('T')[0]
      const pagadosHoy = pagados.filter(p => p.creado_en.startsWith(hoy))
      const totalHoy = pagadosHoy.reduce((acc, p) => acc + Number(p.total), 0)
      setVentasHoy(totalHoy)

      // Últimos 5 pagos
      setUltimosPagos(pagados.slice(0, 5))

      // Pedidos activos
      const activos = pedidos.filter(p => ['recibido', 'en_cocina', 'listo'].includes(p.estado))
      setPedidosActivos(activos.length)

      // Datos para el gráfico (Agrupar por método de pago HOY)
      const metodos = { efectivo: 0, mercadopago: 0, tarjeta: 0 }
      pagadosHoy.forEach(p => {
        if (p.metodo_pago === 'efectivo') metodos.efectivo += Number(p.total)
        else if (p.metodo_pago === 'mercadopago') metodos.mercadopago += Number(p.total)
        else if (p.metodo_pago === 'tarjeta') metodos.tarjeta += Number(p.total)
      })

      const datos = [
        { name: 'Efectivo', value: metodos.efectivo, color: '#8daf86' }, // salvia
        { name: 'Mercado Pago', value: metodos.mercadopago, color: '#8aa4c8' }, // bruma
        { name: 'Tarjeta', value: metodos.tarjeta, color: '#c9a464' } // oro
      ].filter(d => d.value > 0) // Solo mostrar los que tienen ventas

      setDatosGrafico(datos)
    }

    // 2. Traer mesas ocupadas
    const { data: mesas } = await supabase
      .from('mesas')
      .select('estado')
      .eq('estado', 'ocupada')
    
    if (mesas) setMesasOcupadas(mesas.length)
  }

  useEffect(() => {
    cargarDatos()
    const intervalo = setInterval(cargarDatos, 5000)
    return () => clearInterval(intervalo)
  }, [])

  const resumen = [
    { titulo: 'Ventas Totales', valor: `S/ ${ventasTotales.toLocaleString()}`, Icono: DollarSign, destacado: false },
    { titulo: 'Ventas Hoy', valor: `S/ ${ventasHoy.toLocaleString()}`, Icono: TrendingUp, destacado: true },
    { titulo: 'Mesas Ocupadas', valor: String(mesasOcupadas), Icono: Users, destacado: false },
    { titulo: 'Pedidos Activos', valor: String(pedidosActivos), Icono: ClipboardList, destacado: false },
  ]

  return (
    <div className="min-h-screen pb-10">
      <Navigation />

      <div className="mx-auto max-w-7xl p-6">
        <Encabezado titulo="Caja / Resumen" descripcion="Control de ventas, pagos y pedidos">
          <p className="flex items-center gap-2 self-start text-sm text-humo sm:self-auto">
            <span className="h-1.5 w-1.5 rounded-full bg-oro"></span>
            Actualización automática cada 5s
          </p>
        </Encabezado>

        {/* Resumen */}
        <div className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-linea bg-linea lg:grid-cols-4">
          {resumen.map(({ titulo, valor, Icono, destacado }) => (
            <div key={titulo} className="bg-panel p-6">
              <div className="flex items-center gap-2 text-sm text-humo">
                <Icono strokeWidth={1.5} className="h-4 w-4 text-oro" />
                {titulo}
              </div>
              <p className={`cifras mt-3 font-display text-4xl font-medium ${destacado ? 'text-oro-claro' : ''}`}>
                {valor}
              </p>
            </div>
          ))}
        </div>

        {/* Pagos y gráfico */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Últimos pagos (2 columnas) */}
          <div className="panel p-6 lg:col-span-2">
            <h2 className="mb-2 font-display text-3xl font-medium">Últimos Pagos Recibidos</h2>

            {ultimosPagos.length === 0 ? (
              <div className="py-10 text-center text-humo">
                No hay pagos registrados aún
              </div>
            ) : (
              <ul className="divide-y divide-linea">
                {ultimosPagos.map((pago) => {
                  const metodo = METODOS[pago.metodo_pago] ?? METODOS.tarjeta
                  const Icono = metodo.Icono
                  return (
                    <li key={pago.id} className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-4">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-full ${metodo.fondo} ${metodo.color}`}>
                          <Icono strokeWidth={1.5} className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Pedido #{pago.id}</p>
                          <p className="text-xs text-humo">
                            {new Date(pago.creado_en).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="cifras font-display text-2xl font-semibold text-salvia">+S/ {pago.total}</span>
                        <p className="text-xs text-humo">
                          {METODOS[pago.metodo_pago]?.etiqueta ?? pago.metodo_pago}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {/* Gráfico de métodos de pago */}
          <div className="panel p-6">
            <h2 className="mb-6 font-display text-3xl font-medium">Resumen del Día</h2>

            {datosGrafico.length === 0 ? (
              <div className="py-10 text-center text-humo">
                Aún no hay ventas hoy para mostrar el gráfico
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={datosGrafico}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {datosGrafico.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#27221e', borderColor: '#3a332c', borderRadius: '6px' }}
                      itemStyle={{ color: '#f2ebe0' }}
                      formatter={(value: any) => `S/ ${Number(value).toLocaleString()}`}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      iconType="circle"
                      formatter={(value: any) => <span style={{ color: '#a69c8f' }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="mt-4 border-t border-linea pt-4 text-center">
              <p className="text-sm text-humo">Total vendido hoy</p>
              <p className="cifras font-display text-4xl font-medium text-oro-claro">S/ {ventasHoy.toLocaleString()}</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
