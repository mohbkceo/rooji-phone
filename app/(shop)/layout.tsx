import Link from 'next/link';
import {Brand} from '@/components/ui';
import {ShopHeader} from '@/components/mobile-menu';
import {CartProvider} from '@/components/cart';
import {categories,settings} from '@/lib/catalog';
import './storefront.css';

export const dynamic='force-dynamic';

export default function ShopLayout({children}:{children:React.ReactNode}) {
 const s=settings();
 const hasContact=s.phone||s.email||s.instagram||s.facebook;
 return <CartProvider>
  <ShopHeader categories={categories().map(({slug, name}) => ({slug, name}))}/>

  <main id="contenu" tabIndex={-1}>{children}</main>

  <footer className="shop-footer mt-auto border-t border-line" id="contact">
   <div className="shell grid grid-cols-2 gap-x-4 gap-y-5 py-8 text-sm md:grid-cols-[1.4fr_repeat(2,minmax(0,1fr))] md:gap-8 md:py-10 md:data-[contact]:grid-cols-[1.4fr_repeat(3,minmax(0,1fr))]" data-contact={hasContact?true:undefined}>
    <div className="col-span-full flex min-w-0 flex-col items-start gap-1 md:col-span-1">
     <Brand/>
     {s.address&&<p className="m-0 wrap-anywhere text-muted">{s.address}{s.city?', '+s.city:''}</p>}
     {s.hours&&<p className="preformatted m-0 text-muted">{s.hours}</p>}
    </div>
    <nav aria-label="Explorer" className="footer-links">
     <strong>Boutique</strong>
     <Link href="/catalogue">Catalogue</Link>
     <Link href="/nouveautes">Nouveautés</Link>
     <Link href="/reparation">Réparation</Link>
     <Link href="/demande-produit">Demande produit</Link>
     <Link href="/suivi">Suivi</Link>
    </nav>
    <nav aria-label="Informations" className="footer-links">
     <strong>Informations</strong>
     {s.deliveryText&&<Link href="/informations/livraison">Livraison</Link>}
     {s.returnsText&&<Link href="/informations/retours">Retours</Link>}
     {s.legalText&&<Link href="/informations/mentions">Mentions légales</Link>}
     <Link href="/informations/photos">Crédits photo</Link>
    </nav>
    {hasContact&&<div className="footer-links">
     <strong>Contact</strong>
     {s.phone&&<a href={'tel:'+s.phone.replace(/[^+\d]/g,'')}>{s.phone}</a>}
     {s.email&&<a href={'mailto:'+s.email}>{s.email}</a>}
     {s.instagram&&<a href={s.instagram}>Instagram</a>}
     {s.facebook&&<a href={s.facebook}>Facebook</a>}
    </div>}
   </div>
   <div className="shell flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line py-5 text-xs text-muted">
    <span>© {new Date().getFullYear()} Roudji Phone</span><span>Algérie · DZD</span>
   </div>
  </footer>
 </CartProvider>;
}
