'use client';
import {useRef,type KeyboardEvent} from 'react';
import {Users,CalendarDays,Search,SlidersHorizontal,ChevronLeft,ChevronRight,Calculator,Info,X,KeyRound} from 'lucide-react';
import {validPeriod} from "@/localized/pl/utils/panel/types";
import {monthEnd,validDate} from '@/utils/workspace/dates';

type Props={tab:string;onTab:(tab:string)=>void;count:number;activeClockCount?:number;query:string;onQuery:(query:string)=>void;start:string;end:string;onRange:(start:string,end:string)=>void;onMonth:(period:string)=>void};
function closeOnEscape(event:KeyboardEvent<HTMLDetailsElement>){if(event.key==='Escape'){event.preventDefault();event.currentTarget.open=false;event.currentTarget.querySelector('summary')?.focus();}}
const tabs=['team','schedule','pay','hours'] as const;
export default function StaffControls({tab,onTab,count,activeClockCount=0,query,onQuery,start,end,onRange,onMonth}:Props){
 const range=useRef<HTMLDetailsElement>(null),period=start.slice(0,7);
 const fullMonth=validPeriod(period)&&start===period+'-01'&&end===monthEnd(period);
 const items:[typeof tabs[number],string,string][]=[
  ['team','Zespół','Profile i stawki'],
  ['schedule','Grafik','Zmiany i kalendarz'],
  ['pay','Płace','Podsumowanie płac'],
  ['hours','Kalkulator godzin','Kod PIN i kiosk'],
 ];
 return <div className="staff-controls">
  <div className="staff-view-cards" role="tablist" aria-label="Widok personelu">{items.map(([key,label,subtitle],index)=><button key={key} id={key+'-tab'} type="button" role="tab" className="staff-view-card" aria-selected={tab===key} aria-controls={key+'-panel'} tabIndex={tab===key?0:-1} onClick={()=>onTab(key)} onKeyDown={event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?tabs[0]:event.key==='End'?tabs[tabs.length-1]:tabs[(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];onTab(next);document.getElementById(next+'-tab')?.focus();}}}>
   <span className="staff-view-card-icon" aria-hidden="true">{key==='team'?<Users size={18}/>:key==='schedule'?<CalendarDays size={18}/>:key==='pay'?<Calculator size={18}/>:<KeyRound size={18}/>}</span>
   <span className="staff-view-card-body">
    <span className="staff-view-card-head">
     <strong>{label}</strong>
     {key==='team'&&<small className="staff-view-card-badge">{count}</small>}
     {key==='hours'&&(activeClockCount>0?<small className="staff-view-card-badge is-live"><span className="staff-live-mini-dot"/>{activeClockCount}</small>:<small className="staff-view-card-badge">PIN</small>)}
    </span>
    <span className="staff-view-card-sub">{subtitle}</span>
   </span>
  </button>)}</div>
  <div className="staff-controls-tools">
   <div className="staff-period-controls">
    <details ref={range} className="staff-range-menu" onKeyDown={closeOnEscape}><summary title="Zmień zakres dat"><SlidersHorizontal size={15}/><span>{fullMonth?'Daty':'Własne daty'}</span></summary><div className="staff-range-popover"><div className="staff-popover-head"><strong>{"Zakres dat"}</strong><button type="button" className="demo-icon-button" aria-label="Zamknij" onClick={()=>{if(range.current)range.current.open=false;}}><X size={16}/></button></div><div className="staff-range-fields"><label>{"Od"}<input className="demo-input" type="date" min="2025-01-01" max="2027-12-31" value={start} onChange={event=>onRange(event.target.value,end)}/></label><label>{"Do (włącznie)"}<input className="demo-input" type="date" min={start} max="2027-12-31" value={end} onChange={event=>onRange(start,event.target.value)}/></label></div><p className="demo-muted">{"Ten zakres obowiązuje w kartach, grafiku i kalkulatorze."}</p><button type="button" className="demo-button demo-button-secondary" onClick={()=>{onMonth(validPeriod(period)?period:'2026-01');if(range.current)range.current.open=false;}}>{"Pełny miesiąc"}</button></div></details>
   </div>
   <label className="staff-search"><Search size={15}/><span className="sr-only">{"Szukaj pracownika"}</span><input type="search" placeholder="Osoba lub dział…" value={query} onChange={event=>onQuery(event.target.value)}/></label>
  </div>
 </div>;
}

export function ScheduleNavigator({start,end,page,totalDays,onPage,onPay}:{start:string;end:string;page:number;totalDays:number;onPage:(page:number)=>void;onPay?:()=>void}){
 const label=validDate(start)&&validDate(end)?new Intl.DateTimeFormat('pl-PL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).formatRange(new Date(start+'T12:00:00Z'),new Date(end+'T12:00:00Z')).replace(/[\u00a0\u202f]/g,' ').replace(/\s*[–−]\s*/g,'–'):'—';
 return <div className="staff-schedule-toolbar"><h2 className="sr-only">{"Grafik pracy"}</h2><div className="staff-week-nav" aria-label="Tydzień grafiku"><button type="button" className="demo-icon-button" aria-label="Poprzednie 7 dni" title="Poprzednie 7 dni" disabled={!page} onClick={()=>onPage(page-1)}><ChevronLeft size={18}/></button><span aria-live="polite">{label}</span><button type="button" className="demo-icon-button" aria-label="Następne 7 dni" title="Następne 7 dni" disabled={(page+1)*7>=totalDays} onClick={()=>onPage(page+1)}><ChevronRight size={18}/></button></div><div className="staff-schedule-tools">{onPay&&<button type="button" className="staff-payroll-link" onClick={onPay}><Calculator size={15}/><span>{"Kalkulator płac"}</span></button>}<details className="staff-schedule-help" onKeyDown={closeOnEscape}><summary aria-label="Informacje o grafiku" title="Informacje o grafiku"><Info size={17}/></summary><div className="staff-help-popover"><strong>{"Informacje o grafiku"}</strong><p>{"Zmiany nocne według dnia rozpoczęcia."}</p><p>{"Ten zakres obowiązuje w kartach, grafiku i kalkulatorze."}</p></div></details></div></div>;
}
