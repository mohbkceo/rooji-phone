import Link from 'next/link';
import {ArrowRight, LockKeyhole} from 'lucide-react';
import {privateMetadata} from '@/lib/seo';
import {Breadcrumb} from '@/components/ui';
import {settings} from '@/lib/catalog';

export const metadata = {title: 'Suivi', ...privateMetadata};

export default function TrackingPage() {
 const store = settings();
 const contactAvailable = store.phone || store.email || store.instagram || store.facebook || store.address;
 return <div className="shell page narrow tracking-page">
  <Breadcrumb items={[{label: 'Suivi'}]}/>
  <h1>Suivre un dossier</h1>
  <section className="panel tracking-entry">
   <LockKeyhole size={23} aria-hidden="true"/>
   <div>
    <h2>Ouvrir le lien privé</h2>
    <p>Votre lien de suivi est affiché à la confirmation de votre commande ou de votre demande. Les dossiers associés à votre compte y sont aussi accessibles.</p>
    <div className="actions">
     <Link href="/compte" className="button primary">Ouvrir mon compte <ArrowRight size={17} aria-hidden="true"/></Link>
     {contactAvailable && <Link href="/#contact" className="text-link">Retrouver un lien perdu</Link>}
    </div>
   </div>
  </section>
 </div>;
}
