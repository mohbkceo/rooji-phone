'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {money} from '@/lib/shared';
import type {ProductDetail} from '@/lib/types';
import {Photo} from './ui';
import {BuyButtons} from './cart';

export function ProductBuy({product, initial}: {product: ProductDetail; initial?: string}) {
 const images = JSON.parse(product.images) as string[];
 const gallery = [...new Set([...images, ...product.variants.map(variant => variant.image)].filter(Boolean))];
 const [selected, setSelected] = useState(initial || product.variants[0]?.id || '');
 const variant = product.variants.find(v => v.id === selected) || product.variants[0];
 const [active, setActive] = useState(variant?.image || images[0] || gallery[0] || '');
 const [quantity, setQuantity] = useState(1);
 const [showDock, setShowDock] = useState(false);
 const purchase = useRef<HTMLDivElement>(null);
 const price = variant?.sale ?? variant?.price;
 const max = variant ? Math.min(20, variant.stock) : 0;
 const priceLabel = price === undefined ? 'Sur demande' : money(price);
 const stockLabel = variant ? variant.stock ? 'En stock' : 'Rupture de stock' : 'Disponible sur demande';
 const canBuy = variant && max > 0 && price !== undefined;
 const request = '/demande-produit?modele=' + encodeURIComponent(product.name) + (variant ? '&variante=' + encodeURIComponent(variant.label) : '');
 const activeIndex = gallery.indexOf(active);

 useEffect(() => {
  const anchor = purchase.current;
  if (!anchor || typeof IntersectionObserver !== 'function') return;
  const observer = new IntersectionObserver(([entry]) => setShowDock(!entry.isIntersecting), {rootMargin: '-68px 0px -76px', threshold: 0});
  observer.observe(anchor);
  return () => observer.disconnect();
 }, []);

 function changeVariant(id: string) {
  const next = product.variants.find(v => v.id === id);
  setSelected(id);
  setActive(next?.image || images[0] || gallery[0] || '');
  setQuantity(1);
 }

 return <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10 lg:gap-16">
  <div className="min-w-0 md:sticky md:top-22">
   <div className="gallery-main">
    <Photo asset={active} alt={[product.name, activeIndex >= 0 ? 'Photo ' + (activeIndex + 1) : ''].filter(Boolean).join(' · ')}
     sizes="(max-width: 767px) 92vw, (max-width: 1375px) 47vw, 680px" className="size-full object-contain p-5 sm:p-10 motion-safe:animate-photo" key={active} priority/>
   </div>
   {gallery.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto p-1 [scrollbar-width:thin]" role="group" aria-label="Galerie du produit">
    {gallery.map((image, i) => <button className="gallery-thumb" type="button" key={image} aria-label={'Photo ' + (i + 1)} aria-pressed={image === active} onClick={() => setActive(image)}>
     <Photo asset={image} alt="" sizes="64px" className="size-full object-contain p-1"/>
    </button>)}
   </div>}
  </div>
  <div className="product-details min-w-0 md:pt-3">
   <p className="mb-2 text-sm text-muted">{product.brand || product.category_name}</p>
   <h1 className="mb-4">{product.name}</h1>
   <div aria-live="polite" aria-atomic="true">
    <div className="product-summary" key={variant?.id}>
     <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-2xl font-semibold tracking-tight">
      {priceLabel}{variant && variant.sale !== null && <del className="text-base font-medium text-muted">{money(variant.price)}</del>}
     </div>
     <p className="flex items-center gap-2 text-sm text-muted"><span className={'size-2 rounded-full ' + (variant?.stock ? 'bg-green-700' : 'bg-control')} aria-hidden="true"/>{stockLabel}</p>
    </div>
   </div>
   {product.variants.length > 0 && <label className="field mt-3 max-w-sm"><span>Variante</span>
    <select value={variant?.id} onChange={event => changeVariant(event.target.value)}>
     {product.variants.map(v => <option key={v.id} value={v.id}>{v.label}{v.stock ? '' : ' — épuisée'}</option>)}
    </select>
   </label>}
   <div id="achat" className="product-purchase mt-4" ref={purchase}>
    {canBuy ? <>
     <label className="field mb-4 max-w-24"><span>Quantité</span><input type="number" min={1} max={max} value={quantity}
      onChange={event => setQuantity(Math.max(1, Math.min(max, event.target.valueAsNumber || 1)))}/></label>
     <BuyButtons key={variant.id} line={{id: variant.id, name: product.name, label: variant.label, slug: product.slug, price, qty: quantity, image: variant.image || images[0]}} max={max}/>
    </> : <Link className="button primary" href={request}>Demander ce modèle</Link>}
   </div>
   {(product.description || product.specs) && <div className="mt-7 max-w-prose leading-relaxed wrap-anywhere">
    {product.description && <p className="mb-5 text-[0.9375rem] text-muted">{product.description}</p>}
    {product.specs && <details className="specs"><summary>Caractéristiques</summary><div className="preformatted pb-4 text-sm">{product.specs}</div></details>}
   </div>}
  </div>
  {showDock && <div className="product-dock">
   <strong>{priceLabel}</strong>
   {canBuy ? <a className="button primary" href="#achat" onClick={event => {
    if (!purchase.current) return;
    event.preventDefault();
    purchase.current.scrollIntoView({block: 'center'});
    purchase.current.querySelector('input')?.focus({preventScroll: true});
   }}>Options d’achat <ArrowRight size={16} aria-hidden="true"/></a> : <Link className="button primary" href={request}>Ouvrir la demande</Link>}
  </div>}
 </div>;
}
