'use client';
import {useEffect,useSyncExternalStore} from 'react';
import {DEFAULT_DISPLAY_CURRENCY,getSettings,setDisplayCurrency,subscribeCurrency,currencySnapshot} from '@/utils/global-settings';
export function useRegionalSettings(){
  const currency=useSyncExternalStore(subscribeCurrency,currencySnapshot,()=>DEFAULT_DISPLAY_CURRENCY);
  useEffect(()=>{
    const sync=()=>setDisplayCurrency(getSettings().currency||DEFAULT_DISPLAY_CURRENCY);
    sync();
    window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[]);
  return currency;
}
