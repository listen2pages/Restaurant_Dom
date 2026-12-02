'use client';

import Image from 'next/image';
import Link from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3, ChefHat, Users, Package, X, CircleHelp, LockKeyhole, Check } from 'lucide-react';

export const modules = [
  { key: 'panel', name: "Панель", href: '/demo/panel', icon: BarChart3, description: "Узнайте, что приносит прибыль вашему бизнесу.", detail: "Продажи, тенденции и самые популярные блюда.", stat: "Продажи под контролем", color: 'green' },
  { key: 'kitchen', name: "Кухня", href: '/demo/kitchen', icon: ChefHat, description: "Узнайте себестоимость каждой порции.", detail: "Рецептуры, ингредиенты и маржа меню.", stat: "От рецептуры к марже", color: 'orange' },
  { key: 'staff', name: "Персонал", href: '/demo/staff', icon: Users, description: "Свяжите график с расходами на команду.", detail: "Карточки сотрудников, часы и калькулятор зарплаты.", stat: "Каждая смена важна", color: 'purple' },
  { key: 'inventory', name: "Склад", href: '/demo/inventory', icon: Package, description: "Узнайте, где возникают потери.", detail: "Остатки, расход, отходы и их стоимость.", stat: "Меньше отходов, больше контроля", color: 'blue' },
] as const;

export type DemoModule = 'demo' | typeof modules[number]['key'];
type Step = { title: string; text: string; target?: string; href?: string };

const tutorials: Record<DemoModule, Step[]> = {
  demo: [
    { title: "Начните с результатов", text: "Нажмите для демо панели. Изучите продажи, тенденции и результаты ресторана.", target: 'demo-panel', href: '/demo/panel' },
    { title: "Посмотреть кухню", text: "Нажмите для демо кухни. Откройте карточку блюда для стоимости ингредиентов и маржи.", target: 'demo-kitchen', href: '/demo/kitchen' },
    { title: "Познакомьтесь с командой", text: "Нажмите для демо персонала. Откройте график и рассчитайте зарплаты за период.", target: 'demo-staff', href: '/demo/staff' },
    { title: "Сократите потери склада", text: "Откройте демо склада. Изучите закупки, расход, историю поставок и стоимость списаний.", target: 'demo-inventory', href: '/demo/inventory' },
  ],
  panel: [
    { title: "Ваши результаты в одном месте", text: "Это пример отчёта о продажах ресторана. Карточки показывают выручку, налог, объём и структуру категорий." },
    { title: "От цифр к решениям", text: "Прокрутите к графикам, чтобы сравнить товары, дни, часы и каналы продаж. В боковой панели можно переключать месяцы." },
    { title: "Теперь проверьте своё заведение", text: "Выберите подписку, чтобы загрузить свои экспорты POS и построить аналитику вашего ресторана." },
  ],
  kitchen: [
    { title: "У каждого блюда есть карточка", text: "Здесь доступно полное демо-меню: фото, цена продажи, себестоимость порции и маржа. Ищите блюда или меняйте вид.", target: 'kitchen-menu' },
    { title: "Посмотреть рецептуру", text: "Нажмите «Открыть рецептуру» на любом блюде, чтобы открыть панель с ингредиентами, себестоимостью и маржой.", target: 'kitchen-menu' },
    { title: "Добавьте своё меню", text: "Добавление и редактирование блюд, а также импорт документов доступны по подписке." },
  ],
  staff: [
    { title: "Познакомьтесь с демо-командой", text: "Карточки объединяют роль, ставку, часы и зарплату. Все цифры относятся к выбранному периоду.", target: 'staff-tabs' },
    { title: "Открыть рабочий график", text: "Откройте вкладку «График и оплата», чтобы увидеть смены, укомплектованность и калькулятор зарплат команды.", target: 'staff-tabs' },
    { title: "Пересчитайте расходы команды", text: "Измените период или проверьте ставку в калькуляторе — карточки и итоги пересчитаются вместе." },
  ],
  inventory: [
    { title: "Смотрите закупки и потери", text: "На этом складе загружены полные примеры данных. Проверьте остатки, закупки, поставки и стоимость потерь.", target: 'inventory-summary' },
    { title: "Изучите историю и сравнения", text: "Разверните историю движений товара, сравните месяцы или протестируйте добавление записи без сохранения в базу.", target: 'inventory-items' },
    { title: "Перейдите к своим данным", text: "Добавление и редактирование своих товаров и сохранение истории доступны по подписке." },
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
    <button type="button" className="demo-button demo-button-quiet workspace-demo-guide-btn" onClick={openTour} aria-label="Путеводитель" title="Путеводитель">
      <CircleHelp size={15} /><span>{"Путеводитель"}</span>
    </button>
    <dialog ref={dialog} className={`demo-dialog demo-tour ${activeModule === 'demo' && step >= 2 ? 'demo-tour-left' : ''}`} aria-labelledby={`tour-title-${activeModule}`} aria-describedby={`tour-text-${activeModule}`} onCancel={finish} onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) finish(); }}>
      <div className="demo-dialog-top"><Image src="/logo.png" alt="Restaurant Dom" width={46} height={46} /><span className="demo-eyebrow">{"Ваш гид · "}{step + 1}/{steps.length}</span><button type="button" autoFocus className="demo-icon-button" aria-label="Закрыть гид" onClick={finish}><X size={20} /></button></div>
      <div aria-live="polite" aria-atomic="true"><h2 id={`tour-title-${activeModule}`}>{current.title}</h2><p id={`tour-text-${activeModule}`}>{current.text}</p></div>
      <div className="demo-step-dots" aria-hidden="true">{steps.map((s, i) => <span key={s.title} className={i <= step ? 'filled' : ''} />)}</div>
      {current.href && <Link className="demo-tour-link" href={current.href} onClick={finish}>{"Открыть модуль "}<ArrowRight size={16} /></Link>}
      <div className="demo-dialog-actions"><button type="button" className="demo-button demo-button-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> {" Назад"}</button><button type="button" className="demo-button" onClick={() => step === steps.length - 1 ? finish() : setStep(step + 1)}>{step === steps.length - 1 ? "Завершить" : "Далее"} <ArrowRight size={16} /></button></div>
    </dialog>
  </>;
}

