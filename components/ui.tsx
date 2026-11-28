import Link from 'next/link';
import {getImageProps} from 'next/image';
import {ArrowRight,ArrowUpRight,ImageOff} from 'lucide-react';
import {imageId,imageUrl,widths} from '@/lib/image-url';
import {money} from '@/lib/shared';
import type {CatalogProduct} from '@/lib/types';

export function Brand(){
 return <Link className="inline-flex min-h-11 w-fit min-w-0 items-center gap-2 whitespace-nowrap text-base font-bold tracking-tight sm:text-lg" href="/" aria-label="Roudji Phone, accueil">
  <img className="size-7 shrink-0 object-contain sm:size-8" src="/brand/logo-96.webp" width="32" height="32" alt=""/>
  <span>Roudji <span className="text-brand">Phone</span></span>
 </Link>;
}

const editorialPhoto = /^\/photos\/(phone|cable|audio|watch|repair)\.png$/;
export function Photo({asset,alt,sizes='(max-width: 620px) 90vw, 40vw',priority=false,className=''}:{asset:string;alt:string;sizes?:string;priority?:boolean;className?:string}) {
 if(!asset)return <div className={`photo grid size-full min-h-12 content-center justify-items-center gap-2 bg-surface text-xs text-muted ${className}`}><ImageOff size={20} aria-hidden="true"/><span>Photo à venir</span></div>;
 if(imageId.test(asset)){
  // The storefront's fixed-ratio frames reserve the space for uploaded images.
  const {props}=getImageProps({src:imageUrl(asset,1440),alt,sizes,className,width:640,height:640,
   loading:priority?'eager':'lazy',fetchPriority:priority?'high':undefined});
  return <img {...props}/>;
 }
 const editorial = editorialPhoto.test(asset);
 const workshop = asset === '/photos/campaign-repair.webp';
 const src = (width: number) => workshop ? '/photos/campaign-repair-' + width + '.webp' : editorial ? imageUrl(asset, width).replace(/\.png$/, '.webp') : imageUrl(asset, width);
 return <img className={className} src={src(640)} srcSet={widths.map(w=>src(w)+' '+w+'w').join(', ')} sizes={sizes} alt={alt}
  width={editorial || workshop ? 640 : undefined} height={editorial ? 486 : workshop ? 427 : undefined}
  loading={priority?'eager':'lazy'} fetchPriority={priority?'high':undefined} decoding="async"/>;
}

export function ButtonLink({href,children,secondary=false,light=false}:{href:string;children:React.ReactNode;secondary?:boolean;light?:boolean}) {
 return <Link className={'button '+(light?'light':secondary?'secondary':'primary')} href={href}>{children}</Link>;
}
export function TextLink({href,children}:{href:string;children:React.ReactNode}) {
 return <Link className="text-link" href={href}>{children}</Link>;
}
/** Compact outlined “see all” action used beside section titles. */
export function PillLink({href,children}:{href:string;children:React.ReactNode}) {
 return <Link className="pill-link" href={href}>{children}<ArrowRight size={15} aria-hidden="true"/></Link>;
}
export function Empty({title,children}:{title:string;children?:React.ReactNode}) {
 return <div className="empty"><strong>{title}</strong>{children}</div>;
}
export function Badge({state}:{state:string}) {
 const tone=['Livrée','Terminée','Acceptée','Publié','Prête'].includes(state)?'green':['Annulée','Refusée','Archivé'].includes(state)?'red':'';
 return <span className={'badge '+tone}>{state}</span>;
}
export function Breadcrumb({items}:{items:{label:string;href?:string}[]}) {
 return <nav aria-label="Fil d’Ariane" className="breadcrumbs mb-4"><ol>
  <li><Link href="/">Accueil</Link></li>
  {items.map(item=><li key={item.label}>{item.href?
   <Link href={item.href}>{item.label}</Link>:
   <span aria-current="page">{item.label}</span>}</li>)}
 </ol>
 </nav>;
}

export type ProductTile = Pick<CatalogProduct, 'id' | 'slug' | 'name' | 'image' | 'images' | 'price' | 'available' | 'category_slug'>;
const cardSizes = '(max-width: 639px) 44vw, (max-width: 1023px) 30vw, (max-width: 1440px) 22vw, 330px';

export function ProductGrid({products,heading:Heading='h3'}:{products:ProductTile[];heading?:'h2'|'h3'}) {
 return <div className="product-grid">
  {products.map(p=>{
   const second = p.image && (JSON.parse(p.images) as string[]).find(image => image && image !== p.image);
   return <article key={p.id}>
    <Link className="product-card" href={'/produit/'+p.slug} prefetch={false}>
    <div className="media">
     <Photo asset={p.image} alt="" sizes={cardSizes}/>
     {second && <Photo asset={second} alt="" sizes={cardSizes} className="product-card-secondary"/>}
     <span className="product-card-arrow"><ArrowUpRight size={17} aria-hidden="true"/></span>
    </div>
    <Heading className="name">{p.name}</Heading>
    <p className="price m-0">
     <span>{p.price===null?'Sur demande':money(p.price)}</span>
    </p>
    {p.price !== null && <span className="stock" data-available={!!p.available}>{p.available ? 'En stock' : 'Rupture de stock'}</span>}
   </Link>
   </article>;
  })}
 </div>;
}
