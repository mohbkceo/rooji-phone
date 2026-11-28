export function RouteLoading({shop = false}: {shop?: boolean}) {
 return <div className={shop ? 'shell page' : 'py-6'} data-route-loading="true" role="status" aria-live="polite">
  <p className="sr-only">Chargement de la page…</p>
  <div aria-hidden="true">
   <div className="mb-6 h-10 w-1/2 max-w-sm rounded-control bg-surface motion-safe:animate-pulse"/>
   {shop?<div className="product-grid">{Array.from({length: 8}, (_, i) => <div className="grid gap-3 p-3 sm:p-5" key={i}>
    <div className="aspect-square rounded-control bg-subtle"/><div className="h-4 w-3/4 rounded bg-surface"/><div className="h-4 w-1/3 rounded bg-surface"/>
   </div>)}</div>:<div className="min-h-64 rounded-card border border-line bg-subtle"/>}
  </div>
 </div>;
}
