'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import Navigation from '../../components/Navigation'
import {
  Clock, CheckCircle2, AlertTriangle,
  Search, Filter, MessageSquare, ChefHat
} from 'lucide-react'
import Encabezado from '../../components/ui/Encabezado'

export default function CocinaPage() {
  const [pedidos, setPedidos] = useState<any[]>([])
  const [horaActual, setHoraActual] = useState('')
  
  // Estados para filtros
  const [busqueda, setBusqueda] = useState('')
  const [soloDemorados, setSoloDemorados] = useState(false)

  // 1. Reloj en tiempo real
  useEffect(() => {
    const actualizarReloj = () => {
      setHoraActual(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    }
    actualizarReloj()
    const intervalo = setInterval(actualizarReloj, 1000)
    return () => clearInterval(intervalo)
  }, [])

  // 2. Cargar pedidos (incluyendo observaciones)
  const fetchPedidos = async () => {
    const { data, error } = await supabase
      .from('pedidos')
      .select(`
        id, 
        estado, 
        creado_en,
        observaciones,
        mesas (numero_mesa),
        pedido_detalles (nombre_plato, cantidad)
      `)
      .in('estado', ['recibido', 'en_cocina'])
      .order('creado_en', { ascending: true })

    if (!error) setPedidos(data)
  }

  // 3. Tiempo real
  useEffect(() => {
    fetchPedidos()

    const canal = supabase
      .channel('cocina-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pedidos' },
        (payload) => {
          fetchPedidos()
          if (payload.eventType === 'INSERT') {
            new Audio('/ding.mp3').play().catch(() => {}) 
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(canal) }
  }, [])

  // 4. Marcar como LISTO
  const marcarListo = async (pedidoId: number) => {
    const { error } = await supabase
      .from('pedidos')
      .update({ estado: 'listo' })
      .eq('id', pedidoId)

    if (error) alert('Error al actualizar: ' + error.message)
  }

  // 5. Filtrar pedidos (Búsqueda y Prioridad)
  const pedidosFiltrados = pedidos.filter(pedido => {
    // Calcular si está demorado (más de 15 min)
    const minutosEsperando = Math.floor((new Date().getTime() - new Date(pedido.creado_en).getTime()) / 60000);
    const estaTarde = minutosEsperando >= 15;

    // Filtro por número de mesa
    const coincideMesa = pedido.mesas?.numero_mesa.toString().includes(busqueda)
    
    // Filtro de solo demorados
    const coincidePrioridad = soloDemorados ? estaTarde : true

    return coincideMesa && coincidePrioridad
  })

  return (
    <div className="min-h-screen pb-10">
      <Navigation />

      <div className="mx-auto max-w-7xl p-6">

        <Encabezado titulo="Cocina" descripcion="Pedidos entrantes y en preparación" Icono={ChefHat}>
          {/* Reloj */}
          <div className="panel flex items-center gap-3 self-start px-5 py-3 sm:self-auto">
            <Clock strokeWidth={1.5} className="h-5 w-5 text-oro" />
            <span className="cifras font-display text-2xl font-semibold">{horaActual || '--:--'}</span>
          </div>
        </Encabezado>

        {/* Filtros (buscador y prioridad) */}
        <div className="panel mb-6 flex flex-col items-center gap-3 p-3 sm:flex-row">
          <div className="relative w-full flex-1">
            <Search strokeWidth={1.5} className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-tenue" />
            <input
              type="text"
              placeholder="Buscar por número de mesa..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="campo pl-10 text-sm"
            />
          </div>

          <button
            onClick={() => setSoloDemorados(!soloDemorados)}
            className={`btn w-full text-sm sm:w-auto ${
              soloDemorados ? 'border-vino bg-vino/10 text-vino' : 'btn-linea'
            }`}
          >
            <Filter strokeWidth={1.5} className="h-4 w-4" />
            {soloDemorados ? 'Mostrando Demorados' : 'Filtrar Demorados'}
          </button>
        </div>

        {/* Tablero de pedidos */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {pedidosFiltrados.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-linea py-20 text-center">
              {pedidos.length === 0 ? (
                <>
                  <CheckCircle2 strokeWidth={1.25} className="mx-auto mb-4 h-14 w-14 text-salvia/60" />
                  <p className="font-display text-2xl text-humo">No hay pedidos pendientes. ¡Todo al día!</p>
                </>
              ) : (
                <>
                  <Search strokeWidth={1.25} className="mx-auto mb-4 h-14 w-14 text-tenue" />
                  <p className="font-display text-2xl text-humo">No se encontraron pedidos con esos filtros.</p>
                  <button onClick={() => { setBusqueda(''); setSoloDemorados(false); }} className="mt-4 text-sm text-oro underline-offset-4 hover:underline">
                    Limpiar filtros
                  </button>
                </>
              )}
            </div>
          )}

          {pedidosFiltrados.map((pedido) => {
            // Calcular minutos transcurridos
            const minutosEsperando = Math.floor((new Date().getTime() - new Date(pedido.creado_en).getTime()) / 60000);
            const estaTarde = minutosEsperando >= 15;

            // Estilos según el estado
            let barra = 'bg-oro'
            let borde = 'border-linea'
            let tagEstado = 'border-oro/50 bg-oro/10 text-oro-claro'
            let textoEstado = 'Nuevo'

            if (estaTarde) {
              barra = 'bg-vino'
              borde = 'border-vino/50'
              tagEstado = 'border-vino bg-granate text-marfil animate-pulse'
              textoEstado = '¡Demorado!'
            } else if (pedido.estado === 'en_cocina') {
              barra = 'bg-bruma'
              tagEstado = 'border-bruma/50 bg-bruma/10 text-bruma'
              textoEstado = 'En Preparación'
            }

            return (
              <div key={pedido.id} className={`panel relative flex flex-col overflow-hidden p-5 pl-6 ${borde}`}>
                <span className={`absolute inset-y-0 left-0 w-1 ${barra}`} />

                {/* Cabecera de la comanda */}
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <p className="text-sm text-humo">Mesa</p>
                    <h2 className="cifras font-display text-5xl font-semibold leading-none">{pedido.mesas?.numero_mesa}</h2>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${tagEstado}`}>
                      {estaTarde && <AlertTriangle strokeWidth={1.75} className="h-3 w-3" />}
                      {textoEstado}
                    </div>
                    <div className="cifras flex items-center gap-1.5 text-sm text-humo">
                      <Clock strokeWidth={1.5} className="h-4 w-4" />
                      {new Date(pedido.creado_en).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                {/* Lista de platos */}
                <div className="mb-5 flex-1 border-y border-linea py-2">
                  {pedido.pedido_detalles?.map((detalle: any, index: number) => (
                    <div key={index} className="flex items-baseline gap-3 border-b border-linea/60 py-2.5 last:border-0">
                      <span className="cifras w-10 shrink-0 font-display text-2xl font-semibold leading-none text-oro">
                        {detalle.cantidad}×
                      </span>
                      <span className="text-lg">{detalle.nombre_plato}</span>
                    </div>
                  ))}
                </div>

                {/* Nota del cliente */}
                {pedido.observaciones && (
                  <div className="mb-5 flex items-start gap-2 border-l-2 border-oro bg-oro/10 px-4 py-3">
                    <MessageSquare strokeWidth={1.5} className="mt-0.5 h-5 w-5 shrink-0 text-oro" />
                    <div>
                      <p className="mb-0.5 text-xs font-medium text-oro-claro">Nota del cliente</p>
                      <p className="text-sm leading-snug">{pedido.observaciones}</p>
                    </div>
                  </div>
                )}

                {/* Acción */}
                <button onClick={() => marcarListo(pedido.id)} className="btn btn-salvia w-full py-4 text-xl font-semibold">
                  <CheckCircle2 strokeWidth={1.75} className="h-6 w-6" /> Listo
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
