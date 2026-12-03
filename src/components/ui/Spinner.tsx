export function Spinner({ className = 'size-6' }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
    />
  )
}

export function PantallaCarga() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-emerald-600">
      <Spinner className="size-10" />
    </div>
  )
}
