'use client';

import {useState} from 'react';
import {ProductGrid, type ProductTile} from './ui';

type Category = {slug: string; name: string};

export function HomeProducts({categories, products}: {categories: Category[]; products: ProductTile[]}) {
 const [selected, setSelected] = useState('');
 const visible = (selected ? products.filter(product => product.category_slug === selected) : products).slice(0, 4);

 return <>
  {categories.length > 1 && <div className="shop-filter-chips" role="group" aria-label="Filtrer la sélection">
   {[{slug: '', name: 'Tous les produits'}, ...categories].map(category =>
    <button key={category.slug} type="button" aria-pressed={category.slug === selected} aria-controls="selection-produits" onClick={() => setSelected(category.slug)}>
     {category.name}
    </button>
   )}
  </div>}
  <div id="selection-produits">
   <span className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'produit affiché' : 'produits affichés'}</span>
   <div key={selected} className="shop-results-enter"><ProductGrid products={visible}/></div>
  </div>
 </>;
}
