import Link from 'next/link';
import Form from 'next/form';
import {ArrowRight,Search} from 'lucide-react';
import {brands, catalog, categories} from '@/lib/catalog';
import {Breadcrumb, ButtonLink, Empty, ProductGrid} from '@/components/ui';
import {CatalogFilters} from '@/components/catalog-filters';

export type SearchParams = Record<string, string | string[] | undefined>;
export const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] || '' : value || '';
const price = (input: string) => /^\d{1,8}(?:[.,]\d{1,2})?$/.test(input) ? Math.round(Number(input.replace(',', '.')) * 100) : undefined;
const sortLabels = {'price-asc': 'Prix croissant', 'price-desc': 'Prix décroissant', name: 'Nom'};

export function CatalogPage({params, title, path, category}: {params: SearchParams; title: string; path: string; category?: string}) {
 const q = first(params.q).slice(0, 120);
 const brand = first(params.marque).slice(0, 70);
 const cat = category || first(params.categorie);
 const min = price(first(params.min)) !== undefined ? first(params.min) : '';
 const max = price(first(params.max)) !== undefined ? first(params.max) : '';
 const stock = first(params.stock) === '1';
 const sort = Object.hasOwn(sortLabels, first(params.tri)) ? first(params.tri) as keyof typeof sortLabels : '';
 const page = Number(first(params.page));
 const groups = categories();
 const {products, total, limit, page: actualPage} = catalog({q, brand, category: cat, min: price(min), max: price(max), stock, sort, page: Number.isInteger(page) ? page : 1});
 const fields = {marque: brand, categorie: category ? '' : cat, min, max, stock: stock ? '1' : '', tri: sort};
 const activeFilters = [brand, cat && !category && groups.find(c => c.slug === cat)?.name, min && 'Dès ' + min + ' DA', max && 'Jusqu’à ' + max + ' DA', stock && 'En stock', sort && sortLabels[sort]].filter(Boolean);
 const hasFilters = !!(q || Object.values(fields).some(Boolean));
 const queryKey = JSON.stringify([q, fields, actualPage]);
 function pagination(next: number) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries({q, ...fields})) if (value) search.set(key, value);
  if (next > 1) search.set('page', String(next));
  return path + (search.size ? '?' + search : '');
 }
 return <div className="shell page catalog-page">
  <Breadcrumb items={category ? [{label: 'Catalogue', href: '/catalogue'}, {label: title}] : [{label: title}]}/>
  <div className="page-heading"><h1>{title}</h1></div>
  <nav className="category-navigation" aria-label="Catégories de produits">
   <Link href="/catalogue" aria-current={path === '/catalogue' && !cat ? 'page' : undefined}>Tous les produits</Link>
   {groups.map(c => <Link href={'/categorie/' + c.slug} key={c.id} aria-current={cat === c.slug ? category ? 'page' : 'location' : undefined}>{c.name}</Link>)}
  </nav>
  <div className="catalog-toolbar" id="recherche" key={queryKey}>
   <Form className="catalog-search" action={path} role="search" aria-label="Recherche dans le catalogue">
    {Object.entries(fields).map(([name, value]) => value && <input key={name} type="hidden" name={name} value={value}/>)}
    <label className="search-field"><Search size={18} aria-hidden="true"/><input type="search" aria-label="Rechercher un produit" name="q" defaultValue={q} maxLength={120} placeholder="Produit ou marque"/></label>
    <button className="button primary catalog-search-submit" type="submit" aria-label="Rechercher"><span>Rechercher</span><ArrowRight size={18} aria-hidden="true"/></button>
   </Form>
   <CatalogFilters path={path} query={q} count={activeFilters.length}>
    <div className="form-grid">
     {!category && <label className="field"><span>Catégorie</span><select name="categorie" defaultValue={cat}><option value="">Toutes</option>{groups.map(c => <option value={c.slug} key={c.id}>{c.name}</option>)}</select></label>}
     <label className="field"><span>Marque</span><select name="marque" defaultValue={brand}><option value="">Toutes</option>{brands().map(b => <option key={b}>{b}</option>)}</select></label>
     <label className="field"><span>Prix min. (DA)</span><input name="min" inputMode="decimal" pattern="[0-9]{1,8}([.,][0-9]{1,2})?" defaultValue={min}/></label>
     <label className="field"><span>Prix max. (DA)</span><input name="max" inputMode="decimal" pattern="[0-9]{1,8}([.,][0-9]{1,2})?" defaultValue={max}/></label>
     <label className="field"><span>Trier par</span><select name="tri" defaultValue={sort}><option value="">Nouveautés</option>{Object.entries(sortLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
     <label className="check self-end"><input name="stock" type="checkbox" value="1" defaultChecked={stock}/> En stock</label>
    </div>
   </CatalogFilters>
  </div>
  <div className="results-heading">
   <p id="resultats" tabIndex={-1} data-results-heading>{total} produit{total === 1 ? '' : 's'}{total > limit && products.length > 0 && <span className="text-muted"> · {(actualPage - 1) * limit + 1}–{(actualPage - 1) * limit + products.length}</span>}</p>
   {hasFilters && <Link className="text-link" href={path}>Effacer les filtres</Link>}
  </div>
  {(q || activeFilters.length > 0) && <ul className="mb-4 flex flex-wrap gap-2" aria-label="Filtres appliqués">
   {q && <li className="badge break-all">« {q} »</li>}
   {activeFilters.map((filter, i) => <li className="badge" key={i}>{filter}</li>)}
  </ul>}
  <div className="shop-results-enter" key={queryKey}>
   {products.length ? <ProductGrid products={products} heading="h2"/> : <Empty title={hasFilters ? 'Aucun produit ne correspond.' : 'Aucun produit disponible pour le moment.'}>
    {!hasFilters && <ButtonLink href="/demande-produit" secondary>Demander un produit</ButtonLink>}
    {hasFilters && <ButtonLink href={path} secondary>Voir tous les produits</ButtonLink>}
   </Empty>}
  </div>
  {(actualPage > 1 || actualPage * limit < total) && <nav className="pagination" aria-label="Pagination">
   {actualPage > 1 && <Link href={pagination(actualPage - 1)}>Précédent</Link>}
   <span>Page {actualPage}</span>
   {actualPage * limit < total && <Link href={pagination(actualPage + 1)}>Suivant</Link>}
  </nav>}
 </div>;
}
