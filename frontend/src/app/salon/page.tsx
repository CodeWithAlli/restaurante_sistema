'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import Navigation from '../../components/Navigation'
import { CheckCircle2, DollarSign, Bell, X, Check, Banknote, CreditCard, Wallet, Smartphone } from 'lucide-react'
import Encabezado from '../../components/ui/Encabezado'

const METODOS = [
  { id: 'efectivo', nombre: 'Efectivo', detalle: 'Pago en dinero físico', Icono: Banknote },
  { id: 'mercadopago', nombre: 'Mercado Pago', detalle: 'Pago con QR o app', Icono: Smartphone },
  { id: 'tarjeta', nombre: 'Tarjeta', detalle: 'Débito o crédito', Icono: CreditCard },
]

export default function SalonPage() {
  const [mesas, setMesas] = useState<any[]>([])
  const [alertaGlobal, setAlertaGlobal] = useState(false)
  const [mesaACobrar, setMesaACobrar] = useState<{ pedidoId: number, mesaId: number } | null>(null)
  const [metodoSeleccionado, setMetodoSeleccionado] = useState<string | null>(null)

  const fetchMesas = async () => {
    const { data, error } = await supabase
      .from('mesas')
      .select(`
        id, 
        numero_mesa, 
        estado, 
        alerta_mozo,
        pedidos (id, estado, total)
      `)
      .order('numero_mesa', { ascending: true })

    if (data) {
      setMesas(data)
      const hayAlerta = data.some((m: any) => m.alerta_mozo)
      setAlertaGlobal(hayAlerta)
    }
    if (error) console.error("Error mesas:", error)
  }

  useEffect(() => {
    fetchMesas()
    const intervalo = setInterval(() => fetchMesas(), 3000)

    const canal = supabase
      .channel('salon-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'mesas' }, () => fetchMesas())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, () => fetchMesas())
      .subscribe()

    return () => {
      clearInterval(intervalo)
      supabase.removeChannel(canal)
    }
  }, [])

  const atenderMesa = async (mesaId: number) => {
    await supabase.from('mesas').update({ alerta_mozo: false }).eq('id', mesaId)
    fetchMesas()
  }

  const entregarPedido = async (pedidoId: number) => {
    await supabase.from('pedidos').update({ estado: 'entregado' }).eq('id', pedidoId)
    fetchMesas()
  }

  const cobrarMesa = async (metodo: string) => {
    if (!mesaACobrar) return
    const { pedidoId, mesaId } = mesaACobrar

    try {
      // 1. Marcar el pedido como pagado
      const { error: errorPedido } = await supabase
        .from('pedidos')
        .update({ estado: 'pagado', metodo_pago: metodo })
        .eq('id', pedidoId)

      if (errorPedido) throw errorPedido

      // 2. Liberar la mesa en la base de datos
      const { error: errorMesa } = await supabase
        .from('mesas')
        .update({ estado: 'libre', alerta_mozo: false })
        .eq('id', mesaId)

      if (errorMesa) throw errorMesa

      // 3. Si todo sale bien, actualizamos la vista
      setMesaACobrar(null)
      fetchMesas() // Forzamos recarga inmediata

    } catch (error: any) {
      alert("Error al cobrar: " + error.message)
    }
  }

  return (
    <div className="min-h-screen pb-10">
      <Navigation />

      <div className="mx-auto max-w-7xl p-6">
        <Encabezado titulo="Salón / Mesero" descripcion="Controla el estado de las mesas y atiende los pedidos">
          {alertaGlobal && (
            <div role="alert" className="flex animate-pulse items-center gap-2 self-start rounded-full border border-vino/60 bg-vino/10 px-4 py-2 font-medium text-vino sm:self-auto">
              <Bell strokeWidth={1.5} className="h-4 w-4" />
              Hay mesas llamando
            </div>
          )}
        </Encabezado>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {mesas.map((mesa) => {
            const pedidoListo = mesa.pedidos?.find((p: any) => p.estado === 'listo')
            const pidioCuenta = mesa.pedidos?.find((p: any) => p.estado === 'pidio_cuenta')
            const pedidoActivo = mesa.pedidos?.find((p: any) => ['recibido', 'en_cocina', 'listo', 'pidio_cuenta'].includes(p.estado))

            let estilo = { barra: 'bg-linea', fondo: '', punto: 'bg-tenue', texto: 'text-humo', etiqueta: 'Libre' }

            if (mesa.alerta_mozo) {
              estilo = { barra: 'bg-vino', fondo: 'bg-vino/10 animate-pulse', punto: 'bg-vino', texto: 'text-vino', etiqueta: 'Llamando' }
            } else if (pidioCuenta) {
              estilo = { barra: 'bg-oro', fondo: 'bg-oro/5', punto: 'bg-oro', texto: 'text-oro-claro', etiqueta: 'Cuenta' }
            } else if (pedidoListo) {
              estilo = { barra: 'bg-salvia', fondo: 'bg-salvia/5', punto: 'bg-salvia', texto: 'text-salvia', etiqueta: 'Listo' }
            } else if (pedidoActivo) {
              estilo = { barra: 'bg-bruma', fondo: 'bg-bruma/5', punto: 'bg-bruma', texto: 'text-bruma', etiqueta: 'Ocupada' }
            }

            return (
              <div key={mesa.id} className={`panel relative flex min-h-44 flex-col overflow-hidden p-5 ${estilo.fondo}`}>
                <span className={`absolute inset-y-0 left-0 w-1 ${estilo.barra}`} />

                <div className="mb-5 flex items-start justify-between">
                  <div>
                    <p className="text-sm text-humo">Mesa</p>
                    <h2 className="cifras font-display text-5xl font-medium leading-none">{mesa.numero_mesa}</h2>
                  </div>
                  <span className={`flex items-center gap-2 text-sm font-medium ${estilo.texto}`}>
                    <span className={`h-2 w-2 rounded-full ${estilo.punto}`}></span>
                    {estilo.etiqueta}
                  </span>
                </div>

                <div className="mt-auto space-y-2">
                  {mesa.alerta_mozo && (
                    <button onClick={() => atenderMesa(mesa.id)} className="btn btn-granate w-full">
                      <Bell strokeWidth={1.5} className="h-4 w-4" /> Atender Llamado
                    </button>
                  )}

                  {pidioCuenta && (
                    <button onClick={() => setMesaACobrar({ pedidoId: pidioCuenta.id, mesaId: mesa.id })} className="btn btn-oro w-full">
                      <DollarSign strokeWidth={1.75} className="h-4 w-4" /> Cobrar / Cerrar
                    </button>
                  )}

                  {pedidoListo && !pidioCuenta && (
                    <button onClick={() => entregarPedido(pedidoListo.id)} className="btn btn-salvia w-full">
                      <CheckCircle2 strokeWidth={1.75} className="h-4 w-4" /> Entregar Pedido
                    </button>
                  )}

                  {!pedidoListo && !pidioCuenta && pedidoActivo && !mesa.alerta_mozo && (
                    <div className="rounded-md bg-bruma/10 py-2.5 text-center text-sm text-bruma">
                      En preparación...
                    </div>
                  )}

                  {!pedidoActivo && !mesa.alerta_mozo && (
                    <div className="rounded-md border border-dashed border-linea py-2.5 text-center text-sm text-humo">
                      Mesa Libre
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* MODAL DE MÉTODO DE PAGO */}
      {mesaACobrar && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="panel animate-fade-in w-full max-w-2xl overflow-hidden bg-elevado shadow-2xl">

            <div className="p-8 pb-0">
              <div className="flex items-center gap-4">
                <Wallet strokeWidth={1.25} className="h-9 w-9 text-oro" />
                <div>
                  <h3 className="font-display text-3xl font-medium">¿Cómo pagó el cliente?</h3>
                  <p className="mt-1 text-sm text-humo">Selecciona el método de pago del pedido.</p>
                </div>
              </div>
              <div className="hilo mt-6" />
            </div>

            <div className="grid grid-cols-1 gap-4 p-8 md:grid-cols-3">
              {METODOS.map(({ id, nombre, detalle, Icono }) => (
                <button
                  key={id}
                  onClick={() => setMetodoSeleccionado(id)}
                  className={`flex flex-col items-center justify-center gap-3 rounded-lg border p-6 transition-colors ${
                    metodoSeleccionado === id
                      ? 'border-oro bg-oro/10'
                      : 'border-linea bg-fondo hover:border-oro/60'
                  }`}
                >
                  <Icono strokeWidth={1.25} className={`h-10 w-10 ${metodoSeleccionado === id ? 'text-oro-claro' : 'text-humo'}`} />
                  <span className="font-display text-2xl font-medium">{nombre}</span>
                  <span className="text-center text-xs text-humo">{detalle}</span>
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-3 border-t border-linea p-5">
              <button onClick={() => { setMesaACobrar(null); setMetodoSeleccionado(null); }} className="btn btn-linea">
                <X strokeWidth={1.5} className="h-5 w-5" /> Cancelar
              </button>

              <button
                onClick={() => cobrarMesa(metodoSeleccionado!)}
                disabled={!metodoSeleccionado}
                className="btn btn-oro px-6"
              >
                <Check strokeWidth={1.75} className="h-5 w-5" /> Confirmar Pago
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
