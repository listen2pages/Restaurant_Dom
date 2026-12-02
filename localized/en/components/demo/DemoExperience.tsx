'use client';

import Image from 'next/image';
import Link from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3, ChefHat, Users, Package, X, CircleHelp, LockKeyhole, Check } from 'lucide-react';

export const modules = [
  { key: 'panel', name: "Dashboard", href: '/demo/panel', icon: BarChart3, description: "See what earns money for your business.", detail: "Sales, trends and your most popular dishes.", stat: "Sales under control", color: 'green' },
  { key: 'kitchen', name: "Kitchen", href: '/demo/kitchen', icon: ChefHat, description: "Know the cost of every portion.", detail: "Recipes, ingredients and your menu's margin.", stat: "From recipe to margin", color: 'orange' },
  { key: 'staff', name: "Staff", href: '/demo/staff', icon: Users, description: "Connect your schedule to team costs.", detail: "Employee cards, hours and payroll calculator.", stat: "Every shift matters", color: 'purple' },
  { key: 'inventory', name: "Inventory", href: '/demo/inventory', icon: Package, description: "See where losses happen.", detail: "Stock, usage, waste and their value.", stat: "Less waste, more control", color: 'blue' },
] as const;

export type DemoModule = 'demo' | typeof modules[number]['key'];
type Step = { title: string; text: string; target?: string; href?: string };

const tutorials: Record<DemoModule, Step[]> = {
  demo: [
    { title: "Start with results", text: "Click here to view your dashboard demo. Explore sales, trends and restaurant results.", target: 'demo-panel', href: '/demo/panel' },
    { title: "Explore kitchen", text: "Click here to view the kitchen demo. Open a dish card to see ingredient costs and margin.", target: 'demo-kitchen', href: '/demo/kitchen' },
    { title: "Meet your team", text: "Click here to view the staff demo. Open the schedule and calculate pay for a selected period.", target: 'demo-staff', href: '/demo/staff' },
    { title: "Reduce inventory losses", text: "Open the inventory demo. Check purchases, usage, delivery history and recorded waste costs.", target: 'demo-inventory', href: '/demo/inventory' },
  ],
  panel: [
    { title: "Your results in one place", text: "This is a sample restaurant sales report. The cards show revenue, tax, volume and category mix." },
    { title: "From numbers to decisions", text: "Scroll to the charts to compare products, days, hours and sales channels. You can also switch months in the sidebar." },
    { title: "Now check your own business", text: "Choose a subscription to upload your own POS exports and generate analytics for your restaurant." },
  ],
  kitchen: [
    { title: "Every dish has a card", text: "Here you can browse the full demo menu: photos, sale price, portion cost and margin. Search for a dish or switch views.", target: 'kitchen-menu' },
    { title: "Explore recipe", text: "Click \"Open recipe\" on any dish to open the drawer with ingredients, costs and margin breakdown.", target: 'kitchen-menu' },
    { title: "Add your own menu", text: "Adding and editing dishes as well as importing documents are unlocked with a subscription." },
  ],
  staff: [
    { title: "Meet the demo team", text: "Employee cards combine roles, rates, scheduled hours and pay. All numbers relate to the same selected period.", target: 'staff-tabs' },
    { title: "Open work schedule", text: "Select the \"Schedule & pay\" tab to see shifts, staffing coverage and the team payroll calculator.", target: 'staff-tabs' },
    { title: "Recalculate team costs", text: "Change the date range or test a rate in the calculator. Cards and totals recalculate together." },
  ],
  inventory: [
    { title: "See purchases and waste", text: "This inventory holds full sample data. Inspect stock levels, purchases, deliveries and recorded waste costs.", target: 'inventory-summary' },
    { title: "Explore history and comparisons", text: "Expand any item's movement history, compare months or try adding an entry without saving to the database.", target: 'inventory-items' },
    { title: "Switch to your own data", text: "Adding and editing your own products and saving history permanently are unlocked with a subscription." },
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
    <button type="button" className="demo-button demo-button-quiet workspace-demo-guide-btn" onClick={openTour} aria-label="Guide" title="Guide">
      <CircleHelp size={15} /><span>{"Guide"}</span>
    </button>
    <dialog ref={dialog} className={`demo-dialog demo-tour ${activeModule === 'demo' && step >= 2 ? 'demo-tour-left' : ''}`} aria-labelledby={`tour-title-${activeModule}`} aria-describedby={`tour-text-${activeModule}`} onCancel={finish} onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) finish(); }}>
      <div className="demo-dialog-top"><Image src="/logo.png" alt="Restaurant Dom" width={46} height={46} /><span className="demo-eyebrow">{"Your guide · "}{step + 1}/{steps.length}</span><button type="button" autoFocus className="demo-icon-button" aria-label="Close guide" onClick={finish}><X size={20} /></button></div>
      <div aria-live="polite" aria-atomic="true"><h2 id={`tour-title-${activeModule}`}>{current.title}</h2><p id={`tour-text-${activeModule}`}>{current.text}</p></div>
      <div className="demo-step-dots" aria-hidden="true">{steps.map((s, i) => <span key={s.title} className={i <= step ? 'filled' : ''} />)}</div>
      {current.href && <Link className="demo-tour-link" href={current.href} onClick={finish}>{"Open this module "}<ArrowRight size={16} /></Link>}
      <div className="demo-dialog-actions"><button type="button" className="demo-button demo-button-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> {" Back"}</button><button type="button" className="demo-button" onClick={() => step === steps.length - 1 ? finish() : setStep(step + 1)}>{step === steps.length - 1 ? "Finish" : "Next"} <ArrowRight size={16} /></button></div>
    </dialog>
  </>;
}

export function DemoTopbarTools() {
  return (
    <>
      <span className="workspace-demo-badge">{"Sample data"}</span>
      <DemoTour />
      <Link href="/pricing" className="demo-button workspace-demo-cta">
        <span>{"Choose plan"}</span>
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
    <div className="demo-dialog-top"><span className="demo-feature-icon green"><LockKeyhole size={24} /></span><span className="demo-eyebrow">{"Your business. Your data."}</span><button type="button" className="demo-icon-button" aria-label="Close offer" onClick={onClose}><X size={20} /></button></div>
    <h2 id="subscribe-title">{"Unlock: "}{feature.toLocaleLowerCase("en-GB")}</h2>
    <p id="subscribe-description">{"You are exploring the demo. Choose a management plan to use this feature in your restaurant."}</p>
    <ul className="demo-benefits"><li><Check size={17} /> {" Your data and saved changes"}</li><li><Check size={17} /> {" Dashboard, kitchen, staff and inventory"}</li><li><Check size={17} /> {" Everything in one place"}</li></ul>
    <Link autoFocus className="demo-button demo-button-wide" href="/pricing">{"See plans and subscribe "}<ArrowRight size={17} /></Link>
    <button type="button" className="demo-button demo-button-quiet demo-button-wide" onClick={onClose}>{"Back to demo"}</button>
  </dialog>;
}

export function DemoFooter() {
  return <section className="demo-conversion"><div><span className="demo-eyebrow">{"From demo to your restaurant"}</span><h2>{"Now it is time for your business."}</h2><p>{"Explore plans and start working with your own data."}</p></div><Link className="demo-button demo-button-yellow" href="/pricing">{"Choose a subscription "}<ArrowRight size={18} /></Link></section>;
}
