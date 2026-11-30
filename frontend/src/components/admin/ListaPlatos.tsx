'use client'
import { Search, Pencil, Trash2, UtensilsCrossed, EyeOff, Eye } from 'lucide-react'

interface ListaPlatosProps {
  productosFiltrados: any[]
  busqueda: string
  setBusqueda: (val: string) => void
  categoriaFiltro: string
  setCategoriaFiltro: (val: string) => void
  categorias: any[]
  onEditar: (prod: any) => void
  onEliminar: (id: number) => void
  onToggleDisponible: (id: number, actual: boolean) => void
}

export default function ListaPlatos({
  productosFiltrados,
  busqueda, setBusqueda,
  categoriaFiltro, setCategoriaFiltro,
  categorias,
  onEditar, onEliminar, onToggleDisponible
}: ListaPlatosProps) {
  return (
    <div className="panel overflow-hidden">
      {/* Búsqueda y filtros */}
      <div className="flex flex-col gap-3 border-b border-linea p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search strokeWidth={1.5} className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-tenue" />
          <input
            type="text"
            placeholder="Buscar plato..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="campo pl-10 text-sm"
          />
        </div>
        <select
          value={categoriaFiltro}
          onChange={(e) => setCategoriaFiltro(e.target.value)}
          className="campo text-sm sm:w-auto sm:min-w-[200px]"
        >
          <option value="Todas">Todas las categorías</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={cat.nombre}>{cat.nombre}</option>
          ))}
        </select>
      </div>

      {/* Lista de platos */}
      <div className="custom-scrollbar max-h-[700px] overflow-y-auto">
        {productosFiltrados.length === 0 ? (
          <div className="py-16 text-center">
            <UtensilsCrossed strokeWidth={1.25} className="mx-auto mb-3 h-12 w-12 text-tenue" />
            <p className="font-display text-xl">No se encontraron platos</p>
            <p className="mt-1 text-sm text-humo">Prueba con otros filtros o crea un nuevo plato.</p>
          </div>
        ) : (
          <ul className="divide-y divide-linea">
            {productosFiltrados.map((prod) => (
              <li
                key={prod.id}
                className={`flex flex-wrap items-center justify-between gap-4 p-4 transition-colors hover:bg-elevado/40 ${
                  !prod.disponible ? 'opacity-60' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-4">
                  {/* Imagen del plato */}
                  <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-elevado">
                    {prod.imagen_url ? (
                      <img
                        src={prod.imagen_url}
                        alt={prod.nombre}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <UtensilsCrossed strokeWidth={1.25} className="h-6 w-6 text-tenue" />
                      </div>
                    )}
                  </div>

                  {/* Información del plato */}
                  <div className="min-w-0">
                    <h3 className="flex items-center gap-2 font-display text-lg font-semibold leading-tight">
                      {prod.nombre}
                      {!prod.disponible && (
                        <span className="flex items-center gap-1 rounded-lg bg-vino/15 px-2 py-0.5 font-sans text-xs text-vino">
                          <EyeOff strokeWidth={1.5} className="h-3 w-3" /> Oculto
                        </span>
                      )}
                    </h3>
                    <div className="mt-1 flex items-center gap-3">
                      <span className="cifras text-oro">S/ {Number(prod.precio).toFixed(2)}</span>
                      <span className="rounded-full bg-elevado px-3 py-0.5 text-xs text-humo">
                        {prod.categoria || 'General'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleDisponible(prod.id, prod.disponible)}
                    className="btn btn-linea gap-1.5 px-3 py-2 text-xs"
                    title={prod.disponible ? 'Ocultar plato' : 'Mostrar plato'}
                  >
                    {prod.disponible ? <EyeOff strokeWidth={1.5} className="h-4 w-4" /> : <Eye strokeWidth={1.5} className="h-4 w-4" />}
                    <span className="hidden sm:inline">{prod.disponible ? 'Ocultar' : 'Mostrar'}</span>
                  </button>

                  <button
                    onClick={() => onEditar(prod)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-oro/15 text-oro transition-colors hover:bg-oro/25"
                    title="Editar plato"
                    aria-label="Editar plato"
                  >
                    <Pencil strokeWidth={1.5} className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => onEliminar(prod.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-vino/15 text-vino transition-colors hover:bg-vino/25"
                    title="Eliminar plato"
                    aria-label="Eliminar plato"
                  >
                    <Trash2 strokeWidth={1.5} className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
