import Image from 'next/image'
import Marca from './Marca'

// Portada de las vistas del cliente: foto del salón, logo y curva naranja
export default function CabeceraCliente() {
  return (
    <header className="relative h-40 w-full overflow-hidden">
      <Image src="/fondo-restaurante.jpg" alt="Restaurante" fill className="object-cover object-right" priority />
      <div className="velo-portada absolute inset-0" />

      <div className="absolute left-5 top-5">
        <Marca tamano="sm" />
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-12 w-full"
      >
        <path d="M0 40 C90 64 170 58 260 32 C310 17 360 10 400 16 L400 60 L0 60Z" className="fill-fondo" />
        <path d="M0 40 C90 64 170 58 260 32 C310 17 360 10 400 16" fill="none" strokeWidth="2.500" className="stroke-oro" />
      </svg>
    </header>
  )
}
