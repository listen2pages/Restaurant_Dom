import { languageAlternates } from '@/i18n/routing';
import InventoryClient from './InventoryClient';
import {today} from '@/utils/workspace/dates';
export const metadata={
 alternates: { canonical: "/pl/home/inventory", languages: languageAlternates("/home/inventory") },title:'Magazyn — produkty i historia zakupów',robots:{index:false,follow:false}};
export default function Page(){return <InventoryClient referenceDate={today()}/>;}
