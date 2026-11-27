'use client'
import { useState } from 'react'
import Image from 'next/image'
import {
  ShoppingCart, ChefHat, Plus, Minus, ChevronRight,
  Utensils, CupSoda, Flame, Trash2, X, Send,
  Cake, Salad, Coffee
} from 'lucide-react'
import Marca from '../ui/Marca'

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

  const claseCategoria = (activa: boolean) =>
    `flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 py-4 text-[15px] transition-colors ${
      activa ? 'border-oro text-oro-claro' : 'border-transparent text-humo hover:text-marfil'
    }`

  return (
    <div className="min-h-screen pb-32">

      {/* Portada */}
      <header className="relative h-56 w-full overflow-hidden">
        <Image src="/fondo-restaurante.jpg" alt="Restaurante" fill className="object-cover" priority />
        <div className="velo-portada absolute inset-0" />

        <div className="absolute left-6 top-6">
          <Marca tamano="sm" />
        </div>

        <div className="absolute bottom-5 left-6 right-6">
          <h1 className="font-display text-5xl font-medium leading-none">Mesa {mesaId}</h1>
          <div className="hilo my-3 w-20" />
          <p className="text-sm text-humo">Toca un plato para agregar</p>
        </div>
      </header>

      {/* Categorías */}
      <nav className="sticky top-0 z-30 border-b border-linea bg-fondo/95 backdrop-blur">
        <div className="scrollbar-hide flex gap-6 overflow-x-auto px-6">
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
      <ul className="mx-auto max-w-2xl divide-y divide-linea px-6">
        {productosFiltrados.map((prod: any) => (
          <li key={prod.id} className="flex items-center gap-4 py-5">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded bg-elevado">
              {prod.imagen_url ? (
                <Image src={prod.imagen_url} alt={prod.nombre} fill className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <Utensils strokeWidth={1.25} className="h-7 w-7 text-tenue" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-2xl font-medium leading-tight">{prod.nombre}</h3>
              <p className="cifras mt-1 text-oro">S/ {Number(prod.precio).toFixed(2)}</p>
            </div>
            <button
              onClick={() => agregarAlCarrito(prod)}
              aria-label={`Agregar ${prod.nombre}`}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-oro text-oro transition hover:bg-oro hover:text-fondo active:scale-90"
            >
              <Plus strokeWidth={1.5} className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>

      {/* Barra flotante del carrito */}
      {carrito.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-oro/40 bg-fondo/95 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-md items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingCart strokeWidth={1.5} className="h-6 w-6 text-oro" />
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-oro px-1 text-xs font-semibold text-fondo">
                  {cantidadTotal}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium">Tu Pedido</p>
                <p className="text-xs text-humo">{cantidadTotal} platos</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-humo">Total:</p>
                <p className="cifras font-display text-2xl font-semibold leading-none text-oro-claro">S/ {totalCarrito.toFixed(2)}</p>
              </div>
              <button onClick={onAbrirCarrito} className="btn btn-oro">
                Ver Pedido <ChevronRight strokeWidth={1.75} className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hoja del carrito */}
      {mostrarCarrito && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/75 backdrop-blur-sm">
          <div className="animate-slide-up mx-auto flex max-h-[88vh] w-full max-w-2xl flex-col rounded-t-2xl border-t border-oro/30 bg-panel">

            <div className="flex items-center justify-between border-b border-linea p-5">
              <h2 className="font-display text-3xl font-medium">Tu Pedido</h2>
              <button onClick={onCerrarCarrito} aria-label="Cerrar" className="p-2 text-humo transition-colors hover:text-marfil">
                <X strokeWidth={1.5} className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5">
              <ul className="divide-y divide-linea">
                {carrito.map((item: any) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-elevado">
                        {item.imagen_url ? (
                          <Image src={item.imagen_url} alt={item.nombre} fill className="object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Utensils strokeWidth={1.25} className="h-5 w-5 text-tenue" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-lg font-medium leading-tight">{item.nombre}</p>
                        <p className="cifras text-sm text-oro">S/ {Number(item.precio).toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <div className="flex items-center rounded-md border border-linea">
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
                <span className="cifras font-display text-4xl font-semibold text-oro-claro">S/ {totalCarrito.toFixed(2)}</span>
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
