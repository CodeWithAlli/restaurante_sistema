'use client'
import { useState } from 'react'
import Image from 'next/image'
import {
  ShoppingCart, ChefHat, Plus, Minus, ChevronRight,
  Utensils, CupSoda, Flame, Trash2, X, Send,
  Cake, Salad, Coffee, ConciergeBell
} from 'lucide-react'
import CabeceraCliente from '../ui/CabeceraCliente'
import TarjetaMesa from '../ui/TarjetaMesa'

export default function MenuView({
  productos, categorias, mesaId,
  onEnviarPedido, onAbrirCarrito, onCerrarCarrito,
  mostrarCarrito, carrito, setCarrito, enviando
}: any) {
  const [categoriaActiva, setCategoriaActiva] = useState('Todos')
  const [observaciones, setObservaciones] = useState('')

  // Mapeo de iconos para las categorías
  const IconMap: any = { Flame, ChefHat, CupSoda, Utensils, Cake, Salad, Coffee }

  const agregarAlCarrito = (producto: any) => {
    const existe = carrito.find((item: any) => item.id === producto.id)
    if (existe) {
      setCarrito(carrito.map((item: any) => item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item))
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }])
    }
  }

  const quitarDelCarrito = (id: number) => {
    setCarrito(carrito.filter((item: any) => item.id !== id))
  }

  const reducirCantidad = (id: number) => {
    const item = carrito.find((i: any) => i.id === id)
    if (item && item.cantidad > 1) {
      setCarrito(carrito.map((i: any) => i.id === id ? { ...i, cantidad: i.cantidad - 1 } : i))
    } else {
      quitarDelCarrito(id)
    }
  }

  const productosFiltrados = categoriaActiva === 'Todos'
    ? productos
    : productos.filter((p: any) => p.categoria === categoriaActiva)

  const totalCarrito = carrito.reduce((acc: number, item: any) => acc + (item.precio * item.cantidad), 0)
  const cantidadTotal = carrito.reduce((a: number, b: any) => a + b.cantidad, 0)

  // Pastillas de categoría: la activa va en naranja con brillo
  const claseCategoria = (activa: boolean) =>
    `flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
      activa ? 'degradado-oro border-oro' : 'border-linea bg-panel text-marfil hover:border-oro/60'
    }`

  return (
    <div className="min-h-screen pb-32">

      {/* Portada y mesa */}
      <CabeceraCliente />
      <TarjetaMesa mesaId={mesaId} subtitulo="Toca un plato para agregar">
        <ConciergeBell strokeWidth={1.5} className="h-10 w-10 shrink-0 text-oro" />
      </TarjetaMesa>

      {/* Categorías */}
      <nav className="sticky top-0 z-30 bg-fondo/90 py-3 backdrop-blur">
        <div className="scrollbar-hide mx-auto flex max-w-2xl gap-2 overflow-x-auto px-4">
          <button onClick={() => setCategoriaActiva('Todos')} className={claseCategoria(categoriaActiva === 'Todos')}>
            <Utensils strokeWidth={1.5} className="h-4 w-4" /> Todos
          </button>
          {categorias.map((cat: any) => {
            const Icono = IconMap[cat.icono] || Utensils
            return (
              <button
                key={cat.id}
                onClick={() => setCategoriaActiva(cat.nombre)}
                className={claseCategoria(categoriaActiva === cat.nombre)}
              >
                <Icono strokeWidth={1.5} className="h-4 w-4" />
                {cat.nombre}
              </button>
            )
          })}
        </div>
      </nav>

      {/* Carta */}
      <ul className="mx-auto max-w-2xl space-y-3 px-4 pt-1">
        {productosFiltrados.map((prod: any) => (
          <li key={prod.id} className="panel flex items-center gap-4 p-3">
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-elevado">
              {prod.imagen_url ? (
                <Image src={prod.imagen_url} alt={prod.nombre} fill className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <Utensils strokeWidth={1.25} className="h-7 w-7 text-tenue" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-semibold leading-tight">{prod.nombre}</h3>
              <p className="cifras mt-1 font-semibold text-oro">S/ {Number(prod.precio).toFixed(2)}</p>
            </div>
            <button
              onClick={() => agregarAlCarrito(prod)}
              aria-label={`Agregar ${prod.nombre}`}
              className="degradado-oro flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-90"
            >
              <Plus strokeWidth={2} className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>

      {/* Barra flotante del carrito */}
      {carrito.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3">
          <div className="panel mx-auto flex max-w-md items-center justify-between gap-2 bg-fondo/95 p-3 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingCart strokeWidth={1.5} className="h-7 w-7 text-oro" />
                <span className="degradado-oro absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold">
                  {cantidadTotal}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold">Tu Pedido</p>
                <p className="text-xs text-humo">{cantidadTotal} platos agregados</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="border-l border-linea pl-3 text-right">
                <p className="text-xs text-humo">Total:</p>
                <p className="cifras font-display text-lg font-bold leading-none text-oro">S/ {totalCarrito.toFixed(2)}</p>
              </div>
              <button onClick={onAbrirCarrito} className="btn btn-oro rounded-full px-4 py-2.5 text-sm">
                Ver Pedido <ChevronRight strokeWidth={2} className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hoja del carrito */}
      {mostrarCarrito && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/75 backdrop-blur-sm">
          <div className="animate-slide-up mx-auto flex max-h-[88vh] w-full max-w-2xl flex-col rounded-t-3xl border-t border-linea bg-panel">

            <div className="flex items-center justify-between border-b border-linea p-5">
              <h2 className="font-display text-2xl font-semibold">Tu Pedido</h2>
              <button onClick={onCerrarCarrito} aria-label="Cerrar" className="p-2 text-humo transition-colors hover:text-marfil">
                <X strokeWidth={1.5} className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5">
              <ul className="divide-y divide-linea">
                {carrito.map((item: any) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-elevado">
                        {item.imagen_url ? (
                          <Image src={item.imagen_url} alt={item.nombre} fill className="object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Utensils strokeWidth={1.25} className="h-5 w-5 text-tenue" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-lg font-semibold leading-tight">{item.nombre}</p>
                        <p className="cifras text-sm text-oro">S/ {Number(item.precio).toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <div className="flex items-center rounded-full border border-linea">
                        <button onClick={() => reducirCantidad(item.id)} aria-label="Quitar uno" className="p-2 text-humo hover:text-marfil">
                          <Minus strokeWidth={1.75} className="h-4 w-4" />
                        </button>
                        <span className="cifras w-6 text-center font-semibold">{item.cantidad}</span>
                        <button onClick={() => agregarAlCarrito(item)} aria-label="Agregar uno" className="p-2 text-humo hover:text-marfil">
                          <Plus strokeWidth={1.75} className="h-4 w-4" />
                        </button>
                      </div>
                      <button onClick={() => quitarDelCarrito(item.id)} aria-label="Eliminar" className="p-2 text-vino/80 transition-colors hover:text-vino">
                        <Trash2 strokeWidth={1.5} className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Campo de observaciones */}
              <div className="py-4">
                <label className="etiqueta">Observaciones para la cocina (opcional)</label>
                <textarea
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder="Ej: Carne bien cocida, sin cebolla, poco picante..."
                  className="campo h-20 resize-none text-sm"
                />
              </div>
            </div>

            <div className="border-t border-linea p-5">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="text-humo">Total a pagar</span>
                <span className="cifras font-display text-3xl font-semibold text-oro-claro">S/ {totalCarrito.toFixed(2)}</span>
              </div>
              <div className="flex gap-3">
                <button onClick={onCerrarCarrito} className="btn btn-linea flex-1">
                  Seguir Agregando
                </button>
                <button onClick={() => onEnviarPedido(observaciones)} disabled={enviando} className="btn btn-oro flex-1">
                  {enviando ? 'Enviando...' : <>Enviar <Send strokeWidth={1.75} className="h-4 w-4" /></>}
                </button>
              </div>
              <button
                onClick={() => { setCarrito([]); setObservaciones(''); onCerrarCarrito(); }}
                className="mt-4 w-full text-sm text-vino/80 transition-colors hover:text-vino"
              >
                Cancelar Pedido Completo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
