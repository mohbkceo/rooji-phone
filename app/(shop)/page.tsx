import Link from 'next/link';
import {ArrowDown, ArrowRight, ArrowUpRight} from 'lucide-react';
import {categories, catalog, defaults, settings} from '@/lib/catalog';
import {Photo, PillLink} from '@/components/ui';
import {HomeProducts} from '@/components/home-experience';
import {campaign, photos} from '@/lib/editorial';
import {JsonLd} from '@/components/json-ld';
import {absolute, pageMeta} from '@/lib/seo';
import styles from './home.module.css';

export const metadata = pageMeta('Smartphones, accessoires et réparation en Algérie', 'Explorez la boutique Roudji Phone et demandez une réparation de smartphone.', '/', '/photos/campaign-phone-social.jpg');

export default function Home() {
 const store = settings();
 const groups = categories();
 const accessories = groups.find(group => group.slug === 'accessoires');
 const featured = catalog({featured: true, limit: 8}).products;
 const latest = catalog({limit: 16}).products;
 const products = Array.from(new Map([...featured, ...latest].map(product => [product.id, product])).values());
 const campaignTitle = store.heroTitle !== defaults.heroTitle;
 const action = store.heroLink === '/catalogue' ? 'Explorer la boutique' : store.heroLink === '/reparation' ? 'Demander une réparation' : store.heroLink === '/demande-produit' ? 'Demander un produit' : 'Découvrir';
 const organization = {
  '@type': store.address ? 'LocalBusiness' : 'Organization',
  name: 'Roudji Phone',
  url: absolute('/'),
  logo: absolute('/brand/logo.png'),
  ...(store.phone ? {telephone: store.phone} : {}),
  ...(store.address ? {address: {'@type': 'PostalAddress', streetAddress: store.address, addressCountry: 'DZ', ...(store.city ? {addressLocality: store.city} : {})}} : {}),
  ...([store.facebook, store.instagram].some(Boolean) ? {sameAs: [store.facebook, store.instagram].filter(Boolean)} : {}),
 };
 const repair = store.repairImage
  ? {asset: store.repairImage, alt: store.repairAlt}
  : campaign.workshop;

 return <div className={styles.home}>
  <JsonLd items={[organization]}/>
  <section className={`shell ${styles.masthead}`} aria-label="À la une">
   <div className={styles.hero} data-custom-photo={!!store.heroImage}>
    <div className={styles.heroArt}>
     {store.heroImage
      ? <Photo asset={store.heroImage} alt={store.heroAlt} priority sizes="(max-width: 899px) 95vw, (max-width: 1500px) 51vw, 740px"/>
      : <picture>
        <source media="(max-width: 599px)" srcSet="/photos/campaign-phone-mobile-480.webp 480w, /photos/campaign-phone-mobile-800.webp 800w, /photos/campaign-phone-mobile-1200.webp 1200w" sizes="94vw" width="800" height="600"/>
        <img src="/photos/campaign-phone-800.webp" srcSet="/photos/campaign-phone-480.webp 480w, /photos/campaign-phone-800.webp 800w, /photos/campaign-phone-1200.webp 1200w, /photos/campaign-phone-1600.webp 1600w" sizes="(max-width: 899px) 72vw, (max-width: 1500px) 51vw, 740px" width="800" height="533" alt={campaign.phone.alt} fetchPriority="high"/>
       </picture>}
    </div>
    <div className={styles.heroCopy}>
     <p className={styles.eyebrow}><span aria-hidden="true"/>Boutique & atelier</p>
     <h1 className={styles.title}>{campaignTitle ? <span>{store.heroTitle}</span> : <><span>La tech.</span>{' '}<span>À votre façon.</span></>}</h1>
     <div className={styles.heroActions}>
      <Link href={store.heroLink} className="button primary">{action}<ArrowRight size={17} aria-hidden="true"/></Link>
      {groups.length > 0 && <a href="#univers" className={styles.heroBrowse}>Les catégories <ArrowDown size={15} aria-hidden="true"/></a>}
     </div>
    </div>
   </div>
   <div className={styles.campaignRail}>
    <Link href={accessories ? '/categorie/' + accessories.slug : '/nouveautes'} prefetch={false} className={`${styles.campaignLink} ${styles.accessories}`}>
     <Photo asset={accessories?.image || photos.accessoires.asset} alt="" sizes="(max-width: 899px) 45vw, 25vw"/>
     <div><span>{accessories?.name || 'Boutique'}</span><strong>{accessories ? 'Le détail change tout.' : 'Les nouveautés.'}</strong></div>
     <ArrowUpRight size={19} aria-hidden="true"/>
    </Link>
    <Link href="/reparation" prefetch={false} className={`${styles.campaignLink} ${styles.service}`}>
     <Photo asset={photos.reparation.asset} alt="" sizes="(max-width: 899px) 45vw, 25vw"/>
     <div><span>Réparation</span><strong>Une seconde vie.</strong></div>
     <ArrowUpRight size={19} aria-hidden="true"/>
    </Link>
   </div>
  </section>

  {groups.length > 0 && <section id="univers" className={`shell ${styles.section}`} aria-labelledby="univers-titre">
   <div className={styles.sectionHeading}>
    <h2 id="univers-titre">Explorez nos catégories</h2>
    <PillLink href="/catalogue">Tout le catalogue</PillLink>
   </div>
   <ul className={styles.categoryGrid}>
    {groups.map(group => {
     const image = group.image || photos[group.slug]?.asset || products.find(product => product.category_slug === group.slug && product.image)?.image;
     return <li key={group.id}>
      <Link href={'/categorie/' + group.slug} prefetch={false} className={styles.category}>
       {image && <div className={styles.categoryMedia}><Photo asset={image} alt="" sizes="(max-width: 599px) 53vw, (max-width: 899px) 30vw, 25vw"/></div>}
       <span>{group.name}<ArrowUpRight size={17} aria-hidden="true"/></span>
      </Link>
     </li>;
    })}
   </ul>
  </section>}

  {products.length > 0 && <section className={`shell ${styles.section}`} aria-labelledby="selection-titre">
   <div className={styles.sectionHeading}>
    <h2 id="selection-titre">À découvrir</h2>
    <PillLink href="/nouveautes">Voir les nouveautés</PillLink>
   </div>
   <HomeProducts
    categories={groups.filter(group => products.some(product => product.category_slug === group.slug)).map(({slug, name}) => ({slug, name}))}
    products={products.map(({id, slug, name, image, images, price, available, category_slug}) => ({id, slug, name, image, images, price, available, category_slug}))}
   />
  </section>}

  <section className={`shell ${styles.section} ${styles.workshop}`} aria-labelledby="atelier-titre">
   <div className={styles.workshopCopy}>
    <p className={styles.eyebrow}><span aria-hidden="true"/>Service de réparation</p>
    <h2 id="atelier-titre">On répare.<br/>Vous repartez.</h2>
    <p>Décrivez la panne et consultez votre devis après diagnostic.</p>
    <div className={styles.workshopActions}>
     <Link href="/reparation" className="button light">Demander une réparation <ArrowRight size={16} aria-hidden="true"/></Link>
     <Link href="/suivi" className={styles.heroBrowse}>Suivre une réparation</Link>
    </div>
   </div>
   <div className={styles.workshopMedia}><Photo {...repair} sizes="(max-width: 767px) 94vw, (max-width: 1500px) 57vw, 820px"/></div>
  </section>

  <section className={`shell ${styles.section} ${styles.request}`} aria-labelledby="demande-titre">
   <div><h2 id="demande-titre">Un modèle en tête ?</h2>
    <p>{products.length ? 'Demandez le produit ou la variante que vous recherchez.' : 'Le catalogue sera bientôt en ligne. Vous pouvez déjà demander un produit.'}</p>
   </div>
   <Link href="/demande-produit" className="button secondary">Demander un produit <ArrowRight size={17} aria-hidden="true"/></Link>
  </section>
 </div>;
}
