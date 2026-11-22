import { languageAlternates } from '@/i18n/routing';
import StaffClient from './StaffClient';
export const metadata={
 alternates: { canonical: "/home/staff", languages: languageAlternates("/home/staff") },title:"Staff — team, schedule and pay",robots:{index:false,follow:false}};
export default function Page(){return <StaffClient/>;}
