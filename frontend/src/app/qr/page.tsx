'use client'
import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import Navigation from '../../components/Navigation'
import { QrCode, Printer, ArrowLeft, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '../../lib/supabaseClient'
import Toast from '../../components/ui/Toast'
import ConfirmModal from '../../components/ui/ConfirmModal'

export default function QRPage() {
  const [urlBase, setUrlBase] = useState('')
  const [mesas, setMesas] = useState<any[]>([])
  const [nuevaMesa, setNuevaMesa] = useState('')
  const [toast, setToast] = useState<{ mensaje: string, tipo: 'exito' | 'error' | 'info' } | null>(null)

  // Estado para la confirmación de eliminación
  const [mesaAEliminar, setMesaAEliminar] = useState<{ id: number, numero: number } | null>(null)

  // 1. Detectar URL base
  useEffect(() => {
    setUrlBase(window.location.origin)
  }, [])

  // 2. Cargar mesas desde Supabase
  const cargarMesas = async () => {
    const { data, error } = await supabase
      .from('mesas')
      .select('id, numero_mesa, estado')
      .order('numero_mesa', { ascending: true })
    
    if (data) setMesas(data)
    if (error) console.error("Error mesas:", error)
  }

  useEffect(() => {
    cargarMesas()
  }, [])

  // 3. Agregar nueva mesa
  const agregarMesa = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nuevaMesa) return

    const { error } = await supabase.from('mesas').insert({
      numero_mesa: Number(nuevaMesa),
      estado: 'libre',
      alerta_mozo: false
    })

    if (error) {
      setToast({ mensaje: 'Error al agregar mesa: ' + error.message, tipo: 'error' })
    } else {
      setToast({ mensaje: '¡Mesa agregada con éxito!', tipo: 'exito' })
      setNuevaMesa('')
      cargarMesas()
    }
  }

  // 4. Abrir modal de eliminación
  const solicitarEliminarMesa = (id: number, numero: number, estado: string) => {
    if (estado === 'ocupada') {
      setToast({ mensaje: 'No puedes eliminar una mesa ocupada', tipo: 'error' })
      return
    }
    setMesaAEliminar({ id, numero })
  }

  // 5. Confirmar y ejecutar eliminación
  const confirmarEliminarMesa = async () => {
    if (!mesaAEliminar) return

    const { error } = await supabase.from('mesas').delete().eq('id', mesaAEliminar.id)
    
    if (error) {
      setToast({ mensaje: 'Error al eliminar: ' + error.message, tipo: 'error' })
    } else {
      setToast({ mensaje: 'Mesa eliminada correctamente', tipo: 'info' })
      cargarMesas()
    }
    
    setMesaAEliminar(null)
  }

  return (
    <div className="min-h-screen pb-10">
      <Navigation />

      {toast && <Toast mensaje={toast.mensaje} tipo={toast.tipo} onClose={() => setToast(null)} />}

      {/* Modal de confirmación */}
      <ConfirmModal
        isOpen={!!mesaAEliminar}
        title="Eliminar Mesa"
        message={`¿Estás seguro de eliminar la Mesa ${mesaAEliminar?.numero}? Se perderá su código QR y esta acción no se puede deshacer.`}
        onConfirm={confirmarEliminarMesa}
        onCancel={() => setMesaAEliminar(null)}
      />

      <div className="mx-auto max-w-6xl p-6">

        {/* Cabecera con botón de volver */}
        <header className="mb-8 flex flex-col gap-4 border-b border-linea pb-6 sm:flex-row sm:items-end sm:justify-between print:hidden">
          <div className="flex items-center gap-4">
            <Link
              href="/caja"
              className="btn btn-linea p-2.5"
              title="Volver al Dashboard"
              aria-label="Volver al Dashboard"
            >
              <ArrowLeft strokeWidth={1.5} className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="font-display text-4xl font-medium leading-tight">Generador de Códigos QR</h1>
              <p className="mt-1 text-humo">Crea e imprime los códigos QR de cada mesa</p>
            </div>
          </div>

          <button onClick={() => window.print()} className="btn btn-linea self-start sm:self-auto">
            <Printer strokeWidth={1.5} className="h-4 w-4" /> Imprimir Todos
          </button>
        </header>

        {/* Formulario para agregar mesa */}
        <div className="panel mb-8 p-5 print:hidden">
          <form onSubmit={agregarMesa} className="flex max-w-md items-end gap-4">
            <div className="flex-1">
              <label className="etiqueta">Nueva Mesa</label>
              <input
                type="number"
                value={nuevaMesa}
                onChange={(e) => setNuevaMesa(e.target.value)}
                placeholder="Ej: 9"
                className="campo"
                min="1"
                required
              />
            </div>
            <button type="submit" className="btn btn-oro py-3">
              <Plus strokeWidth={1.75} className="h-5 w-5" /> Agregar Mesa
            </button>
          </form>
        </div>

        {/* Grilla de QRs */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 print:grid-cols-3 print:gap-4">
          {mesas.map((mesa) => (
            <div
              key={mesa.id}
              className="group relative flex flex-col items-center rounded-lg border border-[#c9a464]/60 bg-[#f7f2e9] p-6 text-[#26201a]"
            >

              {/* Botón eliminar mesa (solo visible en pantalla) */}
              {mesa.estado === 'libre' && (
                <button
                  onClick={() => solicitarEliminarMesa(mesa.id, mesa.numero_mesa, mesa.estado)}
                  className="absolute right-2 top-2 rounded-md bg-[#26201a]/5 p-1.5 text-[#8a2f35] opacity-0 transition-opacity hover:bg-[#8a2f35]/15 focus-visible:opacity-100 group-hover:opacity-100 print:hidden"
                  title="Eliminar mesa"
                  aria-label={`Eliminar mesa ${mesa.numero_mesa}`}
                >
                  <Trash2 strokeWidth={1.5} className="h-4 w-4" />
                </button>
              )}

              {/* Nombre del restaurante */}
              <div className="mb-3 text-center leading-none">
                <p className="font-display text-2xl font-semibold">Restaurante</p>
                <p className="mt-1 text-xs tracking-wide text-[#26201a]/60">Sistema</p>
              </div>

              <div className="mb-4 h-px w-16 bg-[#c9a464]" />

              <h2 className="cifras mb-4 font-display text-4xl font-medium">Mesa {mesa.numero_mesa}</h2>

              {urlBase && (
                <QRCodeSVG
                  value={`${urlBase}/mesa/${mesa.numero_mesa}`}
                  size={180}
                  level="H"
                  includeMargin={false}
                  bgColor="transparent"
                  fgColor="#26201a"
                />
              )}

              <p className="mt-4 text-center text-xs text-[#26201a]/60">
                Escanea para ver el menú
              </p>
            </div>
          ))}
        </div>

        {mesas.length === 0 && (
          <div className="rounded-lg border border-dashed border-linea py-20 text-center">
            <QrCode strokeWidth={1.25} className="mx-auto mb-4 h-14 w-14 text-tenue" />
            <p className="font-display text-3xl text-humo">No hay mesas creadas aún.</p>
            <p className="mt-2 text-sm text-humo">Agrega una mesa arriba para generar su QR.</p>
          </div>
        )}

      </div>
    </div>
  )
}
