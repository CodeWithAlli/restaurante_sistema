'use client'
import { useEffect, useState } from 'react'
import { createClient } from '../../lib/supabase/client'
import Navigation from '../../components/Navigation'
import Toast from '../../components/ui/Toast'
import FormularioPlato from '../../components/admin/FormularioPlato'
import ListaPlatos from '../../components/admin/ListaPlatos'
import Encabezado from '../../components/ui/Encabezado'
import { Utensils } from 'lucide-react'

export default function AdminPage() {
  const [productos, setProductos] = useState<any[]>([])
  const [categorias, setCategorias] = useState<any[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas')

  // Estados del formulario
  const [nombre, setNombre] = useState('')
  const [precio, setPrecio] = useState('')
  const [categoria, setCategoria] = useState('')
  const [archivo, setArchivo] = useState<File | null>(null)
  const [subiendo, setSubiendo] = useState(false)
  const [productoEditando, setProductoEditando] = useState<any | null>(null)

  const [toast, setToast] = useState<{ mensaje: string, tipo: 'exito' | 'error' | 'info' } | null>(null)
  const supabase = createClient()

  const cargarProductos = async () => {
    const { data } = await supabase.from('productos').select('*').order('id', { ascending: false })
    if (data) setProductos(data)
  }

  useEffect(() => {
    cargarProductos()
    const cargarCategorias = async () => {
      const { data } = await supabase.from('categorias').select('*').order('nombre')
      if (data) {
        setCategorias(data)
        if (data.length > 0 && !categoria) setCategoria(data[0].nombre)
      }
    }
    cargarCategorias()
  }, [])

  const resetForm = () => {
    setNombre('')
    setPrecio('')
    setCategoria(categorias[0]?.nombre || '')
    setArchivo(null)
    setProductoEditando(null)
  }

  const handleEditar = (prod: any) => {
    setProductoEditando(prod)
    setNombre(prod.nombre)
    setPrecio(prod.precio.toString())
    setCategoria(prod.categoria || '')
    setArchivo(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nombre || !precio || !categoria) {
      setToast({ mensaje: 'Faltan datos: nombre, precio y categoría', tipo: 'error' })
      return
    }
    setSubiendo(true)

    // Crear la categoría si no existe
    const categoriaLimpia = categoria.trim()
    const existeCategoria = categorias.find(c => c.nombre.toLowerCase() === categoriaLimpia.toLowerCase())
    if (!existeCategoria) {
      const { data: nuevaCat, error: errorCat } = await supabase
        .from('categorias')
        .insert({ nombre: categoriaLimpia, icono: 'Utensils' })
        .select()
        .single()

      if (errorCat && errorCat.code !== '23505') {
        setToast({ mensaje: 'Error al crear categoría: ' + errorCat.message, tipo: 'error' })
        setSubiendo(false)
        return
      }
      if (nuevaCat) setCategorias([...categorias, nuevaCat])
    }

    let imagen_url = productoEditando?.imagen_url || null

    if (archivo) {
      const fileName = `${Date.now()}-${archivo.name}`
      const { error: uploadError } = await supabase.storage.from('platos').upload(fileName, archivo)
      if (uploadError) {
        setToast({ mensaje: 'Error subiendo imagen: ' + uploadError.message, tipo: 'error' })
        setSubiendo(false)
        return
      }
      const { data: publicUrlData } = supabase.storage.from('platos').getPublicUrl(fileName)
      imagen_url = publicUrlData.publicUrl
    }

    let error
    if (productoEditando) {
      const { error: updateError } = await supabase.from('productos').update({
        nombre, precio: Number(precio), categoria: categoriaLimpia, imagen_url
      }).eq('id', productoEditando.id)
      error = updateError
    } else {
      const { error: insertError } = await supabase.from('productos').insert({
        nombre, precio: Number(precio), categoria: categoriaLimpia, imagen_url, disponible: true
      })
      error = insertError
    }

    if (error) {
      setToast({ mensaje: 'Error guardando: ' + error.message, tipo: 'error' })
    } else {
      setToast({ mensaje: productoEditando ? '¡Plato actualizado!' : '¡Plato creado!', tipo: 'exito' })
      resetForm()
      cargarProductos()
    }
    setSubiendo(false)
  }

  const eliminarProducto = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este plato?')) return
    const { error } = await supabase.from('productos').delete().eq('id', id)
    if (error) setToast({ mensaje: 'Error al eliminar: ' + error.message, tipo: 'error' })
    else {
      setToast({ mensaje: 'Plato eliminado', tipo: 'info' })
      cargarProductos()
    }
  }

  const toggleDisponible = async (id: number, actual: boolean) => {
    setProductos(productos.map(p => p.id === id ? { ...p, disponible: !actual } : p))
    const { error } = await supabase.from('productos').update({ disponible: !actual }).eq('id', id)
    if (error) {
      setToast({ mensaje: 'Error en la base de datos: ' + error.message, tipo: 'error' })
      setProductos(productos.map(p => p.id === id ? { ...p, disponible: actual } : p))
    }
  }

  const productosFiltrados = productos.filter(prod => {
    const coincideNombre = prod.nombre.toLowerCase().includes(busqueda.toLowerCase())
    const coincideCategoria = categoriaFiltro === 'Todas' || prod.categoria === categoriaFiltro
    return coincideNombre && coincideCategoria
  })

  // Función para crear una nueva categoría desde el formulario
  const agregarCategoria = async (nuevaCatNombre: string) => {
    const { data, error } = await supabase
      .from('categorias')
      .insert({ nombre: nuevaCatNombre, icono: 'Utensils' })
      .select()
      .single()

    if (error) {
      setToast({ mensaje: 'Error al crear categoría: ' + error.message, tipo: 'error' })
    } else if (data) {
      setCategorias([...categorias, data])
      setToast({ mensaje: '¡Categoría creada con éxito!', tipo: 'exito' })
    }
  }

    // Función para eliminar una categoría
  const eliminarCategoria = async (nombreCat: string) => {
    // 1. Buscamos el ID de la categoría por su nombre
    const { data: catData } = await supabase
      .from('categorias')
      .select('id')
      .eq('nombre', nombreCat)
      .single()

    if (!catData) {
      setToast({ mensaje: 'Categoría no encontrada', tipo: 'error' })
      return
    }

    // 2. Eliminamos la categoría de la tabla
    const { error: deleteError } = await supabase
      .from('categorias')
      .delete()
      .eq('id', catData.id)

    if (deleteError) {
      setToast({ mensaje: 'Error al eliminar: ' + deleteError.message, tipo: 'error' })
      return
    }

    // 3. (Opcional) Reasignamos los platos de esa categoría a "General" o vacío
    await supabase
      .from('productos')
      .update({ categoria: 'General' })
      .eq('categoria', nombreCat)

    // 4. Actualizamos el estado local
    setCategorias(categorias.filter(c => c.nombre !== nombreCat))
    setToast({ mensaje: 'Categoría eliminada correctamente', tipo: 'info' })
    cargarProductos() // Recargamos los productos para reflejar el cambio
  }

  return (
    <div className="min-h-screen pb-10">
      <Navigation />
      {toast && <Toast mensaje={toast.mensaje} tipo={toast.tipo} onClose={() => setToast(null)} />}

      <div className="mx-auto max-w-7xl p-6">
        <Encabezado
          titulo="Administración de Menú"
          descripcion="Gestiona los platos, precios y disponibilidad"
          Icono={Utensils}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <FormularioPlato
              nombre={nombre} setNombre={setNombre}
              precio={precio} setPrecio={setPrecio}
              categoria={categoria} setCategoria={setCategoria}
              categorias={categorias}
              onAgregarCategoria={agregarCategoria}
              onEliminarCategoria={eliminarCategoria}
              archivo={archivo} setArchivo={setArchivo}
              subiendo={subiendo}
              productoEditando={productoEditando}
              onSubmit={guardarProducto}
              onCancelar={resetForm}
            />
          </div>

          <div className="lg:col-span-2">
            <ListaPlatos
              productosFiltrados={productosFiltrados}
              busqueda={busqueda} setBusqueda={setBusqueda}
              categoriaFiltro={categoriaFiltro} setCategoriaFiltro={setCategoriaFiltro}
              categorias={categorias}
              onEditar={handleEditar}
              onEliminar={eliminarProducto}
              onToggleDisponible={toggleDisponible}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
