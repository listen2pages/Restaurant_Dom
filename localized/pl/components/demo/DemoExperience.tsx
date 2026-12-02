'use client';

import Image from 'next/image';
import Link from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3, ChefHat, Users, Package, X, CircleHelp, LockKeyhole, Check } from 'lucide-react';

export const modules = [
  { key: 'panel', name: 'Panel', href: '/demo/panel', icon: BarChart3, description: 'Zobacz, co zarabia na Twój biznes.', detail: 'Sprzedaż, trendy i najpopularniejsze dania.', stat: 'Sprzedaż pod kontrolą', color: 'green' },
  { key: 'kitchen', name: 'Kuchnia', href: '/demo/kitchen', icon: ChefHat, description: 'Poznaj koszt każdej porcji.', detail: 'Receptury, składniki i marża Twojego menu.', stat: 'Od receptury do marży', color: 'orange' },
  { key: 'staff', name: 'Personel', href: '/demo/staff', icon: Users, description: 'Połącz grafik z kosztami zespołu.', detail: 'Karty pracowników, godziny i kalkulator płac.', stat: 'Każda zmiana ma znaczenie', color: 'purple' },
  { key: 'inventory', name: 'Magazyn', href: '/demo/inventory', icon: Package, description: 'Sprawdź, gdzie powstają straty.', detail: 'Stany, zużycie, odpady i ich wartość.', stat: 'Mniej odpadów, więcej kontroli', color: 'blue' },
] as const;

export type DemoModule = 'demo' | typeof modules[number]['key'];
type Step = { title: string; text: string; target?: string; href?: string };

const tutorials: Record<DemoModule, Step[]> = {
  demo: [
    { title: 'Zacznij od wyników', text: 'Kliknij tutaj, aby zobaczyć demo swojego panelu. Sprawdź sprzedaż, trendy i wyniki restauracji.', target: 'demo-panel', href: '/demo/panel' },
    { title: 'Zajrzyj do kuchni', text: 'Kliknij tutaj, aby zobaczyć demo swojej kuchni. Otwórz kartę dania i poznaj koszt składników oraz marżę.', target: 'demo-kitchen', href: '/demo/kitchen' },
    { title: 'Poznaj swój zespół', text: 'Kliknij tutaj, aby zobaczyć demo swojego personelu. Przejdź do grafiku i oblicz wynagrodzenia za wybrany okres.', target: 'demo-staff', href: '/demo/staff' },
    { title: 'Ogranicz straty w magazynie', text: 'Otwórz demo magazynu. Sprawdź zakupy, zużycie, historię dostaw i koszt zarejestrowanych strat.', target: 'demo-inventory', href: '/demo/inventory' },
  ],
  panel: [
    { title: 'Twoje wyniki w jednym miejscu', text: 'To przykładowy raport sprzedaży restauracji. Karty pokazują przychód, podatek, wolumen i strukturę kategorii.' },
    { title: 'Od liczb do decyzji', text: 'Przewiń do wykresów i porównaj produkty, dni, godziny oraz kanały sprzedaży. Możesz też przełączać miesiące w panelu bocznym.' },
    { title: 'Teraz sprawdź swój lokal', text: 'Wybierz subskrypcję, aby wgrać własne eksporty POS i wygenerować analizę swojej restauracji.' },
  ],
  kitchen: [
    { title: 'Każde danie ma swoją kartę', text: 'Tutaj zobaczysz pełne menu demo: zdjęcia, cenę sprzedaży, koszt porcji i marżę. Wyszukaj danie lub przełącz widok.', target: 'kitchen-menu' },
    { title: 'Zajrzyj do receptury', text: 'Kliknij „Otwórz recepturę” na dowolnym daniu, aby otworzyć panel ze składnikami, kosztami i strukturą marży.', target: 'kitchen-menu' },
    { title: 'Dodaj własne menu', text: 'Dodawanie i edycja dań oraz import dokumentów odblokujesz w subskrypcji.' },
  ],
  staff: [
    { title: 'Poznaj zespół demo', text: 'Karty pracowników łączą rolę, stawkę, zaplanowane godziny i wynagrodzenie. Wszystkie liczby dotyczą tego samego wybranego okresu.', target: 'staff-tabs' },
    { title: 'Otwórz grafik pracy', text: 'Wybierz zakładkę „Grafik i płace”. Zobaczysz zmiany, obsadę i kalkulator wynagrodzeń dla całego zespołu.', target: 'staff-tabs' },
    { title: 'Przelicz koszty zespołu', text: 'Zmień zakres dat lub przetestuj stawkę w kalkulatorze. Karty i podsumowania przeliczą się razem.' },
  ],
  inventory: [
    { title: 'Zobacz zakupy i straty', text: 'Ten magazyn zawiera pełne przykładowe dane. Sprawdź stany, zakupy, dostawy oraz wartość zarejestrowanych strat.', target: 'inventory-summary' },
    { title: 'Sprawdź historię i porównania', text: 'Rozwiń historię ruchów produktu, porównaj miesiące lub przetestuj dodanie wpisu bez zapisywania w bazie.', target: 'inventory-items' },
    { title: 'Przejdź na własne dane', text: 'Dodawanie i edycję własnych produktów oraz trwały zapis historii odblokujesz w subskrypcji.' },
  ],
};

function moduleFromPath(pathname: string): DemoModule {
  if (pathname.startsWith('/demo/panel')) return 'panel';
  if (pathname.startsWith('/demo/kitchen')) return 'kitchen';
  if (pathname.startsWith('/demo/staff')) return 'staff';
  if (pathname.startsWith('/demo/inventory')) return 'inventory';
  return 'demo';
}

