'use client'
import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import Navigation from '../../components/Navigation'
import { QrCode, Printer, ArrowLeft, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { LogoIcono } from '../../components/ui/Marca'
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
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="flex items-center gap-4">
            <Link
              href="/caja"
              className="btn btn-linea p-2.5"
              title="Volver al Dashboard"
              aria-label="Volver al Dashboard"
            >
              <ArrowLeft strokeWidth={1.5} className="h-5 w-5" />
            </Link>
            <QrCode strokeWidth={1.5} className="hidden h-10 w-10 shrink-0 text-oro sm:block" />
            <div>
              <h1 className="font-display text-3xl font-semibold leading-tight text-oro">Generador de Códigos QR</h1>
              <p className="mt-0.5 text-sm text-humo">Crea e imprime los códigos QR de cada mesa</p>
            </div>
          </div>

          <button onClick={() => window.print()} className="btn btn-oro self-start sm:self-auto">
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
              className="group relative flex flex-col items-center rounded-2xl border border-white/10 bg-white p-6 text-[#0b1220]"
            >

              {/* Botón eliminar mesa (solo visible en pantalla) */}
              {mesa.estado === 'libre' && (
                <button
                  onClick={() => solicitarEliminarMesa(mesa.id, mesa.numero_mesa, mesa.estado)}
                  className="absolute right-2 top-2 rounded-xl bg-[#0b1220]/5 p-1.5 text-[#b91c1c] opacity-0 transition-opacity hover:bg-[#b91c1c]/15 focus-visible:opacity-100 group-hover:opacity-100 print:hidden"
                  title="Eliminar mesa"
                  aria-label={`Eliminar mesa ${mesa.numero_mesa}`}
                >
                  <Trash2 strokeWidth={1.5} className="h-4 w-4" />
                </button>
              )}

              {/* Logo y número de mesa */}
              <div className="mb-4 flex items-center gap-2">
                <LogoIcono className="h-7 w-7 text-oro" />
                <h2 className="cifras font-display text-2xl font-bold">Mesa {mesa.numero_mesa}</h2>
              </div>

              {urlBase && (
                <QRCodeSVG
                  value={`${urlBase}/mesa/${mesa.numero_mesa}`}
                  size={180}
                  level="H"
                  includeMargin={false}
                  bgColor="transparent"
                  fgColor="#0b1220"
                />
              )}

              <p className="mt-4 text-center text-xs text-[#0b1220]/70">
                Escanea para ver el menú
              </p>
            </div>
          ))}
        </div>

        {mesas.length === 0 && (
          <div className="rounded-2xl border border-dashed border-linea py-20 text-center">
            <QrCode strokeWidth={1.25} className="mx-auto mb-4 h-14 w-14 text-tenue" />
            <p className="font-display text-2xl text-humo">No hay mesas creadas aún.</p>
            <p className="mt-2 text-sm text-humo">Agrega una mesa arriba para generar su QR.</p>
          </div>
        )}

      </div>
    </div>
  )
}
