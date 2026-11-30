'use client'
import { useEffect } from 'react'

interface ToastProps {
  mensaje: string
  tipo?: 'exito' | 'error' | 'info'
  onClose: () => void
}

export default function Toast({ mensaje, tipo = 'exito', onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose()
    }, 3000) // Se cierra solo a los 3 segundos

    return () => clearTimeout(timer)
  }, [onClose])

  // Color según el tipo
  const estilos = {
    exito: { borde: 'border-salvia/60', icono: 'text-salvia' },
    error: { borde: 'border-vino/60', icono: 'text-vino' },
    info: { borde: 'border-bruma/60', icono: 'text-bruma' },
  }

  const iconos = {
    exito: '✓',
    error: '✕',
    info: 'ℹ',
  }

  return (
    <div
      role="status"
      className={`animate-fade-in fixed left-1/2 top-5 z-[100] flex -translate-x-1/2 items-center gap-3 rounded-xl border bg-elevado px-5 py-3.5 text-marfil shadow-2xl ${estilos[tipo].borde}`}
    >
      <span className={`text-lg ${estilos[tipo].icono}`}>{iconos[tipo]}</span>
      <p className="font-medium">{mensaje}</p>
      <button onClick={onClose} aria-label="Cerrar" className="ml-3 text-humo hover:text-marfil">✕</button>
    </div>
  )
}
