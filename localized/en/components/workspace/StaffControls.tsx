'use client';
import {useRef,type KeyboardEvent} from 'react';
import {Users,CalendarDays,Search,SlidersHorizontal,ChevronLeft,ChevronRight,Calculator,Info,X,KeyRound} from 'lucide-react';
import {validPeriod} from "@/localized/en/utils/panel/types";
import {monthEnd,validDate} from '@/utils/workspace/dates';

type Props={tab:string;onTab:(tab:string)=>void;count:number;activeClockCount?:number;query:string;onQuery:(query:string)=>void;start:string;end:string;onRange:(start:string,end:string)=>void;onMonth:(period:string)=>void};
function closeOnEscape(event:KeyboardEvent<HTMLDetailsElement>){if(event.key==='Escape'){event.preventDefault();event.currentTarget.open=false;event.currentTarget.querySelector('summary')?.focus();}}
const tabs=['team','schedule','pay','hours'] as const;
export default function StaffControls({tab,onTab,count,activeClockCount=0,query,onQuery,start,end,onRange,onMonth}:Props){
 const range=useRef<HTMLDetailsElement>(null),period=start.slice(0,7);
 const fullMonth=validPeriod(period)&&start===period+'-01'&&end===monthEnd(period);
 const items:[typeof tabs[number],string,string][]=[
  ['team',"Team","Profiles & rates"],
  ['schedule',"Schedule","Shifts & calendar"],
  ['pay',"Pay","Payroll summary"],
  ['hours',"Hours Calculator","4-digit PIN & kiosk"],
 ];
 return <div className="staff-controls">
  <div className="staff-view-cards" role="tablist" aria-label="Staff view">{items.map(([key,label,subtitle],index)=><button key={key} id={key+'-tab'} type="button" role="tab" className="staff-view-card" aria-selected={tab===key} aria-controls={key+'-panel'} tabIndex={tab===key?0:-1} onClick={()=>onTab(key)} onKeyDown={event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?tabs[0]:event.key==='End'?tabs[tabs.length-1]:tabs[(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];onTab(next);document.getElementById(next+'-tab')?.focus();}}}>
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
    <details ref={range} className="staff-range-menu" onKeyDown={closeOnEscape}><summary title="Change date range"><SlidersHorizontal size={15}/><span>{fullMonth?"Dates":"Custom dates"}</span></summary><div className="staff-range-popover"><div className="staff-popover-head"><strong>{"Date range"}</strong><button type="button" className="demo-icon-button" aria-label="Close" onClick={()=>{if(range.current)range.current.open=false;}}><X size={16}/></button></div><div className="staff-range-fields"><label>{"From"}<input className="demo-input" type="date" min="2025-01-01" max="2027-12-31" value={start} onChange={event=>onRange(event.target.value,end)}/></label><label>{"To (inclusive)"}<input className="demo-input" type="date" min={start} max="2027-12-31" value={end} onChange={event=>onRange(start,event.target.value)}/></label></div><p className="demo-muted">{"This range applies to cards, schedule and calculator."}</p><button type="button" className="demo-button demo-button-secondary" onClick={()=>{onMonth(validPeriod(period)?period:'2026-01');if(range.current)range.current.open=false;}}>{"Full month"}</button></div></details>
   </div>
   <label className="staff-search"><Search size={15}/><span className="sr-only">{"Search employee"}</span><input type="search" placeholder="Person or department…" value={query} onChange={event=>onQuery(event.target.value)}/></label>
  </div>
 </div>;
}

export function ScheduleNavigator({start,end,page,totalDays,onPage,onPay}:{start:string;end:string;page:number;totalDays:number;onPage:(page:number)=>void;onPay?:()=>void}){
 const label=validDate(start)&&validDate(end)?new Intl.DateTimeFormat("en-GB",{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).formatRange(new Date(start+'T12:00:00Z'),new Date(end+'T12:00:00Z')).replace(/[\u00a0\u202f]/g,' ').replace(/\s*[–−]\s*/g,'–'):'—';
 return <div className="staff-schedule-toolbar"><h2 className="sr-only">{"Work schedule"}</h2><div className="staff-week-nav" aria-label="Schedule week"><button type="button" className="demo-icon-button" aria-label="Previous 7 days" title="Previous 7 days" disabled={!page} onClick={()=>onPage(page-1)}><ChevronLeft size={18}/></button><span aria-live="polite">{label}</span><button type="button" className="demo-icon-button" aria-label="Next 7 days" title="Next 7 days" disabled={(page+1)*7>=totalDays} onClick={()=>onPage(page+1)}><ChevronRight size={18}/></button></div><div className="staff-schedule-tools">{onPay&&<button type="button" className="staff-payroll-link" onClick={onPay}><Calculator size={15}/><span>{"Payroll calculator"}</span></button>}<details className="staff-schedule-help" onKeyDown={closeOnEscape}><summary aria-label="Schedule details" title="Schedule details"><Info size={17}/></summary><div className="staff-help-popover"><strong>{"Schedule details"}</strong><p>{"Overnight shifts belong to their starting day."}</p><p>{"This range applies to cards, schedule and calculator."}</p></div></details></div></div>;
}
