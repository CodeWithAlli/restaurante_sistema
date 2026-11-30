'use client'
import { Check, ChefHat, ConciergeBell, HandPlatter, Bell, Receipt, Utensils, MessageCircle } from 'lucide-react'
import Image from 'next/image'
import CabeceraCliente from '../ui/CabeceraCliente'
import TarjetaMesa from '../ui/TarjetaMesa'

// Un icono por etapa del pedido (recibido, en cocina, listo, entregado)
const ICONOS_ESTADO = [Check, ChefHat, ConciergeBell, HandPlatter]

export default function PedidoView({
  pedidoActivo, mesaId, mozoLlamado,
  onLlamarMozo, onPedirCuenta
}: any) {

  const estados = ['recibido', 'en_cocina', 'listo', 'entregado']
  const estadoActualIndex = estados.indexOf(pedidoActivo.estado === 'pidio_cuenta' ? 'entregado' : pedidoActivo.estado)

  // Calcular total (por si el pedido no lo trae en la data)
  const totalPedido = pedidoActivo.total || pedidoActivo.pedido_detalles?.reduce((acc: number, det: any) => acc + (det.precio_unitario * det.cantidad), 0) || 0

  return (
    <div className="min-h-screen pb-44">

      <CabeceraCliente />
      <TarjetaMesa mesaId={mesaId} subtitulo="Tu pedido está en curso" />

      <div className="mx-auto mt-4 max-w-2xl space-y-4 px-4">

        {/* Estado del pedido */}
        <section className="panel p-5">
          <div className="mb-6 flex items-center gap-4">
            <ConciergeBell strokeWidth={1.5} className="h-9 w-9 shrink-0 text-oro" />
            <div>
              <h2 className="font-display text-xl font-semibold leading-tight">Estado del Pedido</h2>
              <p className="text-sm text-humo">Sigue el progreso de tu pedido</p>
            </div>
          </div>

          {/* Progreso */}
          <div className="relative mb-2 flex justify-between">
            <div className="absolute left-6 right-6 top-6 h-0.5 -translate-y-1/2 bg-linea" />
            <div
              className="absolute left-6 top-6 h-0.5 -translate-y-1/2 bg-oro transition-all duration-500"
              style={{ width: `calc((100% - 3rem) * ${Math.max(estadoActualIndex, 0) / (estados.length - 1)})` }}
            />
            {estados.map((estado, index) => {
              const completado = index <= estadoActualIndex
              const Icono = ICONOS_ESTADO[index]
              return (
                <div key={estado} className="relative z-10 flex w-[4.5rem] flex-col items-center gap-2">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-full border-2 ${
                    index === 0 && completado
                      ? 'degradado-oro border-oro'
                      : completado
                        ? 'border-oro bg-[#2a1a10] text-oro shadow-[0_0_18px_rgba(255,122,26,.4)]'
                        : 'border-linea bg-panel text-tenue'
                  }`}>
                    <Icono strokeWidth={1.75} className="h-5 w-5" />
                  </div>
                  <span className={`text-center text-xs capitalize ${completado ? 'text-marfil' : 'text-tenue'}`}>
                    {estado.replace('_', ' ')}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Aviso de cuenta */}
          {pedidoActivo.estado === 'pidio_cuenta' && (
            <div className="mt-6 flex items-center gap-4 rounded-xl border border-oro/40 bg-oro/10 p-4">
              <Bell strokeWidth={1.5} className="h-9 w-9 shrink-0 text-oro" />
              <div>
                <p className="font-semibold">Has pedido la cuenta.</p>
                <p className="text-sm text-humo">Un mozo se acercará en breve.</p>
              </div>
            </div>
          )}
        </section>

        {/* Detalle del pedido */}
        <section className="panel p-5">
          <h2 className="mb-2 flex items-center gap-3 font-display text-xl font-semibold">
            <Receipt strokeWidth={1.5} className="h-6 w-6 text-oro" />
            Detalle del Pedido
          </h2>

          <ul className="divide-y divide-linea">
            {pedidoActivo.pedido_detalles?.map((det: any) => (
              <li key={det.id} className="flex items-center gap-4 py-3">
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-elevado">
                  {det.productos?.imagen_url ? (
                    <Image src={det.productos.imagen_url} alt={det.nombre_plato} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Utensils strokeWidth={1.25} className="h-6 w-6 text-tenue" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-display text-base font-semibold leading-tight">{det.nombre_plato}</p>
                  <span className="cifras mt-1 inline-block rounded-lg bg-elevado px-2 py-0.5 text-xs font-medium text-humo">x{det.cantidad}</span>
                </div>

                <p className="cifras font-display font-semibold text-oro">S/ {Number(det.precio_unitario).toFixed(2)}</p>
              </li>
            ))}
          </ul>

          {/* Total */}
          <div className="mt-1 flex items-baseline justify-between border-t border-linea pt-4">
            <span className="font-display text-xl font-semibold">Total</span>
            <span className="cifras font-display text-2xl font-bold text-oro">S/ {Number(totalPedido).toFixed(2)}</span>
          </div>
        </section>

      </div>

      {/* Acciones fijas (abajo) */}
      <div className="fixed inset-x-0 bottom-0 z-50 bg-gradient-to-t from-fondo via-fondo/95 to-transparent px-4 pb-4 pt-8">
        <div className="mx-auto flex max-w-2xl flex-col gap-2">

          {/* Mensaje de ayuda si aún no puede pedir cuenta */}
          {pedidoActivo.estado !== 'entregado' && (
            <p className="text-center text-xs text-humo">
              {pedidoActivo.estado === 'recibido' || pedidoActivo.estado === 'en_cocina'
                ? "Tu comida se está preparando..."
                : "El mozo está llevando tu pedido a la mesa..."}
            </p>
          )}

          <div className="flex w-full gap-3">
            <button onClick={onLlamarMozo} disabled={mozoLlamado} className="btn btn-linea flex-1 py-3.5">
              <MessageCircle strokeWidth={1.5} className="h-5 w-5" />
              {mozoLlamado ? 'Mozo avisado' : 'Contactar Mozo'}
            </button>

            <button
              onClick={onPedirCuenta}
              // SOLO SE HABILITA SI EL ESTADO ES 'ENTREGADO'
              disabled={pedidoActivo.estado !== 'entregado'}
              className="btn btn-oro flex-1 py-3.5"
            >
              <Receipt strokeWidth={1.5} className="h-5 w-5" />
              {pedidoActivo.estado === 'entregado' ? 'Pedir Cuenta' : 'Espera tu comida...'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
