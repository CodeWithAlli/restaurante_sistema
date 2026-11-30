import type { LucideIcon } from 'lucide-react'

export default function Encabezado({
  titulo,
  descripcion,
  Icono,
  children,
}: {
  titulo: string
  descripcion?: string
  Icono?: LucideIcon
  children?: React.ReactNode
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        {Icono && <Icono strokeWidth={1.75} className="h-10 w-10 shrink-0 text-oro" />}
        <div>
          <h1 className="font-display text-3xl font-semibold leading-tight text-oro">{titulo}</h1>
          {descripcion && <p className="mt-0.5 text-sm text-humo">{descripcion}</p>}
        </div>
      </div>
      {children}
    </header>
  )
}
