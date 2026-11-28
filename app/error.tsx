'use client';
import {ErrorRecovery} from '@/components/error-recovery';
import {Brand} from '@/components/ui';
export default function ErrorPage({reset}:{reset:()=>void}){
 return <><header className="shop-header"><div className="shell flex min-h-16 items-center"><Brand/></div></header><main id="contenu" tabIndex={-1}><ErrorRecovery reset={reset}/></main></>;
}
