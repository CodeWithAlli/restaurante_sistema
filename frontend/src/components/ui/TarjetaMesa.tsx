import IconoMesa from './IconoMesa'

// Tarjeta "MESA 04" que va debajo de la portada
export default function TarjetaMesa({
  mesaId,
  subtitulo,
  children,
}: {
  mesaId: string | string[] | number | undefined
  subtitulo: string
  children?: React.ReactNode
}) {
  const numero = String(mesaId ?? '').padStart(2, '0')

  return (
    <div className="relative z-10 mx-auto -mt-5 max-w-2xl px-4">
      <div className="panel flex items-center gap-4 p-4">
        <span className="degradado-oro flex h-14 w-14 shrink-0 items-center justify-center rounded-full">
          <IconoMesa className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-3xl font-bold uppercase leading-none">
            Mesa <span className="text-oro">{numero}</span>
          </h1>
          <p className="mt-1 text-sm text-humo">{subtitulo}</p>
        </div>
        {children}
      </div>
    </div>
  )
}
