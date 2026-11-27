'use client'
import { useState } from 'react'
import { createClient } from '../../lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Mail, Lock, Eye, EyeOff, LogIn, QrCode } from 'lucide-react'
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

        {/* Texto de la izquierda (solo en pantallas grandes) */}
        <div className="hidden max-w-md lg:block">
          <Marca tamano="lg" />
          <div className="hilo my-8 w-28" />
          <p className="font-display text-3xl leading-snug text-marfil/85">
            Gestión de menú, mesas y pedidos
          </p>
        </div>

        {/* Tarjeta de acceso */}
        <div className="panel w-full max-w-md bg-panel/85 p-8 shadow-2xl backdrop-blur-xl">

          <div className="mb-8 flex justify-center lg:hidden">
            <Marca tamano="md" />
          </div>

          <div className="mb-8">
            <h2 className="font-display text-4xl font-medium">Acceso al sistema</h2>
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
              <div role="alert" className="rounded-md border border-vino/40 bg-vino/10 p-3 text-center text-sm font-medium text-vino">
                {error}
              </div>
            )}

            <button type="submit" disabled={cargando} className="btn btn-oro mt-2 w-full py-3.5 text-base">
              {cargando ? 'Ingresando...' : <>Ingresar <LogIn strokeWidth={1.75} className="h-5 w-5" /></>}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-linea" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-panel px-4 text-tenue">o</span>
            </div>
          </div>

          <div className="text-center">
            <QrCode strokeWidth={1.25} className="mx-auto mb-3 h-8 w-8 text-oro" />
            <p className="text-sm text-humo">
              ¿Eres cliente? <br />
              <span className="text-marfil/80">Escanea el código QR de tu mesa para ver el menú.</span>
            </p>
          </div>

        </div>
      </div>
    </main>
  )
}
