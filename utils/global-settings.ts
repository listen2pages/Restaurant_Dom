export type RegionalSettings = { currency: string; country: string; timeZone: string; language: 'en'|'pl'|'ru' };
export const DEFAULT_DISPLAY_CURRENCY = 'USD';
export function validCurrency(value: unknown): value is string {
  return typeof value==='string' && /^[A-Z]{3}$/.test(value) && Intl.supportedValuesOf('currency').includes(value);
}
export function regionalSettings(input: Partial<RegionalSettings> = {}): RegionalSettings {
  let timeZone=input.timeZone||'UTC';
  try { new Intl.DateTimeFormat('en',{timeZone}); } catch { timeZone='UTC'; }
  return {currency:validCurrency(input.currency)?input.currency:'',country:typeof input.country==='string'&&/^[A-Z]{2}$/.test(input.country)?input.country:'',timeZone,language:['en','pl','ru'].includes(input.language||'')?input.language!:'en'};
}
export function getSettings(): RegionalSettings {
  if(typeof window==='undefined')return regionalSettings();
  try { return regionalSettings({timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,...JSON.parse(localStorage.getItem('restaurantdom-region')||'{}'),language:document.documentElement.lang}); } catch { return regionalSettings(); }
}
let displayCurrency = DEFAULT_DISPLAY_CURRENCY;
const listeners=new Set<()=>void>();
export function getCurrency(){return typeof window==='undefined'?DEFAULT_DISPLAY_CURRENCY:(displayCurrency||DEFAULT_DISPLAY_CURRENCY);}
export function currencySnapshot(){return displayCurrency||DEFAULT_DISPLAY_CURRENCY;}
export function subscribeCurrency(listener:()=>void){listeners.add(listener);return ()=>{listeners.delete(listener);};}
export function setDisplayCurrency(value:string){
  const next = validCurrency(value) ? value : DEFAULT_DISPLAY_CURRENCY;
  if(displayCurrency!==next){displayCurrency=next;listeners.forEach(listener=>listener());}
}
export function setPreferredCurrency(value:string){
  const next = validCurrency(value) ? value : DEFAULT_DISPLAY_CURRENCY;
  if(typeof window!=='undefined'){
    try {
      const current = getSettings();
      localStorage.setItem('restaurantdom-region', JSON.stringify(regionalSettings({...current, currency: next})));
    } catch { /* Keep in-memory display currency working when storage is unavailable. */ }
  }
  setDisplayCurrency(next);
}
export function requestSettings(request:{headers:{get:(name:string)=>string|null}}){
  try{return regionalSettings(JSON.parse(request.headers.get('x-restaurantdom-region')||'{}'));}catch{return regionalSettings();}
}
export function formatMoney(value:number,currency=getCurrency(),locale?:string){
  const language=locale||(typeof document==='undefined'?'en':document.documentElement.lang);
  return new Intl.NumberFormat(language,currency?{style:'currency',currency,currencyDisplay:'narrowSymbol'}:{maximumFractionDigits:3}).format(value);
}
export function minorUnits(currency?:string|null){return currency?10**(new Intl.NumberFormat('en',{style:'currency',currency}).resolvedOptions().maximumFractionDigits??2):100;}
