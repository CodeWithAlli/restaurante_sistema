import { ChefHat } from 'lucide-react'

const TAMANOS = {
  sm: { icono: 'h-5 w-5', nombre: 'text-xl', sub: 'text-[11px]' },
  md: { icono: 'h-7 w-7', nombre: 'text-3xl', sub: 'text-xs' },
  lg: { icono: 'h-12 w-12', nombre: 'text-6xl', sub: 'text-base' },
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
      <ChefHat strokeWidth={1.25} className={`${t.icono} shrink-0 text-oro`} />
      <div className="leading-none">
        <p className={`font-display font-medium text-marfil ${t.nombre}`}>Restaurante</p>
        <p className={`mt-1 tracking-wide text-humo ${t.sub}`}>Sistema</p>
      </div>
    </div>
  )
}
