export type Locale = "th" | "en" | "zh";
export type Look = "classic" | "paper" | "jade";
export interface Article { id:string; title:string; category:string; image:string; tags:string[]; desc:string; imageAlt:string; caption:string; answer:string; checks:string[]; sources:string[][]; }
export interface Book { id:string; title:string; description:string; image:string|null; price:number; currency:string; access:string; downloadAvailable:boolean; }
export interface Service { id:string; title:string; status:string; price:number|null; currency:string; }
export interface Catalog { articles:Article[]; books:Book[]; services:Service[]; }
export interface PageContent {title:string;description:string;imagePath:string;body:string;scripts:string[];quest:boolean;}
export interface User {id:string;name:string;email:string;locale:Locale;interests:string[];}
export interface QuizQuestion {id:string;image:string;paperImage?:string;alt:string;topic:string;question:string;choices:string[];url:string;}
export interface QuizAnswer {questionId:string;choice:number;correctIndex:number;correct:boolean;awarded:number;explanation:string;}
export interface QuizState {questions:QuizQuestion[];answers:QuizAnswer[];points:number;dailyIds:string[];day:string;maxPoints:number;}
export interface Booking {id:string;serviceId:string;preferredDate:string|null;notes:string;status:string;createdAt:string;}
export const locales:Locale[]=["th","en","zh"];
export const interests=["health","finance","career","love"] as const;
export function localeOf(value:unknown):Locale{return value==="en"||value==="zh"?value:"th";}
export function lookOf(_value:unknown):Look{return "paper";}
export function localizedPath(locale:Locale,route:string,look:Look){const pathname=route.split("/").filter(Boolean).join("/");return (locale==="th"?"":"/"+locale)+"/"+pathname+(pathname?"/":"")+"?look="+look;}
