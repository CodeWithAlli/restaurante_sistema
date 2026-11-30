'use client'
import { useState } from 'react'
import { Plus, UploadCloud, Image as ImageIcon, X, Tag, Trash2, AlertTriangle } from 'lucide-react'

interface FormularioPlatoProps {
  nombre: string
  setNombre: (val: string) => void
  precio: string
  setPrecio: (val: string) => void
  categoria: string
  setCategoria: (val: string) => void
  categorias: any[]
  onAgregarCategoria: (nuevaCat: string) => Promise<void>
  onEliminarCategoria: (nombreCat: string) => Promise<void>
  archivo: File | null
  setArchivo: (file: File | null) => void
  subiendo: boolean
  productoEditando: any | null
  onSubmit: (e: React.FormEvent) => void
  onCancelar: () => void
}

export default function FormularioPlato({
  nombre, setNombre,
  precio, setPrecio,
  categoria, setCategoria,
  categorias,
  onAgregarCategoria,
  onEliminarCategoria,
  archivo, setArchivo,
  subiendo,
  productoEditando,
  onSubmit,
  onCancelar
}: FormularioPlatoProps) {

  const [mostrandoNuevaCat, setMostrandoNuevaCat] = useState(false)
  const [nuevaCat, setNuevaCat] = useState('')
  const [mostrandoConfirmacion, setMostrandoConfirmacion] = useState(false)

  const handleCrearCategoria = async () => {
    if (!nuevaCat.trim()) return
    await onAgregarCategoria(nuevaCat.trim())
    setCategoria(nuevaCat.trim())
    setNuevaCat('')
    setMostrandoNuevaCat(false)
  }

  const confirmarEliminarCategoria = async () => {
    if (!categoria) return
    await onEliminarCategoria(categoria)
    setCategoria('')
    setMostrandoConfirmacion(false)
  }

  return (
    <>
      <div className="panel sticky top-24 p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">{productoEditando ? 'Editar Plato' : 'Agregar Nuevo Plato'}</h2>
          {productoEditando && (
            <button onClick={onCancelar} aria-label="Cancelar edición" className="p-1.5 text-humo transition-colors hover:text-marfil">
              <X strokeWidth={1.5} className="h-5 w-5" />
            </button>
          )}
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {/* Nombre del plato */}
          <div>
            <label className="etiqueta">Nombre del plato</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="campo"
              placeholder="Ej: Lomo Saltado"
            />
          </div>

          {/* Precio y categoría */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="etiqueta">Precio (S/)</label>
              <input
                type="number"
                step="0.01"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                className="campo"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="etiqueta">Categoría</label>
              <div className="flex gap-2">
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="campo min-w-0 flex-1 truncate"
                >
                  <option value="" disabled>Seleccionar...</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.nombre}>{cat.nombre}</option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setMostrandoNuevaCat(!mostrandoNuevaCat)}
                  className="btn btn-linea shrink-0 px-3 text-oro"
                  title="Crear nueva categoría"
                  aria-label="Crear nueva categoría"
                >
                  <Plus strokeWidth={1.5} className="h-5 w-5" />
                </button>
              </div>

              {/* Eliminar categoría (debajo del selector) */}
              {categoria && (
                <button
                  type="button"
                  onClick={() => setMostrandoConfirmacion(true)}
                  className="mt-2 flex items-center gap-1 text-xs text-vino/80 transition-colors hover:text-vino"
                >
                  <Trash2 strokeWidth={1.5} className="h-3 w-3" /> Eliminar categoría "{categoria}"
                </button>
              )}
            </div>
          </div>

          {/* Nueva categoría (aparece al tocar el +) */}
          {mostrandoNuevaCat && (
            <div className="animate-fade-in flex flex-col gap-3 rounded-xl border border-oro/30 bg-fondo p-4">
              <p className="flex items-center gap-1.5 text-sm text-oro-claro">
                <Tag strokeWidth={1.5} className="h-4 w-4" /> Nueva categoría
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nuevaCat}
                  onChange={(e) => setNuevaCat(e.target.value)}
                  placeholder="Ej: Postres, Pizzas..."
                  className="campo flex-1 text-sm"
                />
                <button type="button" onClick={handleCrearCategoria} className="btn btn-oro text-sm">
                  Crear
                </button>
              </div>
            </div>
          )}

          {/* Subir foto */}
          <div>
            <label className="etiqueta">Foto del plato (opcional)</label>
            <div className="group relative cursor-pointer rounded-xl border border-dashed border-linea p-6 text-center transition-colors hover:border-oro/60 hover:bg-elevado/50">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setArchivo(e.target.files ? e.target.files[0] : null)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <UploadCloud strokeWidth={1.25} className="mx-auto mb-2 h-8 w-8 text-tenue transition-colors group-hover:text-oro" />
              <p className="text-sm text-humo">
                {archivo ? archivo.name : 'Arrastra una imagen o haz clic'}
              </p>
              <p className="mt-1 text-xs text-tenue">PNG, JPG (máx. 5MB)</p>
            </div>
            {productoEditando?.imagen_url && !archivo && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-oro/10 p-2 text-sm text-oro-claro">
                <ImageIcon strokeWidth={1.5} className="h-4 w-4" /> Imagen actual guardada
              </div>
            )}
          </div>

          {/* Guardar */}
          <button type="submit" disabled={subiendo} className="btn btn-oro mt-4 w-full py-3.5">
            {subiendo ? 'Guardando...' : productoEditando ? 'Actualizar Plato' : 'Guardar Plato'}
            {!subiendo && !productoEditando && <Plus strokeWidth={1.75} className="h-5 w-5" />}
          </button>
        </form>
      </div>

      {/* Modal de confirmación */}
      {mostrandoConfirmacion && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="panel animate-fade-in relative w-full max-w-md overflow-hidden bg-elevado p-6 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-0.5 bg-granate" />

            <div className="mb-4 mt-1 flex items-center gap-3">
              <AlertTriangle strokeWidth={1.5} className="h-6 w-6 text-vino" />
              <h3 className="font-display text-xl font-semibold">Eliminar Categoría</h3>
            </div>

            <p className="mb-4 text-sm leading-relaxed text-humo">
              Estás a punto de eliminar la categoría <strong className="rounded-lg bg-fondo px-2 py-0.5 font-medium text-marfil">{categoria}</strong>.
            </p>

            <div className="mb-6 rounded-xl border border-oro/30 bg-oro/10 p-4">
              <p className="text-xs leading-relaxed text-oro-claro">
                <strong>Advertencia:</strong> Los platos que tengan esta categoría se quedarán sin categoría (o irán a "General") y no se verán en el menú del cliente hasta que les asignes una nueva.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={() => setMostrandoConfirmacion(false)} className="btn btn-linea">
                Cancelar
              </button>
              <button onClick={confirmarEliminarCategoria} className="btn btn-granate">
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