export function DemoTopbarTools() {
  return (
    <>
      <span className="workspace-demo-badge">{"Пример данных"}</span>
      <DemoTour />
      <Link href="/pricing" className="demo-button workspace-demo-cta">
        <span>{"Выбрать тариф"}</span>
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
    <div className="demo-dialog-top"><span className="demo-feature-icon green"><LockKeyhole size={24} /></span><span className="demo-eyebrow">{"Ваше заведение. Ваши данные."}</span><button type="button" className="demo-icon-button" aria-label="Закрыть предложение" onClick={onClose}><X size={20} /></button></div>
    <h2 id="subscribe-title">{"Откройте: "}{feature.toLocaleLowerCase("ru-RU")}</h2>
    <p id="subscribe-description">{"Вы изучаете демо. Выберите тариф управления для использования функции в своём ресторане."}</p>
    <ul className="demo-benefits"><li><Check size={17} /> {" Ваши данные и сохранение изменений"}</li><li><Check size={17} /> {" Панель, кухня, персонал и склад"}</li><li><Check size={17} /> {" Всё в одном месте"}</li></ul>
    <Link autoFocus className="demo-button demo-button-wide" href="/pricing">{"Посмотреть тарифы и подписаться "}<ArrowRight size={17} /></Link>
    <button type="button" className="demo-button demo-button-quiet demo-button-wide" onClick={onClose}>{"Вернуться к демо"}</button>
  </dialog>;
}

export function DemoFooter() {
  return <section className="demo-conversion"><div><span className="demo-eyebrow">{"От демо к вашему ресторану"}</span><h2>{"Теперь очередь вашего бизнеса."}</h2><p>{"Посмотрите тарифы и начните работать со своими данными."}</p></div><Link className="demo-button demo-button-yellow" href="/pricing">{"Выбрать подписку "}<ArrowRight size={18} /></Link></section>;
}
