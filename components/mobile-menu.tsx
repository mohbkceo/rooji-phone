'use client';

import Link from 'next/link';
import Form from 'next/form';
import {usePathname} from 'next/navigation';
import {ArrowRight, ChevronDown, ChevronRight, LayoutGrid, Menu, Search, UserRound, X} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {Brand} from './ui';
import {CartIcon} from './cart';
import {ShopUtilityLink} from './navigation';
import {NavigationPending} from './navigation-pending';

const links = [
 {href: '/catalogue', label: 'Boutique', related: ['/categorie/', '/produit/']},
 {href: '/nouveautes', label: 'Nouveautés'},
 {href: '/reparation', label: 'Réparation'},
 {href: '/demande-produit', label: 'Demande produit'},
 {href: '/suivi', label: 'Suivi', related: ['/suivi/']},
];

type Panel = 'categories' | 'search' | 'menu';
type Category = {slug: string; name: string};

export function ShopHeader({categories}: {categories: Category[]}) {
 const pathname = usePathname();
 const [menu, setMenu] = useState<{kind: Panel; open: boolean}>();
 const panel = menu?.open ? menu.kind : undefined;
 const header = useRef<HTMLElement>(null);
 const destination = useRef<HTMLDivElement>(null);
 const trigger = useRef<HTMLButtonElement | null>(null);

 function toggle(next: Panel, button: HTMLButtonElement) {
  trigger.current = button;
  setMenu(current => ({kind: next, open: current?.kind !== next || !current.open}));
 }
 const close = useCallback(() => {setMenu(current => current?.open ? {...current, open: false} : current);}, []);

 useEffect(() => {
  if (!panel) return;
  destination.current?.querySelector<HTMLElement>('input, a[href]')?.focus({preventScroll: true});
 }, [panel]);

 useEffect(() => {
  const closeOutside = (event: PointerEvent) => {
   if (!header.current?.contains(event.target as Node)) close();
  };
  const desktop = matchMedia('(min-width: 960px)');
  document.addEventListener('pointerdown', closeOutside);
  desktop.addEventListener('change', close);
  return () => {
   document.removeEventListener('pointerdown', closeOutside);
   desktop.removeEventListener('change', close);
  };
 }, [close]);

 const shopLinks = (mobile: boolean) => links.map(({href, label, related}) => {
  const current = pathname === href;
  const active = current || related?.some(prefix => pathname.startsWith(prefix));
  return <Link key={href} href={href} prefetch={href === '/catalogue' ? undefined : false} className={mobile ? 'shop-mobile-link' : 'nav-link'}
   aria-current={current ? 'page' : active ? 'location' : undefined} data-active={active || undefined} onNavigate={close}>
   {label}{mobile && <ChevronRight size={18} aria-hidden="true"/>}<NavigationPending/>
  </Link>;
 });

 const categoryLinks = categories.map(category => {
  const href = '/categorie/' + category.slug;
  return <Link key={category.slug} href={href} prefetch={false} aria-current={pathname === href ? 'page' : undefined} onNavigate={close}>{category.name}<ArrowRight size={15} aria-hidden="true"/></Link>;
 });

 return <header ref={header} className="shop-header" onBlur={event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
 }} onKeyDown={event => {
  if (event.key === 'Escape' && panel) {
   event.preventDefault();
   close();
   trigger.current?.focus();
  }
 }}>
  <div className="shell shop-header-row">
   <Brand/>
   <div className="shop-desktop-nav">
    {categories.length > 0 && <button type="button" className="shop-category-trigger" aria-expanded={panel === 'categories'} aria-controls={panel === 'categories' ? 'shop-header-panel' : undefined}
     onClick={event => toggle('categories', event.currentTarget)}><LayoutGrid size={16} aria-hidden="true"/>Catégories<ChevronDown size={15} aria-hidden="true"/></button>}
    <nav aria-label="Navigation principale">{shopLinks(false)}</nav>
   </div>
   <div className="shop-actions">
    <button type="button" className="icon-link" aria-label={panel === 'search' ? 'Fermer la recherche' : 'Rechercher'}
     aria-expanded={panel === 'search'} aria-controls={panel === 'search' ? 'shop-header-panel' : undefined} onClick={event => toggle('search', event.currentTarget)}>
     {panel === 'search' ? <X size={21} aria-hidden="true"/> : <Search size={21} aria-hidden="true"/>}
    </button>
    <ShopUtilityLink href="/compte" label="Mon compte" className="shop-account"><UserRound size={20} aria-hidden="true"/></ShopUtilityLink>
    <CartIcon/>
    <button type="button" className="icon-link shop-menu-trigger" aria-label={panel === 'menu' ? 'Fermer le menu' : 'Ouvrir le menu'}
     aria-expanded={panel === 'menu'} aria-controls={panel === 'menu' ? 'shop-header-panel' : undefined} onClick={event => toggle('menu', event.currentTarget)}>
     {panel === 'menu' ? <X size={22} aria-hidden="true"/> : <Menu size={22} aria-hidden="true"/>}
    </button>
   </div>
  </div>
  {menu && <div id="shop-header-panel" ref={destination} className="shop-header-panel" key={menu.kind} data-open={menu.open} inert={!menu.open} onBlur={event => {
   if (event.relatedTarget && event.relatedTarget !== trigger.current && !event.currentTarget.contains(event.relatedTarget)) close();
  }}>
   {menu.kind === 'search' && <Form action="/catalogue" role="search" className="shell shop-header-search" onSubmit={close}>
    <label className="search-field"><Search size={19} aria-hidden="true"/><input name="q" type="search" aria-label="Rechercher dans la boutique" placeholder="Rechercher un produit" maxLength={120} required
     defaultValue={pathname === '/catalogue' ? new URLSearchParams(window.location.search).get('q') ?? '' : ''}/></label>
    <button type="submit" className="button primary" aria-label="Rechercher"><span className="hidden sm:inline">Rechercher</span><ArrowRight size={19} aria-hidden="true"/></button>
   </Form>}
   {menu.kind === 'categories' && <nav className="shell shop-panel-categories" aria-label="Catégories">{categoryLinks}</nav>}
   {menu.kind === 'menu' && <div className="shell shop-mobile-panel">
    <nav aria-label="Navigation principale">
     {shopLinks(true)}
     <Link href="/compte" className="shop-mobile-link" onNavigate={close}>Mon compte<ChevronRight size={18} aria-hidden="true"/></Link>
    </nav>
    {categories.length > 0 && <nav className="shop-panel-categories" aria-label="Catégories"><strong>Catégories</strong>{categoryLinks}</nav>}
   </div>}
  </div>}
  <noscript>
   <details className="shell shop-menu-fallback">
    <summary>Navigation</summary>
    <div className="shop-mobile-panel">
     <nav aria-label="Navigation principale">{shopLinks(true)}<Link href="/compte" className="shop-mobile-link">Mon compte</Link></nav>
     {categories.length > 0 && <nav className="shop-panel-categories" aria-label="Catégories">{categoryLinks}</nav>}
    </div>
   </details>
  </noscript>
 </header>;
}
