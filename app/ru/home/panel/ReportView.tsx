'use client';
import {useRegionalSettings} from '@/i18n/useRegionalSettings';
import {formatMoney,getCurrency} from '@/utils/global-settings';

import { createContext,useContext,useEffect,useState,type FormEvent,type KeyboardEvent,type ReactNode } from 'react';
import { ResponsiveContainer,BarChart,Bar,XAxis,YAxis,CartesianGrid,Tooltip,PieChart,Pie,Cell,Legend,AreaChart,Area } from 'recharts';
import type { Report,PanelBills } from "@/localized/ru/utils/panel/types";
import {sumBills} from '@/utils/panel/bills';
import {categoryKind} from "@/localized/ru/utils/panel/categories";
import EstimateNotice from '@/i18n/EstimateNotice';
import {Banknote,Receipt,Package,Calculator,UtensilsCrossed,Zap,Droplets,Flame,Trash2,FileText,Pencil} from 'lucide-react';
import {useReducedMotion} from 'motion/react';
const ReportCurrency=createContext<string>('');
const colors=['#b87333','#6b8e6b','#4a7c7c','#8b5e3c','#a0917f','#a0522d'];
const useReportMoney=()=>{const currency=useContext(ReportCurrency);return (n:number|null)=>n===null?"Нет данных":formatMoney(n,currency,"ru-RU");};
const number=(n:number|null)=>n===null?"Нет данных":n.toLocaleString("ru-RU",{maximumFractionDigits:2});
const percent=(n:number|null)=>n===null?"Нет данных":number(n)+'%';
function Card({title,children,available=true}:{title:string;children:ReactNode;available?:boolean}){useRegionalSettings();return available?<section className="report-card"><h2 className="report-card-title">{title.replace(/^[^\p{L}\p{N}]+/u,'')}</h2>{children}</section>:null;}
function Empty(){useRegionalSettings();return <p className="demo-muted py-8">{"В загруженных файлах нет данных для этого раздела."}</p>;}
type ChartRow={name:string;value:number;net?:number|null};
function Bars({data,net=false}:{data:ChartRow[];net?:boolean}){const money=useReportMoney(),reduced=useReducedMotion();return data.length?<div style={{height:Math.min(400,Math.max(160,data.length*(net?40:30)+38))}}><ResponsiveContainer width="100%" height="100%"><BarChart data={data} layout="vertical" margin={{left:0,right:20}}><CartesianGrid strokeDasharray="3 3" stroke="#d4c8bb" opacity={0.4}/><XAxis type="number" tick={{fontSize:11}}/><YAxis dataKey="name" type="category" width={120} tick={{fontSize:10}}/><Tooltip formatter={value=>money(Number(value))}/>{net&&<Bar dataKey="net" name="Без налога" fill="#b87333" radius={[0,4,4,0]} animationDuration={500} isAnimationActive={!reduced}/>}<Bar dataKey="value" name="С налогом" fill="#4a7c7c" radius={[0,4,4,0]} animationDuration={500} isAnimationActive={!reduced}/></BarChart></ResponsiveContainer></div>:<Empty/>;}
function PieData({data}:{data:ChartRow[]}){const money=useReportMoney(),reduced=useReducedMotion();useRegionalSettings();
  if(!data.length)return <Empty/>;
  if(data.some(d=>d.value<0)||data.every(d=>d.value===0))return <div>{data.map(d=><p key={d.name} className="flex justify-between py-2"><span>{d.name}</span><span>{money(d.value)}</span></p>)}<p className="demo-muted">{"Нулевые значения и возвраты показаны численно."}</p></div>;
  return <div className="h-[280px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie isAnimationActive={!reduced} animationDuration={500} data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3} stroke="#f7f4ef">{data.map((d,i)=><Cell key={d.name} fill={colors[i%colors.length]}/>)}</Pie><Tooltip formatter={value=>money(Number(value))}/><Legend iconType="circle" iconSize={10}/></PieChart></ResponsiveContainer></div>;
}
type BillCardId='electricity'|'water_sewer'|'gas'|'trash_recycling'|'other';
function BillsSection({bills,includeBills,togglingBills,onToggleInclude,onSaveBills}:{bills?:PanelBills|null;includeBills:boolean;togglingBills:boolean;onToggleInclude:()=>void;onSaveBills:(next:PanelBills)=>Promise<void>}){
  const money=useReportMoney();
  const [editing,setEditing]=useState<BillCardId|null>(null);
  const [draftAmount,setDraftAmount]=useState('');
  const [draftName,setDraftName]=useState('');
  const [saving,setSaving]=useState(false);
  const [billError,setBillError]=useState('');
  const current=bills||{};
  const billsTotal=sumBills(bills);
  const items:[BillCardId,string,typeof Zap][]=[
    ['electricity',"Электричество",Zap],
    ['water_sewer',"Вода и канализация",Droplets],
    ['gas',"Газ",Flame],
    ['trash_recycling',"Вывоз мусора",Trash2],
    ['other',"Прочее",FileText],
  ];
  function startEdit(id:BillCardId){
    if(saving)return;
    setBillError('');
    setEditing(id);
    if(id==='other'){
      setDraftName(current.other?.name||'');
      setDraftAmount(current.other?.amount!=null?String(current.other.amount):'');
    }else{
      setDraftName('');
      setDraftAmount(current[id]!=null?String(current[id]):'');
    }
  }
  function cancelEdit(){
    if(saving)return;
    setEditing(null);
    setBillError('');
  }
  async function submitEdit(event:FormEvent){
    event.preventDefault();
    if(!editing||saving)return;
    const raw=draftAmount.trim().replace(/\s+/g,'').replace(',','.');
    let parsed:number|null=null;
    if(raw!==''){
      const n=Number(raw);
      if(!Number.isFinite(n)||n<0||n>100000000){
        setBillError("Введите корректную сумму.");
        return;
      }
      parsed=Math.round(n*1000)/1000;
    }
    const next:PanelBills={...current,include_in_revenue:includeBills};
    if(editing==='other'){
      const name=draftName.trim();
      if(!name&&parsed===null)delete next.other;
      else next.other={name,amount:parsed};
    }else{
      if(parsed===null)delete next[editing];
      else next[editing]=parsed;
    }
    setSaving(true);
    setBillError('');
    try{
      await onSaveBills(next);
      setEditing(null);
    }catch(e){
      setBillError(e instanceof Error?e.message:"Не удалось сохранить счета. Попробуйте снова.");
    }finally{
      setSaving(false);
    }
  }
  function onKeyDown(event:KeyboardEvent){
    if(event.key==='Escape')cancelEdit();
  }
  return <div className="report-bills-wrap">
    <div className="report-bills-bar">
      <div className="report-bills-meta">
        <span className="report-bills-title">{"Ежемесячные счета"}</span>
        <span className="report-bills-total">{"Сумма счетов"}: <strong>{money(billsTotal)}</strong></span>
      </div>
      <button type="button" role="switch" aria-checked={includeBills} disabled={togglingBills||saving} className={'report-bills-toggle'+(includeBills?' is-on':'')} onClick={onToggleInclude}>
        <span className="report-bills-switch" aria-hidden="true"><span/></span>
        <span>{"Учитывать счета в выручке"}</span>
        <span className="report-bills-state">{includeBills?"Вкл.":"Выкл."}</span>
      </button>
    </div>
    <div className="report-kpis report-bills" aria-label="Ежемесячные счета">
      {items.map(([id,defaultLabel,Icon])=>{
        const isOther=id==='other';
        const amount=isOther?(current.other?.amount??null):(current[id]??null);
        const customName=isOther?(current.other?.name?.trim()||''):'';
        const label=customName||defaultLabel;
        const isEditing=editing===id;
        if(isEditing){
          return <form key={id} className="report-kpi report-bill-card is-editing" onSubmit={submitEdit} onKeyDown={onKeyDown}>
            <Icon size={19} strokeWidth={1.7} className="report-kpi-icon"/>
            <p className="report-kpi-label">{defaultLabel}</p>
            {isOther&&<input type="text" className="report-bill-input" maxLength={80} placeholder="Название расхода" value={draftName} onChange={e=>setDraftName(e.target.value)} disabled={saving} autoFocus/>}
            <input type="text" inputMode="decimal" className="report-bill-input" placeholder="Сумма" value={draftAmount} onChange={e=>setDraftAmount(e.target.value)} disabled={saving} autoFocus={!isOther}/>
            {billError&&<p role="alert" className="report-bill-error">{billError}</p>}
            <div className="report-bill-actions">
              <button type="submit" className="report-bill-save" disabled={saving}>{saving?"Сохранение…":"Сохранить"}</button>
              <button type="button" className="report-bill-cancel" disabled={saving} onClick={cancelEdit}>{"Отмена"}</button>
            </div>
          </form>;
        }
        return <button key={id} type="button" className="report-kpi report-bill-card" onClick={()=>startEdit(id)}>
          <Pencil size={13} strokeWidth={1.8} className="report-bill-edit-icon" aria-hidden="true"/>
          <Icon size={19} strokeWidth={1.7} className="report-kpi-icon"/>
          <p className="report-kpi-label">{label}</p>
          <p className={amount!==null?'report-kpi-value':'report-kpi-value is-empty'}>{amount!==null?money(amount):'—'}</p>
          <p className="report-kpi-note">{amount!==null||customName?"Нажмите, чтобы изменить":"Нажмите, чтобы ввести"}</p>
        </button>;
      })}
    </div>
  </div>;
}
export default function ReportView({report:r,bills,onSaveBills}:{report:Report;bills?:PanelBills|null;onSaveBills?:(next:PanelBills)=>Promise<void>}){const uiCurrency=useRegionalSettings();return <ReportCurrency.Provider value={uiCurrency}><ReportContents report={r} bills={bills} onSaveBills={onSaveBills}/></ReportCurrency.Provider>;}
function ReportContents({report:r,bills,onSaveBills}:{report:Report;bills?:PanelBills|null;onSaveBills?:(next:PanelBills)=>Promise<void>}){const money=useReportMoney(),reduced=useReducedMotion();
  const [page,setPage]=useState(0);
  const [includeBills,setIncludeBills]=useState(Boolean(bills?.include_in_revenue));
  const [togglingBills,setTogglingBills]=useState(false);
  useEffect(()=>{setIncludeBills(Boolean(bills?.include_in_revenue));},[bills?.include_in_revenue,r.period]);
  const billsTotal=onSaveBills?sumBills(bills):0;
  const applyBills=Boolean(onSaveBills&&includeBills&&billsTotal>0);
  const effectiveGross=applyBills?r.totals.gross-billsTotal:r.totals.gross;
  const effectiveNet=r.totals.net===null?null:(applyBills?r.totals.net-billsTotal:r.totals.net);
  async function toggleIncludeBills(){
    if(!onSaveBills||togglingBills)return;
    const nextValue=!includeBills;
    setIncludeBills(nextValue);
    setTogglingBills(true);
    try{
      await onSaveBills({...(bills||{}),include_in_revenue:nextValue});
    }catch{
      setIncludeBills(!nextValue);
    }finally{
      setTogglingBills(false);
    }
  }
  const receiptOnly=r.granularity==='receipts';
  const categories=new Map<string,{gross:number;net:number|null;vat:number|null;qty:number;items:number}>();
  const vats=new Map<number,number>();
  for(const p of r.posData){
    const c=categories.get(p.kategoria)||{gross:0,net:0,vat:0,qty:0,items:0};c.gross+=p.wartoscBrutto;c.net=c.net===null||p.wartoscNetto===null?null:c.net+p.wartoscNetto;c.vat=c.vat===null||p.kwotaVAT===null?null:c.vat+p.kwotaVAT;c.qty+=p.iloscSprzedana;c.items++;categories.set(p.kategoria,c);
    if(p.vat!==null&&p.kwotaVAT!==null)vats.set(p.vat,(vats.get(p.vat)||0)+p.kwotaVAT);
  }
  const byRevenue=[...r.posData].sort((a,b)=>b.wartoscBrutto-a.wartoscBrutto),byQty=[...r.posData].sort((a,b)=>b.iloscSprzedana-a.iloscSprzedana);
  const food=r.posData.filter(p=>['food','main','starter'].includes(categoryKind(p.kategoria,r.categoryGroups))).reduce((s,p)=>s+p.wartoscBrutto,0),drinks=r.posData.filter(p=>['drink','alcohol'].includes(categoryKind(p.kategoria,r.categoryGroups))).reduce((s,p)=>s+p.wartoscBrutto,0);
  const recognized=food+drinks;
  const hasBasket=Object.values(r.basketStats).some(value=>value!==null);
  const hasTax=!!(r.taxBreakdown?.length||vats.size);
  const unavailable=[!r.posData.length?"Товары и бестселлеры":null,!categories.size?"Категории":null,!hasTax?"Налоговый расчёт":null,!r.dailyTrend.length?"Дневная динамика выручки":null,!r.sourceStats.length?"Каналы продаж (источники)":null,!r.hourlyTrend.length?"Почасовой анализ":null,!r.dayOfWeekTrend.length?"Выручка по дням недели":null,!r.employeeStats.length?"Результаты сотрудников и чаевые":null,!hasBasket?"Анализ корзины":null,!r.paymentStats.length?"Способы оплаты":null].filter(Boolean);
  const kpiIcons=[Banknote,Receipt,Package,Calculator,UtensilsCrossed];
  const kpis=[['💰',applyBills?"Выручка после счетов (с налогом)":"Общая выручка (с НДС)",money(effectiveGross),applyBills?"Счета: −"+money(billsTotal)+" · Без налога: "+money(effectiveNet):"Без НДС: "+money(r.totals.net)],['🧾',"Сумма собранного НДС",money(r.totals.vat),"По суммам без НДС или ставкам из файлов"],['📦',receiptOnly?"Количество чеков":"Проданное количество",number(receiptOnly?r.totals.receipts:r.totals.quantity),receiptOnly?"Одна строка на чек":r.posData.length+" товаров / ставок"],['🧮',receiptOnly?"Средняя сумма чека (AOV)":"Средняя цена позиции",receiptOnly?(r.totals.receipts?money(r.totals.gross/r.totals.receipts):"Нет данных"):(r.totals.quantity?money(r.totals.gross/r.totals.quantity):"Нет данных"),receiptOnly?"На чек":"На проданную единицу"],['🍽️',"Структура: еда и напитки",recognized&&r.totals.gross?percent(food/r.totals.gross*100)+' / '+percent(drinks/r.totals.gross*100):"Нет данных",receiptOnly?"Нужны позиции проданных товаров":"Другие категории: "+money(r.totals.gross-recognized)]];
  return <div className="workspace-report"><EstimateNotice report={r}/>
    <div className="report-kpis">{kpis.map(([,label,value,sub],i)=>{const Icon=kpiIcons[i];return <div key={i} className="report-kpi"><Icon size={19} strokeWidth={1.7} className="report-kpi-icon"/><p className="report-kpi-label">{label}</p><p className={'report-kpi-value'+(i===0&&effectiveGross<0?' text-red-800':'')}>{value}</p><p className="report-kpi-note">{sub}</p></div>;})}</div>
    {onSaveBills&&<BillsSection bills={bills} includeBills={includeBills} togglingBills={togglingBills} onToggleInclude={()=>{void toggleIncludeBills();}} onSaveBills={onSaveBills}/>}
    <div className="report-grid">{[byRevenue,byQty].map((data,index)=><Card key={index} available={data.length>0} title={index?"📈 Лидеры по количеству":"🏆 Лидеры по выручке"}><div className="space-y-3">{!data.length&&<Empty/>}{data.slice(0,5).map((p,i)=><div key={p.id} className="flex items-center gap-3"><span className="w-7 h-7 rounded-full bg-[#b87333] text-white flex items-center justify-center text-xs">{i+1}</span><div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{p.nazwa}</p><p className="text-[11px] text-[#9a877c]">{number(p.iloscSprzedana)} {" шт. · "}{money(p.cenaBrutto)}{"/шт."}</p></div><strong className="text-sm">{index?number(p.iloscSprzedana)+" шт.":money(p.wartoscBrutto)}</strong></div>)}</div></Card>)}</div>
    <div className="report-grid"><Card available={r.posData.length>0} title="Выручка по товарам"><Bars net data={byRevenue.slice(0,20).map(p=>({name:p.nazwa,value:p.wartoscBrutto,net:p.wartoscNetto}))}/>{byRevenue.length>20&&<p className="demo-muted">{"График: 20 крупнейших товаров. Полный список ниже."}</p>}</Card><Card available={categories.size>0} title="Доли категорий в выручке"><PieData data={[...categories].map(([name,c])=>({name,value:c.gross}))}/></Card></div>
    <div className="report-grid"><Card available={r.dailyTrend.length>0} title="📅 Динамика дневной выручки">{r.dailyTrend.length?<div className="h-[280px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={r.dailyTrend}><CartesianGrid strokeDasharray="3 3" stroke="#d4c8bb"/><XAxis dataKey="date" tick={{fontSize:10}} tickFormatter={v=>v.slice(8)}/><YAxis tick={{fontSize:11}}/><Tooltip formatter={value=>money(Number(value))}/><Area isAnimationActive={!reduced} animationDuration={600} type="monotone" dataKey="revenue" name="С налогом" stroke="#b87333" fill="#b8733333"/></AreaChart></ResponsiveContainer></div>:<Empty/>}</Card><Card available={hasTax} title="🧾 Расчёт НДС">{!(r.taxBreakdown?.length||vats.size)?<Empty/>:<PieData data={r.taxBreakdown?r.taxBreakdown.map(t=>({name:t.rate===null?"Ставка не указана":"Налог "+t.rate+'%',value:t.tax})):[...vats].map(([rate,value])=>({name:"Налог "+rate+'%',value}))}/>}</Card></div>
    {categories.size>0&&<h2 className="report-section-heading">{"Результаты по категориям"}</h2>}<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">{[...categories].map(([name,c])=><Card key={name} title={name}><p className="demo-muted mb-3">{c.items} {" товаров · "}{number(c.qty)} {" шт."}</p>{[["С налогом",c.gross],["Без налога",c.net],["НДС",c.vat]].map(([label,value])=><p key={label} className="flex justify-between text-xs py-1"><span>{label}</span><strong>{money(value as number|null)}</strong></p>)}</Card>)}</div>
    <div className="report-grid"><Card available={r.sourceStats.length>0} title="Каналы продаж (источники)"><PieData data={r.sourceStats.map(s=>({name:s.source,value:s.revenue}))}/></Card><Card available={r.sourceStats.length>0} title="📈 Эффективность каналов">{r.sourceStats.length?r.sourceStats.map(s=><div key={s.source} className="bg-[#efe8df] p-4 rounded-xl flex justify-between mb-3"><div><strong>{s.source}</strong><p className="text-xs">{"Заказы: "}{number(s.orders)}</p></div><div className="text-right"><p>{money(s.revenue)}</p><p className="text-xs">{"Средний чек: "}{money(s.aov)}</p></div></div>):<Empty/>}</Card></div>
    <div className="report-grid"><Card available={r.hourlyTrend.length>0} title="⏱️ Почасовой анализ (полные часы)"><Bars data={r.hourlyTrend.map(s=>({name:s.hour,value:s.revenue}))}/></Card><Card available={r.dayOfWeekTrend.length>0} title="📅 Выручка по дням недели"><Bars data={r.dayOfWeekTrend.map(s=>({name:s.day,value:s.revenue}))}/></Card></div>
    <div className="report-grid"><Card available={r.employeeStats.length>0} title="🧑‍🍳 Результаты персонала и чаевые"><Bars data={r.employeeStats.map(s=>({name:s.employee,value:s.revenue}))}/>{r.employeeStats.length>0&&<div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th className="text-left">{"Сотрудник"}</th><th>{"Выручка"}</th><th>{"Чаевые"}</th><th>{"Чаевые %"}</th><th>{"Заказы"}</th></tr></thead><tbody>{r.employeeStats.map(s=><tr key={s.employee}><td>{s.employee}</td><td className="text-center">{money(s.revenue)}</td><td className="text-center">{money(s.tips)}</td><td className="text-center">{percent(s.tipRate)}</td><td className="text-center">{number(s.orders)}</td></tr>)}</tbody></table></div>}</Card></div>
    <div className="report-grid"><Card available={hasBasket} title="🛒 Анализ корзины">{[["Добавление напитка / закуски",percent(r.basketStats.attachmentRate)],["Клиенты с одной позицией",percent(r.basketStats.soloPercentage)],["Заказы с минимум 3 единицами",percent(r.basketStats.groupPercentage)],["Среднее число позиций",number(r.basketStats.avgItemsPerReceipt)],["Суши + алкоголь",percent(r.basketStats.sushiAlcoholRate)]].map(([title,value])=><div key={title} className="rounded-xl bg-[#faf7f3] border border-[#5a4335]/10 border-l-4 border-l-[#b87333] p-4 mb-3"><h3 className="text-sm font-semibold">{title}: {value}</h3></div>)}</Card><Card available={r.paymentStats.length>0} title="💳 Способы оплаты"><PieData data={r.paymentStats.map(s=>({name:s.payment,value:s.revenue}))}/></Card></div>
    <div className="report-grid"><Card available={r.posData.length>0} title="🗂️ Полные данные POS">{!r.posData.length&&<Empty/>}<div className="overflow-x-auto rounded-xl border border-[#5a4335]/10"><table className="w-full text-sm"><thead className="bg-[#3e2f29] text-[#e8d5c4]"><tr>{["Категория","Товар","Количество","Без налога","НДС","С налогом"].map(h=><th key={h} className="px-3 py-3 text-left text-[11px] uppercase">{h}</th>)}</tr></thead><tbody>{r.posData.slice(page*50,page*50+50).map(p=><tr key={p.id} className="border-t border-[#5a4335]/10 hover:bg-[#efe8df]"><td className="px-3 py-2.5">{p.kategoria}</td><td className="px-3 py-2.5">{p.nazwa}</td><td>{number(p.iloscSprzedana)}</td><td>{money(p.wartoscNetto)}</td><td>{money(p.kwotaVAT)}</td><td className="font-bold">{money(p.wartoscBrutto)}</td></tr>)}</tbody></table></div>{r.posData.length>50&&<div className="demo-actions"><button className="demo-button demo-button-secondary" disabled={!page} onClick={()=>setPage(p=>p-1)}>{"Предыдущая"}</button><span>{"Страница "}{page+1} / {Math.ceil(r.posData.length/50)}</span><button className="demo-button demo-button-secondary" disabled={(page+1)*50>=r.posData.length} onClick={()=>setPage(p=>p+1)}>{"Следующая"}</button></div>}</Card></div>
    {unavailable.length>0&&<details className="report-availability"><summary>{"Анализ ожидает данных · "}{unavailable.length}</summary><p className="demo-muted mt-2">{"Дополнительные столбцы POS откроют эти виды анализа."}</p><ul>{unavailable.map(title=><li key={title}>{title}</li>)}</ul></details>}
  </div>;
}
