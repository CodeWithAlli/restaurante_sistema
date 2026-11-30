import Image from 'next/image'
import Link from 'next/link'
import { ConciergeBell, ClipboardList, BarChart3, ArrowRight } from 'lucide-react'
import { LogoIcono } from '../components/ui/Marca'
import IconoMesa from '../components/ui/IconoMesa'

// Los cuatro módulos que se muestran bajo el título
const MODULOS = [
  { nombre: 'Menú', Icono: ConciergeBell },
  { nombre: 'Mesas', Icono: IconoMesa },
  { nombre: 'Pedidos', Icono: ClipboardList },
  { nombre: 'Reportes', Icono: BarChart3 },
]

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">

      {/* Foto de fondo + velo oscuro para que el texto se lea bien */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/fondo-restaurante.jpg"   // pon aquí tu foto (sin texto), en la carpeta public/
          alt=""
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-fondo/70 via-fondo/55 to-fondo/85" />
      </div>

      {/* Curva naranja decorativa (esquina inferior derecha) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 160"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 right-0 z-0 hidden h-32 w-[55%] sm:block"
      >
        <path d="M0 150 C180 160 320 110 480 70 C600 40 720 30 800 40" fill="none" strokeWidth="3" className="stroke-oro" style={{ filter: 'drop-shadow(0 0 8px rgb(255 122 26 / .7))' }} />
        <path d="M0 158 C200 168 340 125 500 90 C620 64 730 56 800 62" fill="none" strokeWidth="1.5" className="stroke-oro/50" />
      </svg>

      {/* Contenido */}
      <div className="relative z-10 flex flex-col items-center">
        <LogoIcono className="h-20 w-20 text-oro sm:h-24 sm:w-24" />

        <h1 className="mt-4 font-serif text-5xl font-bold leading-[1.05] sm:text-7xl">
          <span className="block text-marfil">Restaurante</span>
          <span className="mt-1 flex items-center justify-center gap-4 text-oro">
            <span aria-hidden="true" className="hidden h-px w-16 bg-oro sm:block" />
            Sistema
            <span aria-hidden="true" className="hidden h-px w-16 bg-oro sm:block" />
          </span>
        </h1>

        <p className="mt-6 text-xs font-medium uppercase tracking-[0.35em] text-marfil/85 sm:text-sm">
          Gestión integral de tu restaurante
        </p>

        {/* Módulos */}
        <ul className="mt-10 flex items-start justify-center divide-x divide-oro/50">
          {MODULOS.map(({ nombre, Icono }) => (
            <li key={nombre} className="flex w-20 flex-col items-center gap-2 sm:w-28">
              <Icono strokeWidth={1.5} className="h-8 w-8 text-oro" />
              <span className="text-sm text-marfil">{nombre}</span>
            </li>
          ))}
        </ul>

        <Link href="/login" className="btn btn-oro mt-10 rounded-full px-8 py-4 text-lg">
          Ingresar al Sistema <ArrowRight strokeWidth={2} className="h-5 w-5" />
        </Link>
      </div>
    </main>
  )
}
