import { Aviso } from '../../components/ui/Aviso'
import { Spinner } from '../../components/ui/Spinner'
import { useCompraAbierta, useItems } from '../../hooks/useCompra'
import { fechaHoraLarga } from '../../lib/fechas'

// Vista provisional (Fase 1): solo confirma que la compra abierta carga.
export function CompraPage() {
  const compra = useCompraAbierta()
  const items = useItems(compra.data?.id)

  if (compra.isPending) return <Spinner />
  if (compra.isError) return <Aviso tipo="error">No se pudo cargar la compra abierta.</Aviso>

  return (
    <section>
      <h1 className="mb-1 text-xl font-bold">Compra abierta</h1>
      <p className="mb-4 text-sm text-slate-500">Desde el {fechaHoraLarga(compra.data.creada_en)}</p>
      <p>{items.data ? `${items.data.length} artículos registrados.` : 'Cargando artículos…'}</p>
      <p className="mt-4 text-slate-500">La vista completa se construye en la Fase 3.</p>
    </section>
  )
}
