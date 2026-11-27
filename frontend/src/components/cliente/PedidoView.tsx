'use client'
import { Clock, CheckCircle2, Bell, Receipt, Utensils, ChefHat, ShoppingBag } from 'lucide-react'
import Image from 'next/image'
import Marca from '../ui/Marca'

export default function PedidoView({
  pedidoActivo, mesaId, mozoLlamado,
  onLlamarMozo, onPedirCuenta
}: any) {

  const estados = ['recibido', 'en_cocina', 'listo', 'entregado']
  const estadoActualIndex = estados.indexOf(pedidoActivo.estado === 'pidio_cuenta' ? 'entregado' : pedidoActivo.estado)

  // Calcular total (por si el pedido no lo trae en la data)
  const totalPedido = pedidoActivo.total || pedidoActivo.pedido_detalles?.reduce((acc: number, det: any) => acc + (det.precio_unitario * det.cantidad), 0) || 0

  return (
    <div className="min-h-screen pb-36">

      {/* Portada */}
      <header className="relative h-44 w-full overflow-hidden">
        <Image src="/fondo-restaurante.jpg" alt="Restaurante" fill className="object-cover" priority />
        <div className="velo-portada absolute inset-0" />

        <div className="absolute left-6 top-6">
          <Marca tamano="sm" />
        </div>

        <div className="absolute bottom-5 left-6 right-6">
          <h1 className="font-display text-5xl font-medium leading-none">Mesa {mesaId}</h1>
          <div className="hilo my-3 w-20" />
          <p className="text-sm text-humo">Tu pedido está en curso</p>
        </div>
      </header>

      <div className="mx-auto mt-6 max-w-2xl space-y-5 px-4">

        {/* Estado del pedido */}
        <section className="panel p-5">
          <h2 className="mb-6 font-display text-2xl font-medium">Estado del Pedido</h2>

          {/* Progreso */}
          <div className="relative mb-2 flex justify-between">
            <div className="absolute left-5 right-5 top-5 h-px bg-linea" />
            <div
              className="absolute left-5 top-5 h-px bg-oro transition-all duration-500"
              style={{ width: `calc((100% - 2.5rem) * ${Math.max(estadoActualIndex, 0) / (estados.length - 1)})` }}
            />
            {estados.map((estado, index) => {
              const completado = index <= estadoActualIndex
              return (
                <div key={estado} className="relative z-10 flex w-16 flex-col items-center gap-2">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                    completado
                      ? 'border-oro bg-oro text-fondo'
                      : 'border-linea bg-panel text-tenue'
                  }`}>
                    {completado ? (
                      index === 1 ? <ChefHat strokeWidth={1.75} className="h-5 w-5" /> :
                        index === 2 ? <ShoppingBag strokeWidth={1.75} className="h-5 w-5" /> :
                          <CheckCircle2 strokeWidth={1.75} className="h-5 w-5" />
                    ) : (
                      <Clock strokeWidth={1.5} className="h-4 w-4" />
                    )}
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
            <div className="mt-6 flex items-center gap-3 rounded-md border border-oro/40 bg-oro/10 p-3">
              <Bell strokeWidth={1.5} className="h-5 w-5 shrink-0 text-oro" />
              <div>
                <p className="text-sm font-medium text-oro-claro">Has pedido la cuenta.</p>
                <p className="text-xs text-humo">Un mozo se acercará en breve.</p>
              </div>
            </div>
          )}
        </section>

        {/* Detalle del pedido */}
        <section className="panel p-5">
          <h2 className="mb-2 flex items-center gap-2 font-display text-2xl font-medium">
            <Receipt strokeWidth={1.5} className="h-5 w-5 text-oro" />
            Detalle del Pedido
          </h2>

          <ul className="divide-y divide-linea">
            {pedidoActivo.pedido_detalles?.map((det: any) => (
              <li key={det.id} className="flex items-center gap-3 py-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded bg-elevado">
                  {det.productos?.imagen_url ? (
                    <Image src={det.productos.imagen_url} alt={det.nombre_plato} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Utensils strokeWidth={1.25} className="h-6 w-6 text-tenue" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <p className="font-display text-lg font-medium leading-tight">{det.nombre_plato}</p>
                  <p className="cifras mt-0.5 text-sm text-humo">× {det.cantidad}</p>
                </div>

                <p className="cifras text-oro">S/ {Number(det.precio_unitario).toFixed(2)}</p>
              </li>
            ))}
          </ul>

          {/* Total */}
          <div className="mt-2 flex items-baseline justify-between border-t border-linea pt-4">
            <span className="text-humo">Total</span>
            <span className="cifras font-display text-4xl font-semibold text-oro-claro">S/ {Number(totalPedido).toFixed(2)}</span>
          </div>
        </section>

      </div>

      {/* Acciones fijas (abajo) */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-linea bg-fondo/95 px-4 py-3 backdrop-blur-md">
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
              <Bell strokeWidth={1.5} className="h-5 w-5" />
              {mozoLlamado ? 'Mozo avisado' : 'Llamar Mozo'}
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
