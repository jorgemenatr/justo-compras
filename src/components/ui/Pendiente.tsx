/** Marcador para vistas que se construyen en la Fase 3. */
export function Pendiente({ titulo }: { titulo: string }) {
  return (
    <section>
      <h1 className="mb-2 text-xl font-bold">{titulo}</h1>
      <p className="text-slate-500">Esta vista se construye en la Fase 3.</p>
    </section>
  )
}
