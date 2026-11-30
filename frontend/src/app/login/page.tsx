'use client'
import { useState } from 'react'
import { createClient } from '../../lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Mail, Lock, Eye, EyeOff, ArrowRight, QrCode } from 'lucide-react'
import Marca from '../../components/ui/Marca'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setCargando(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError('Credenciales incorrectas. Intenta de nuevo.')
      setCargando(false)
    } else {
      router.push('/admin')
      router.refresh()
    }
  }

  return (
    <main className="relative flex min-h-screen w-full items-center">

      {/* Imagen de fondo con velo oscuro */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/fondo-restaurante.jpg"
          alt="Restaurante Fondo"
          fill
          className="object-cover"
          priority
        />
        <div className="velo-login absolute inset-0" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-6 py-12 lg:flex-row lg:justify-between">

        {/* Marca de la izquierda (solo en pantallas grandes) */}
        <div className="hidden max-w-md text-center lg:block">
          <Marca tamano="lg" centrado />
          <p className="mt-6 text-lg text-marfil/90">Gestión de Menú • Mesas • Pedidos</p>
        </div>

        {/* Tarjeta de acceso */}
        <div className="panel w-full max-w-md rounded-3xl bg-panel/70 p-8 shadow-2xl backdrop-blur-xl">

          <div className="mb-8 flex justify-center lg:hidden">
            <Marca tamano="md" />
          </div>

          <div className="mb-8 text-center">
            <h2 className="font-display text-2xl font-semibold">Acceso al Sistema</h2>
            <p className="mt-2 text-sm text-humo">Ingresa tus credenciales para administrar</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="etiqueta">Email</label>
              <div className="relative">
                <Mail strokeWidth={1.5} className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-tenue" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="campo pl-12"
                  placeholder="admin@restaurante.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="etiqueta">Contraseña</label>
              <div className="relative">
                <Lock strokeWidth={1.5} className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-tenue" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="campo pl-12 pr-12"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-tenue transition-colors hover:text-marfil"
                >
                  {showPassword ? <EyeOff strokeWidth={1.5} className="h-5 w-5" /> : <Eye strokeWidth={1.5} className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-vino/40 bg-vino/10 p-3 text-center text-sm font-medium text-vino">
                {error}
              </div>
            )}

            <button type="submit" disabled={cargando} className="btn btn-oro mt-2 w-full py-3.5 text-base">
              {cargando ? 'Ingresando...' : <>Ingresar <ArrowRight strokeWidth={2} className="h-5 w-5" /></>}
            </button>
          </form>

          <div className="mt-8 flex items-center gap-4 border-t border-linea/60 pt-6">
            <QrCode strokeWidth={1.25} className="h-12 w-12 shrink-0 text-marfil" />
            <p className="text-sm">
              <span className="font-semibold">¿Eres cliente?</span> <br />
              <span className="text-humo">Escanea el QR de tu mesa para ver el menú.</span>
            </p>
          </div>

        </div>
      </div>
    </main>
  )
}
