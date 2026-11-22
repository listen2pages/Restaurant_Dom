import { languageAlternates } from '@/i18n/routing';
import KitchenClient from './KitchenClient';
export const metadata={
 alternates: { canonical: "/pl/home/kitchen", languages: languageAlternates("/home/kitchen") },title:'Kuchnia — menu i receptury',robots:{index:false,follow:false}};
export default function KitchenPage(){return <KitchenClient/>;}