export function DemoTour({ module }: { module?: DemoModule }) {
  const pathname = usePathname();
  const activeModule = module ?? moduleFromPath(pathname);
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(false);
  const steps = tutorials[activeModule];
  const key = `jw:demo-tour:v2:${activeModule}`;

  const finish = () => {
    try { localStorage.setItem(key, 'seen'); } catch { /* Tutorial still works without browser storage. */ }
    dialog.current?.close();
    setOpen(false);
  };

  useEffect(() => {
    const dialogEl = dialog.current;
    dialogEl?.close();
    const frame = requestAnimationFrame(() => {
      setStep(0);
      try {
        if (localStorage.getItem(key)) {
          setOpen(false);
          return;
        }
      } catch { /* Storage may be disabled. */ }
      setOpen(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);

  useEffect(() => {
    if (!open) return;
    const current = steps[step];
    const element = current?.target ? document.getElementById(current.target) : null;
    element?.setAttribute('data-demo-highlight', 'true');
    element?.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (!dialog.current?.open) dialog.current?.showModal();
    return () => element?.removeAttribute('data-demo-highlight');
  }, [open, step, steps]);

  const current = steps[step] || steps[0];

  const openTour = () => {
    setStep(0);
    setOpen(true);
    if (!dialog.current?.open) dialog.current?.showModal();
  };

  return <>
    <button type="button" className="demo-button demo-button-quiet workspace-demo-guide-btn" onClick={openTour} aria-label="Przewodnik" title="Przewodnik">
      <CircleHelp size={15} /><span>{"Przewodnik"}</span>
    </button>
    <dialog ref={dialog} className={`demo-dialog demo-tour ${activeModule === 'demo' && step >= 2 ? 'demo-tour-left' : ''}`} aria-labelledby={`tour-title-${activeModule}`} aria-describedby={`tour-text-${activeModule}`} onCancel={finish} onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) finish(); }}>
      <div className="demo-dialog-top"><Image src="/logo.png" alt="Restaurant Dom" width={46} height={46} /><span className="demo-eyebrow">{"Twój przewodnik · "}{step + 1}/{steps.length}</span><button type="button" autoFocus className="demo-icon-button" aria-label="Zamknij przewodnik" onClick={finish}><X size={20} /></button></div>
      <div aria-live="polite" aria-atomic="true"><h2 id={`tour-title-${activeModule}`}>{current.title}</h2><p id={`tour-text-${activeModule}`}>{current.text}</p></div>
      <div className="demo-step-dots" aria-hidden="true">{steps.map((s, i) => <span key={s.title} className={i <= step ? 'filled' : ''} />)}</div>
      {current.href && <Link className="demo-tour-link" href={current.href} onClick={finish}>{"Otwórz ten moduł "}<ArrowRight size={16} /></Link>}
      <div className="demo-dialog-actions"><button type="button" className="demo-button demo-button-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> {" Wstecz"}</button><button type="button" className="demo-button" onClick={() => step === steps.length - 1 ? finish() : setStep(step + 1)}>{step === steps.length - 1 ? 'Zakończ' : 'Dalej'} <ArrowRight size={16} /></button></div>
    </dialog>
  </>;
}

export function DemoTopbarTools() {
  return (
    <>
      <span className="workspace-demo-badge">{"Dane przykładowe"}</span>
      <DemoTour />
      <Link href="/pricing" className="demo-button workspace-demo-cta">
        <span>{"Wybierz plan"}</span>
        <ArrowRight size={14} />
      </Link>
    </>
  );
}

export function SubscribeDialog({ feature, onClose }: { feature: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    return () => { dialog.current?.close(); };
  }, []);
  return <dialog className="demo-dialog demo-subscribe" ref={dialog} aria-labelledby="subscribe-title" aria-describedby="subscribe-description" onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="demo-dialog-top"><span className="demo-feature-icon green"><LockKeyhole size={24} /></span><span className="demo-eyebrow">{"Twój lokal. Twoje dane."}</span><button type="button" className="demo-icon-button" aria-label="Zamknij ofertę" onClick={onClose}><X size={20} /></button></div>
    <h2 id="subscribe-title">{"Odblokuj: "}{feature.toLocaleLowerCase('pl-PL')}</h2>
    <p id="subscribe-description">{"Poznajesz teraz wersję demonstracyjną. Wybierz plan z zarządzaniem, aby korzystać z tej funkcji we własnej restauracji."}</p>
    <ul className="demo-benefits"><li><Check size={17} /> {" Własne dane i zapis zmian"}</li><li><Check size={17} /> {" Panel, kuchnia, personel i magazyn"}</li><li><Check size={17} /> {" Wszystko w jednym miejscu"}</li></ul>
    <Link autoFocus className="demo-button demo-button-wide" href="/pricing">{"Zobacz plany i subskrybuj "}<ArrowRight size={17} /></Link>
    <button type="button" className="demo-button demo-button-quiet demo-button-wide" onClick={onClose}>{"Wróć do demo"}</button>
  </dialog>;
}

export function DemoFooter() {
  return <section className="demo-conversion"><div><span className="demo-eyebrow">{"Z demo do Twojej restauracji"}</span><h2>{"Teraz czas na Twój biznes."}</h2><p>{"Poznaj plany i zacznij pracować na własnych danych."}</p></div><Link className="demo-button demo-button-yellow" href="/pricing">{"Wybierz subskrypcję "}<ArrowRight size={18} /></Link></section>;
}
