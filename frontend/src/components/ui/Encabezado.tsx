export default function Encabezado({
  titulo,
  descripcion,
  children,
}: {
  titulo: string
  descripcion?: string
  children?: React.ReactNode
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-linea pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-4xl font-medium leading-tight">{titulo}</h1>
        {descripcion && <p className="mt-1 text-humo">{descripcion}</p>}
      </div>
      {children}
    </header>
  )
}
