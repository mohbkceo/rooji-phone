'use client';

import Form from 'next/form';
import {SlidersHorizontal, X} from 'lucide-react';
import {useRef, useState} from 'react';

export function CatalogFilters({path, query, count, children}: {
 path: string; query: string; count: number; children: React.ReactNode;
}) {
 const dialog = useRef<HTMLDialogElement>(null);
 const [open, setOpen] = useState(false);

 return <>
  <button className="button secondary catalog-filter-trigger" type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls="filtres-catalogue" onClick={() => {
   dialog.current?.showModal();
   setOpen(true);
  }}>
   <SlidersHorizontal size={17} aria-hidden="true"/> Filtres et tri
   {count > 0 && <span className="catalog-filter-count" aria-label={count + ' actifs'}>{count}</span>}
  </button>
  <dialog id="filtres-catalogue" ref={dialog} className="catalog-dialog" aria-labelledby="titre-filtres" onClose={() => setOpen(false)} onClick={event => {
   if (event.target === event.currentTarget) event.currentTarget.close();
  }}>
   <div className="catalog-dialog-content">
    <div className="catalog-dialog-header">
     <h2 id="titre-filtres">Filtres et tri</h2>
     <button type="button" className="icon-link" aria-label="Fermer les filtres" autoFocus onClick={() => dialog.current?.close()}><X size={21} aria-hidden="true"/></button>
    </div>
    <Form action={path} className="form" onSubmit={() => dialog.current?.close()}>
     {query && <input type="hidden" name="q" value={query}/>}
     {children}
     <button className="button primary w-full" type="submit">Afficher les résultats</button>
    </Form>
   </div>
  </dialog>
  <noscript>
   <details className="catalog-filter-fallback">
    <summary>Filtres et tri</summary>
    <form action={path} className="form">
     {query && <input type="hidden" name="q" value={query}/>}
     {children}
     <button className="button primary" type="submit">Afficher les résultats</button>
    </form>
   </details>
  </noscript>
 </>;
}
