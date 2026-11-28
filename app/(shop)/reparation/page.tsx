import {RepairForm} from '@/components/customer-forms';
import {currentUser} from '@/lib/auth';
import {settings} from '@/lib/catalog';
import {pageMeta} from '@/lib/seo';
import {campaign} from '@/lib/editorial';
import {Breadcrumb,Photo,TextLink} from '@/components/ui';
export const metadata=pageMeta('Réparation téléphone','Demandez un diagnostic pour votre smartphone en Algérie, consultez le devis et suivez votre réparation.','/reparation','/photos/campaign-repair-social.jpg');
export default async function Page(){
 const user=await currentUser(),s=settings();
 return <div className="shell page"><Breadcrumb items={[{label:'Réparation'}]}/><div className="service-grid"><div className="service-intro"><h1 className="mb-3">Réparation</h1><p className="mb-1 text-muted">Devis après diagnostic.</p><TextLink href="/suivi">Suivre une réparation</TextLink><div className="service-photo"><Photo asset={s.repairImage||campaign.workshop.asset} alt={s.repairImage?s.repairAlt:campaign.workshop.alt} className="size-full object-cover"/></div></div>
 <RepairForm identity={user?{name:user.name,phone:user.phone}:undefined} dropoff={s.pickup}/></div></div>;
}
