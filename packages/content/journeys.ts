import type {Locale} from './types.ts';
/** Only resume known local tasks, never arbitrary redirect destinations. */
export function taskReturnTo(input: string | null): string | null {
 if (!input || !/^\/(?:en\/|zh\/)?(?:tarot|services\/(?:consultation|temple-visit|workshop))\/(?:\?look=(?:paper|classic|jade))?(?:#request)?$/.test(input)) return null;
 return input;
}
export function bangkokToday() {
 const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Bangkok', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
 return ['year','month','day'].map(type=>parts.find(p=>p.type===type)!.value).join('-');
}
export function journeyText(locale:Locale, values: readonly string[]) { return values[locale==='en'?1:locale==='zh'?2:0]; }
