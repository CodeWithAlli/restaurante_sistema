'use client'
import { Suspense, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '../../../lib/supabaseClient'
import MenuView from '../../../components/cliente/MenuView'
import PedidoView from '../../../components/cliente/PedidoView'

function MesaContent() {
  const params = useParams()
  const mesaId = params.id

  const [productos, setProductos] = useState<any[]>([])
  const [categorias, setCategorias] = useState<any[]>([])
  const [carrito, setCarrito] = useState<any[]>([])
  const [pedidoActivo, setPedidoActivo] = useState<any>(null)
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(true)
  const [mozoLlamado, setMozoLlamado] = useState(false)

  const [mostrarCarrito, setMostrarCarrito] = useState(false)
  const [enviando, setEnviando] = useState(false)

  // Cargar menú, categorías y pedido activo
  useEffect(() => {
    const cargarDatos = async () => {
      const { data: prods } = await supabase.from('productos').select('*').eq('disponible', true)
      if (prods) setProductos(prods)

      const { data: cats } = await supabase.from('categorias').select('*').order('id')
      if (cats) setCategorias(cats)

      const { data: pedido } = await supabase
        .from('pedidos')
        .select(`
          *,
          pedido_detalles (
            *,
            productos (imagen_url)
          )
        `)
        .eq('mesa_id', Number(mesaId))
        .in('estado', ['recibido', 'en_cocina', 'listo', 'entregado', 'pidio_cuenta'])
        .order('creado_en', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (pedido) setPedidoActivo(pedido)
      setCargando(false)
    }
    cargarDatos()
  }, [mesaId])

  // Escuchar tiempo real
  useEffect(() => {
    const canal = supabase
      .channel('cliente-realtime')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'pedidos' }, (payload) => {
        setPedidoActivo((prev: any) => prev && prev.id === payload.new.id ? { ...prev, estado: payload.new.estado } : prev)
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'mesas', filter: `numero_mesa=eq.${Number(mesaId)}` }, (payload) => {
        if (payload.new.estado === 'libre') {
          setPedidoActivo(null)
          setCarrito([])
          setMostrarCarrito(false)
        }
      })
      .subscribe()
    return () => { supabase.removeChannel(canal) }
  }, [mesaId])

  const enviarPedido = async (observaciones: string) => {
    if (carrito.length === 0) return
    setEnviando(true)

    const { data: mesaData } = await supabase.from('mesas').select('id').eq('numero_mesa', Number(mesaId)).maybeSingle()
    if (!mesaData) { setMensaje('Error: mesa no encontrada'); setEnviando(false); return }

    await supabase.from('mesas').update({ estado: 'ocupada' }).eq('id', mesaData.id)
    const total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0)

    // Incluimos las observaciones en el insert
    const { data: nuevoPedido, error: errorPedido } = await supabase
      .from('pedidos')
      .insert({
        mesa_id: mesaData.id,
        estado: 'recibido',
        total,
        observaciones: observaciones || null // <-- GUARDAMOS LA OBSERVACIÓN
      })
      .select()
      .single()

    if (errorPedido) { setMensaje('Error al crear pedido'); setEnviando(false); return }

    const detalles = carrito.map((item) => ({ pedido_id: nuevoPedido.id, nombre_plato: item.nombre, cantidad: item.cantidad, precio_unitario: item.precio }))
    await supabase.from('pedido_detalles').insert(detalles)

    setCarrito([])
    setMostrarCarrito(false)
    setEnviando(false)

    // Traemos el pedido actualizado (con el campo observaciones)
    const { data: pedidoActualizado } = await supabase.from('pedidos').select('*, pedido_detalles(*)').eq('id', nuevoPedido.id).single()
    setPedidoActivo(pedidoActualizado)
  }

  const llamarMozo = async () => {
    const { data: mesaData } = await supabase.from('mesas').select('id').eq('numero_mesa', Number(mesaId)).maybeSingle()
    if (mesaData) {
      await supabase.from('mesas').update({ alerta_mozo: true }).eq('id', mesaData.id)
      setMozoLlamado(true)
      setTimeout(() => setMozoLlamado(false), 5000)
    }
  }

  const pedirCuenta = async () => {
    if (!pedidoActivo) return
    await supabase.from('pedidos').update({ estado: 'pidio_cuenta' }).eq('id', pedidoActivo.id)
    setPedidoActivo((prev: any) => ({ ...prev, estado: 'pidio_cuenta' }))
  }

  if (cargando) return <div className="min-h-screen flex items-center justify-center font-display text-2xl text-humo">Cargando...</div>

  if (pedidoActivo) {
    return (
      <PedidoView
        pedidoActivo={pedidoActivo}
        mesaId={mesaId}
        mozoLlamado={mozoLlamado}
        onLlamarMozo={llamarMozo}
        onPedirCuenta={pedirCuenta}
      />
    )
  }

  return (
    <>
      <MenuView
        productos={productos}
        categorias={categorias}
        mesaId={mesaId}
        carrito={carrito}
        setCarrito={setCarrito}
        mostrarCarrito={mostrarCarrito}
        onAbrirCarrito={() => setMostrarCarrito(true)}
        onCerrarCarrito={() => setMostrarCarrito(false)}
        onEnviarPedido={enviarPedido}
        enviando={enviando}
      />
      {mensaje && (
        <div role="alert" className="animate-fade-in fixed top-5 left-1/2 -translate-x-1/2 z-[110] rounded-md border border-vino/60 bg-elevado px-6 py-3 font-medium text-marfil shadow-2xl">
          {mensaje}
        </div>
      )}
    </>
  )
}

export default function ClientePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-display text-2xl text-humo">Cargando mesa...</div>}>
      <MesaContent />
    </Suspense>
  )
}