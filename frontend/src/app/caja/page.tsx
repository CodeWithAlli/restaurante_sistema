'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import Navigation from '../../components/Navigation'
import Link from 'next/link'
import {
  TrendingUp, Users, ClipboardList, Wallet,
  CreditCard, Banknote, Smartphone, ChefHat, ScanLine
} from 'lucide-react'
import Encabezado from '../../components/ui/Encabezado'
import IconoMesa from '../../components/ui/IconoMesa'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

const METODOS: Record<string, { etiqueta: string; Icono: any; color: string; fondo: string }> = {
  efectivo: { etiqueta: 'Efectivo', Icono: Banknote, color: 'text-oro', fondo: 'bg-oro/15' },
  mercadopago: { etiqueta: 'Mercado Pago', Icono: Smartphone, color: 'text-oro', fondo: 'bg-oro/15' },
  tarjeta: { etiqueta: 'Tarjeta', Icono: CreditCard, color: 'text-oro', fondo: 'bg-oro/15' },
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
        { name: 'Efectivo', value: metodos.efectivo, color: '#38bdf8' }, // celeste
        { name: 'Mercado Pago', value: metodos.mercadopago, color: '#a78bfa' }, // violeta
        { name: 'Tarjeta', value: metodos.tarjeta, color: '#ff7a1a' } // naranja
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

  // Tarjetas de resumen: cada una con su color
  const resumen = [
    { titulo: 'Ventas Totales', valor: `S/ ${ventasTotales.toLocaleString()}`, Icono: Wallet, texto: 'text-salvia', fondo: 'bg-salvia/15' },
    { titulo: 'Ventas Hoy', valor: `S/ ${ventasHoy.toLocaleString()}`, Icono: TrendingUp, texto: 'text-bruma', fondo: 'bg-bruma/15' },
    { titulo: 'Mesas Ocupadas', valor: String(mesasOcupadas), Icono: IconoMesa, texto: 'text-oro', fondo: 'bg-oro/15' },
    { titulo: 'Pedidos Activos', valor: String(pedidosActivos), Icono: ClipboardList, texto: 'text-violeta', fondo: 'bg-violeta/15' },
  ]

  // Total de las ventas del gráfico (para mostrar el porcentaje de cada método)
  const totalGrafico = datosGrafico.reduce((acc, d) => acc + d.value, 0)

  return (
    <div className="min-h-screen pb-10">
      <Navigation />

      <div className="mx-auto max-w-7xl p-6">
        <Encabezado titulo="Caja / Resumen" descripcion="Control de ventas, pagos y pedidos" Icono={Wallet}>
          <p className="flex items-center gap-2 self-start text-sm text-humo sm:self-auto">
            <span className="h-1.5 w-1.5 rounded-full bg-oro"></span>
            Actualización automática cada 5s
          </p>
        </Encabezado>

        {/* Resumen */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {resumen.map(({ titulo, valor, Icono, texto, fondo }) => (
            <div key={titulo} className="panel flex items-center gap-4 p-5">
              <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${fondo} ${texto}`}>
                <Icono strokeWidth={1.5} className="h-7 w-7" />
              </span>
              <div className="min-w-0">
                <p className="text-sm text-humo">{titulo}</p>
                <p className={`cifras font-display text-2xl font-semibold ${texto}`}>{valor}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Pagos y gráfico */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

          {/* Últimos pagos */}
          <div className="panel p-6 lg:col-span-3">
            <h2 className="mb-2 font-display text-xl font-semibold">Últimos Pagos Recibidos</h2>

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
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${metodo.fondo} ${metodo.color}`}>
                          <Icono strokeWidth={1.5} className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-semibold">Pedido #{pago.id}</p>
                          <p className="text-xs text-humo">
                            {new Date(pago.creado_en).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="cifras font-display text-lg font-semibold text-salvia">+S/ {pago.total}</span>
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
          <div className="panel p-6 lg:col-span-2">
            <h2 className="mb-4 font-display text-xl font-semibold">Resumen del Día</h2>

            {datosGrafico.length === 0 ? (
              <div className="py-10 text-center text-humo">
                Aún no hay ventas hoy para mostrar el gráfico
              </div>
            ) : (
              <div className="relative h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={datosGrafico}
                      cx="38%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={88}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {datosGrafico.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#182235', borderColor: '#263247', borderRadius: '12px' }}
                      itemStyle={{ color: '#f8fafc' }}
                      formatter={(value: any) => `S/ ${Number(value).toLocaleString()}`}
                    />
                    <Legend
                      layout="vertical"
                      verticalAlign="middle"
                      align="right"
                      iconType="square"
                      formatter={(value: any, entry: any) => (
                        <span style={{ color: '#f8fafc' }}>
                          {value} <span style={{ color: '#9aa7bb' }}>{Math.round((entry.payload.value / totalGrafico) * 100)}%</span>
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Total en el centro del anillo */}
                <div className="pointer-events-none absolute left-[38%] top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                  <p className="cifras font-display text-base font-semibold">S/ {ventasHoy.toLocaleString()}</p>
                  <p className="text-xs text-humo">Ventas hoy</p>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Accesos rápidos */}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/cocina" className="btn btn-oro"><ChefHat strokeWidth={1.75} className="h-5 w-5" /> Ir a Cocina</Link>
          <Link href="/salon" className="btn btn-bruma"><Users strokeWidth={1.75} className="h-5 w-5" /> Ir al Salón</Link>
          <Link href="/mesa/4" className="btn btn-salvia"><ScanLine strokeWidth={1.75} className="h-5 w-5" /> Probar Mesa 4</Link>
        </div>
      </div>
    </div>
  )
}
