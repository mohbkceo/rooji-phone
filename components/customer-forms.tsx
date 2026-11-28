'use client';

import {startTransition, useActionState, useEffect, useRef, useState} from 'react';
import {issues} from '@/lib/shared';
import {submitRequest} from '@/app/actions';
import {ActionForm, Field, FormMessage} from './forms';
import {useUnsavedForm} from './use-unsaved-form';

type Identity = {name: string; phone: string};
const steps = ['Appareil', 'Problème', 'Contact'];
const deviceBrands = ['Apple', 'Samsung', 'Xiaomi', 'Google', 'Oppo', 'Honor'];

export function RepairForm({identity, dropoff}: {identity?: Identity; dropoff: boolean}) {
 const [step, setStep] = useState(0);
 const [review, setReview] = useState({device: '', issue: ''});
 const [errors, setErrors] = useState<Record<string, string>>({});
 const [state, submit, pending] = useActionState(submitRequest.bind(null, 'repair'), {});
 const form = useRef<HTMLFormElement>(null);
 const previousStep = useRef(step);
 useUnsavedForm(form, true, pending);

 useEffect(() => {
  if (previousStep.current === step) return;
  previousStep.current = step;
  form.current?.querySelector<HTMLElement>('[data-step="' + step + '"] [data-step-heading]')?.focus();
 }, [step]);

 function advance() {
  if (!form.current || step >= steps.length - 1) return;
  const fields = form.current.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[data-step="' + step + '"] :is(input, select, textarea)');
  if (!Array.from(fields).every(field => field.reportValidity())) return;
  if (step === 1) {
   const data = new FormData(form.current);
   setReview({device: [data.get('brand'), data.get('model')].join(' '), issue: String(data.get('issue') || '')});
  }
  setStep(step + 1);
 }

 const invalid = (name: string) => ({'aria-invalid': !!errors[name] || undefined, 'aria-describedby': errors[name] ? 'erreur-' + name : undefined});
 const error = (name: string) => errors[name] && <small className="repair-field-error" id={'erreur-' + name} role="alert">{errors[name]}</small>;

 return <form ref={form} action={submit} aria-busy={pending} className="form panel repair-flow [&_legend]:mb-4 [&_legend]:text-lg [&_legend]:font-semibold [&_fieldset>.field]:mb-3 [&_fieldset>.form-grid]:mb-3" onSubmit={event => {
  event.preventDefault();
  if (step < steps.length - 1) {advance(); return;}
  if (pending) return;
  const data = new FormData(event.currentTarget);
  startTransition(() => submit(data));
 }} onInvalid={event => {
  const field = event.target;
  if (field instanceof HTMLInputElement && field.name) {
   const message = field.name === 'issue' ? 'Sélectionnez un problème.' : field.validity.valueMissing ? 'Ce champ est obligatoire.' : field.validationMessage;
   setErrors(current => ({...current, [field.name]: message}));
  }
 }} onInput={event => {
  const field = event.target;
  if (field instanceof HTMLInputElement && errors[field.name]) {
   setErrors(current => ({...current, [field.name]: ''}));
  }
 }}>
  <ol className="repair-progress" aria-label="Étapes de réparation">
   {steps.map((label, index) => <li key={label} aria-current={index === step ? 'step' : undefined} data-complete={index < step}>
    <button type="button" disabled={index >= step || pending} onClick={() => setStep(index)} aria-label={index < step ? 'Modifier ' + label.toLowerCase() : undefined}>
     <span aria-hidden="true">{index + 1}</span>{label}
    </button>
   </li>)}
  </ol>

  <fieldset hidden={step !== 0} data-step="0">
   <legend><span tabIndex={-1} data-step-heading role="heading" aria-level={2}>Votre appareil</span></legend>
   <div className="form-grid">
    <Field label="Marque"><input name="brand" list="marques-reparation" required={step === 0} maxLength={60} placeholder="Ex. Apple" {...invalid('brand')}/>{error('brand')}</Field>
    <Field label="Modèle"><input name="model" required={step === 0} maxLength={80} placeholder="Ex. iPhone 13" {...invalid('model')}/>{error('model')}</Field>
   </div>
   <datalist id="marques-reparation">{deviceBrands.map(brand => <option key={brand} value={brand}/>)}</datalist>
  </fieldset>

  <fieldset hidden={step !== 1} data-step="1">
   <legend><span tabIndex={-1} data-step-heading role="heading" aria-level={2}>Quel est le problème ?</span></legend>
   <div className="repair-issues mb-3 grid grid-cols-2 gap-2 min-[480px]:grid-cols-3 md:grid-cols-2 xl:grid-cols-3">
    {issues.map((issue, i) => <label key={issue}>
     <input type="radio" name="issue" value={issue} required={step === 1 && i === 0} {...invalid('issue')}/><span>{issue}</span>
    </label>)}
   </div>
   <div className="mb-3 empty:hidden">{error('issue')}</div>
   <Field label="Description (facultatif)"><textarea name="description" rows={3} maxLength={600}/></Field>
   <Field label="Photos (facultatif, 3 max.)"><input name="photos" type="file" multiple accept="image/png,image/jpeg,image/webp"/></Field>
  </fieldset>

  <fieldset hidden={step !== 2} data-step="2">
   <legend><span tabIndex={-1} data-step-heading role="heading" aria-level={2}>Vos coordonnées</span></legend>
   <dl className="repair-review mb-4"><div><dt>Appareil</dt><dd>{review.device}</dd></div><div><dt>Problème</dt><dd>{review.issue}</dd></div></dl>
   <div className="form-grid">
    <Field label="Nom"><input name="name" required={step === 2} autoComplete="name" maxLength={100} defaultValue={identity?.name} {...invalid('name')}/>{error('name')}</Field>
    <Field label="Téléphone"><input name="phone" required={step === 2} type="tel" autoComplete="tel" maxLength={30} defaultValue={identity?.phone} {...invalid('phone')}/>{error('phone')}</Field>
   </div>
   <Field label="Dépôt"><select name="arrangement">{dropoff && <option>Dépôt en boutique</option>}<option>À convenir</option></select></Field>
  </fieldset>

  <FormMessage state={state}/>
  <div className="actions">
   {step > 0 && <button type="button" className="button secondary" disabled={pending} onClick={() => setStep(step - 1)}>Retour</button>}
   <button type="button" className="button primary" hidden={step === 2} onClick={advance}>Continuer</button>
   <button type="submit" className="button primary" hidden={step < 2} disabled={pending}>{pending ? 'Envoi…' : 'Envoyer la demande'}</button>
  </div>
 </form>;
}

