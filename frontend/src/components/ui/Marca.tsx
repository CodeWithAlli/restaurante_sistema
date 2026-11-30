// Logo: gorro de chef con tenedor y cuchillo
export function LogoIcono({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Gorro */}
      <path d="M14 27c-4.400-.700-8-4.300-8-8.700C6 13.300 9.800 9.500 14.500 9.500c.9 0 1.700.1 2.500.4C18.500 7.500 21 6 24 6s5.500 1.500 7 3.900c.8-.3 1.600-.4 2.500-.4 4.700 0 8.500 3.800 8.500 8.800 0 4.400-3.600 8-8 8.700" />
      <path d="M14 27v13a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V27" />
      {/* Tenedor */}
      <path d="M16.500 24v4.500a2.500 2.500 0 0 0 5 0V24M19 31v9" />
      {/* Cuchillo */}
      <path d="M29 40V24c2.500 1.200 4 3.700 4 7h-4" />
    </svg>
  )
}

const TAMANOS = {
  sm: { icono: 'h-9 w-9', texto: 'text-[15px] font-semibold leading-[1.15]' },
  md: { icono: 'h-12 w-12', texto: 'text-xl font-semibold leading-[1.15]' },
  lg: { icono: 'h-20 w-20 lg:h-24 lg:w-24', texto: 'font-serif text-5xl font-bold leading-[1.05] lg:text-6xl' },
}

export default function Marca({
  tamano = 'md',
  centrado = false,
}: {
  tamano?: 'sm' | 'md' | 'lg'
  centrado?: boolean
}) {
  const t = TAMANOS[tamano]
  return (
    <div className={`flex gap-3 ${centrado ? 'flex-col items-center text-center' : 'items-center'}`}>
      <LogoIcono className={`${t.icono} shrink-0 text-oro`} />
      <div className={`text-marfil ${t.texto}`}>
        <p>Restaurante</p>
        <p>Sistema</p>
      </div>
    </div>
  )
}
