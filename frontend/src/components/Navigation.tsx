'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard, UtensilsCrossed, ChefHat, Users,
  QrCode, Bell, ChevronDown, LogOut
} from 'lucide-react'
import { useEffect, useState } from 'react'
import Marca from './ui/Marca'

export default function Navigation() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  // Obtener el email del usuario logueado
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setUserEmail(user.email ?? 'Admin')
    }
    getUser()
  }, [supabase])

  const cerrarSesion = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  // Enlaces del menú (Dashboard apunta a /caja)
  const links = [
    { href: '/caja', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin', label: 'Menú', icon: UtensilsCrossed },
    { href: '/cocina', label: 'Cocina', icon: ChefHat },
    { href: '/salon', label: 'Salón', icon: Users },
    { href: '/qr', label: 'QRs', icon: QrCode },
  ]

  const claseEnlace = (activo: boolean) =>
    `flex items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors ${
      activo
        ? 'border-oro bg-gradient-to-t from-oro/15 to-transparent text-oro'
        : 'border-transparent text-humo hover:text-marfil'
    }`

  return (
    <nav className="sticky top-0 z-50 border-b border-linea bg-fondo/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">

        {/* Marca */}
        <Marca tamano="sm" />

        {/* Enlaces centrales */}
        <div className="hidden h-full md:flex">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <Link key={link.label} href={link.href} className={claseEnlace(pathname === link.href)}>
                <Icon strokeWidth={1.5} className="h-4 w-4" />
                {link.label}
              </Link>
            )
          })}
        </div>

        {/* Zona derecha: notificaciones y usuario */}
        <div className="flex items-center gap-3">
          <button aria-label="Notificaciones" className="relative p-2 text-humo transition-colors hover:text-marfil">
            <Bell strokeWidth={1.5} className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-oro"></span>
          </button>

          {/* Usuario con menú desplegable */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 rounded-full border border-linea py-1.5 pl-1.5 pr-3 transition-colors hover:border-oro/60"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-oro/60 bg-oro/15 font-display text-sm font-semibold text-oro">
                A
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-medium leading-none">Administrador</span>
                <span className="block text-[10px] text-humo">Admin</span>
              </span>
              <ChevronDown strokeWidth={1.5} className="h-4 w-4 text-humo" />
            </button>

            {menuOpen && (
              <div className="panel animate-fade-in absolute right-0 mt-2 w-56 bg-elevado py-2 shadow-2xl">
                <div className="mb-1 border-b border-linea px-4 py-2">
                  <p className="text-xs text-humo">Logueado como:</p>
                  <p className="truncate text-sm font-medium">{userEmail}</p>
                </div>
                <button
                  onClick={cerrarSesion}
                  className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-vino transition-colors hover:bg-vino/10"
                >
                  <LogOut strokeWidth={1.5} className="h-4 w-4" />
                  Cerrar Sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enlaces en móvil */}
      <div className="scrollbar-hide flex overflow-x-auto border-t border-linea md:hidden">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <Link key={link.label} href={link.href} className={`shrink-0 py-3 ${claseEnlace(pathname === link.href)}`}>
              <Icon strokeWidth={1.5} className="h-4 w-4" />
              {link.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