export function ProductRequestForm({identity, model, variant}: {identity?: Identity; model: string; variant: string}) {
 return <div className="panel"><ActionForm protect action={submitRequest.bind(null, 'product')} label="Envoyer la demande" className="form request-form">
  <fieldset>
   <legend>Produit recherché</legend>
   <Field label="Produit ou modèle"><input name="product" required maxLength={110} defaultValue={model}/></Field>
   <div className="form-grid">
    <Field label="Variante (facultatif)"><input name="variant" maxLength={100} defaultValue={variant}/></Field>
    <Field label="Quantité"><input name="quantity" type="number" min="1" max="20" required defaultValue={1}/></Field>
   </div>
   <Field label="Détails (facultatif)"><textarea name="description" rows={2} maxLength={600}/></Field>
   <Field label="Photo (facultatif)"><input name="photos" type="file" accept="image/png,image/jpeg,image/webp"/></Field>
  </fieldset>
  <fieldset>
   <legend>Vos coordonnées</legend>
   <div className="form-grid">
    <Field label="Nom"><input name="name" required maxLength={100} autoComplete="name" defaultValue={identity?.name}/></Field>
    <Field label="Téléphone"><input name="phone" type="tel" required maxLength={30} autoComplete="tel" defaultValue={identity?.phone}/></Field>
   </div>
  </fieldset>
 </ActionForm></div>;
}

export function CopyLink() {
 const [status, setStatus] = useState('');
 return <>
  <button type="button" className="button secondary" onClick={async () => {
   try {
    const url = new URL(window.location.href);
    url.searchParams.delete('new');
    await navigator.clipboard.writeText(url.href);
    setStatus('Lien copié.');
   } catch {
    setStatus('Copiez le lien depuis la barre d’adresse.');
   }
  }}>Copier le lien de suivi</button>
  <span className="muted" role="status">{status}</span>
 </>;
}
