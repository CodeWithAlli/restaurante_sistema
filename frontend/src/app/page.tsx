export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="font-display text-5xl font-medium sm:text-6xl">
        Sistema de Restaurante
      </h1>
      <div className="hilo w-24" />
      <p className="text-lg text-humo">Menú 4D - Iniciando...</p>
      <a href="./cocina" className="btn btn-oro mt-2 px-8">
        Ir a Cocina
      </a>
    </main>
  )
}
