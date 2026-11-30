'use client'
import { AlertTriangle } from 'lucide-react'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel }: ConfirmModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="panel animate-fade-in relative w-full max-w-md overflow-hidden bg-elevado p-6 shadow-2xl">
        <div className="absolute inset-x-0 top-0 h-0.5 bg-granate" />

        <div className="mb-4 mt-1 flex items-center gap-3">
          <AlertTriangle strokeWidth={1.5} className="h-6 w-6 text-vino" />
          <h3 className="font-display text-xl font-semibold">{title}</h3>
        </div>

        <p className="mb-6 text-humo">{message}</p>

        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="btn btn-linea">
            Cancelar
          </button>
          <button onClick={onConfirm} className="btn btn-granate">
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  )
}
