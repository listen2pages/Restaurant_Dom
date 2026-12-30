'use client';
import {createContext,useCallback,useContext,useEffect,useSyncExternalStore,type ReactNode} from 'react';
import {usePathname,useRouter,useSearchParams} from 'next/navigation';
import {getSettings} from '@/utils/global-settings';
import {validWorkspaceMonth} from '@/utils/workspace/period';
type PeriodState={period:string;setPeriod:(period:string)=>void;ready:boolean};
export const WorkspacePeriodContext=createContext<PeriodState|null>(null);
export function useWorkspacePeriod(){const value=useContext(WorkspacePeriodContext);if(!value)throw new Error('Workspace month provider is missing.');return value;}
const defaultKey='restaurantdom-workspace-month';
const subscribe=(listener:()=>void)=>{window.addEventListener('storage',listener);return()=>window.removeEventListener('storage',listener);};
function readRememberedMonth(storageKey:string,fallbackMonth?:string){
 let saved:string|null=null;
 try{saved=localStorage.getItem(storageKey);}catch{/* Storage may be disabled. */}
 if(validWorkspaceMonth(saved))return saved;
 if(validWorkspaceMonth(fallbackMonth))return fallbackMonth;
 const current=new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',timeZone:getSettings().timeZone}).format(new Date());
 return validWorkspaceMonth(current)?current:'2026-01';
}
export function WorkspacePeriodProvider({children,defaultMonth,storageKey=defaultKey}:{children:ReactNode;defaultMonth?:string;storageKey?:string}){
 const search=useSearchParams(),pathname=usePathname(),router=useRouter();
 const getSnapshot=useCallback(()=>readRememberedMonth(storageKey,defaultMonth),[storageKey,defaultMonth]);
 const getServerSnapshot=useCallback(()=>(validWorkspaceMonth(defaultMonth)?defaultMonth:null),[defaultMonth]);
 const remembered=useSyncExternalStore(subscribe,getSnapshot,getServerSnapshot);
 const requested=search.get('month'),selected=validWorkspaceMonth(requested)?requested:remembered;
 useEffect(()=>{if(!selected)return;try{localStorage.setItem(storageKey,selected);}catch{/* URL remains the source of truth. */}if(!requested&&validWorkspaceMonth(defaultMonth)&&selected===defaultMonth)return;if(requested!==selected){const params=new URLSearchParams(search.toString());params.set('month',selected);router.replace(pathname+'?'+params.toString()+window.location.hash,{scroll:false});}},[selected,requested,defaultMonth,pathname,search,router,storageKey]);
 function setPeriod(next:string){if(!validWorkspaceMonth(next))return;const params=new URLSearchParams(search.toString());params.set('month',next);router.replace(pathname+'?'+params.toString()+window.location.hash,{scroll:false});}
 return <WorkspacePeriodContext.Provider value={{period:selected||defaultMonth||'2026-01',ready:!!selected,setPeriod}}>{children}</WorkspacePeriodContext.Provider>;
}
