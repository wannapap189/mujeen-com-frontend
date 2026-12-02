"use client";
import {useRef,useState,type FormEvent} from 'react';
import type {Booking,Locale,Look} from '@mujeen/content/types';
import {localizedPath} from '@mujeen/content/types';
import {bangkokToday,journeyText} from '@mujeen/content/journeys';
import {t} from '@mujeen/content/i18n';
import {api} from '@/lib/api';
import {formError} from '@/lib/form-errors';
import {useSession} from './SessionProvider';
export function BookingRequest({serviceId,locale,look}:{serviceId:string;locale:Locale;look:Look}){
 const {user,loading}=useSession(),[busy,setBusy]=useState(false),[done,setDone]=useState<Booking|null>(null),[error,setError]=useState(''),key=useRef<string|null>(null);
 const L=(s:string[])=>journeyText(locale,s),returnTo=localizedPath(locale,'services/'+serviceId,look)+'#request';
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const fields=new FormData(event.currentTarget);setBusy(true);setError('');
  try{key.current??=crypto.randomUUID();const result=await api<{items:Booking[];bookingId:string}>('bookings?locale='+locale,{method:'POST',headers:{'Idempotency-Key':key.current},body:JSON.stringify({serviceId,preferredDate:fields.get('date'),notes:fields.get('notes')})});setDone(result.items.find(b=>b.id===result.bookingId)||null);}
  catch(e){setError(formError(e,locale));}finally{setBusy(false);}
 }
 return <section className="booking-form" id="request"><h2>{t(locale,'bookingTitle')}</h2><p>{t(locale,'bookingNote')}</p>
 <p>{L(['วันและเวลาจะยืนยันหลังทีมตรวจสอบคำขอ หากต้องการติดตาม กรุณาติดต่อ LINE @mujeen พร้อมเลขคำขอ','The team will confirm availability after reviewing your request. Contact LINE @mujeen with your reference to follow up.','團隊審閱請求後才會確認日期及時間。如需跟進，請附上編號透過 LINE @mujeen 聯絡。'])}</p>
 {loading?<p role="status">{t(locale,'loading')}</p>:done?<div role="status"><h3>{t(locale,'requested')}</h3><p>{L(['เลขคำขอ','Request reference','請求編號'])}: <code>{done.id}</code></p><a className="button" href={localizedPath(locale,'my-mujeen',look)+'#bookings'}>{t(locale,'requests')}</a></div>:!user?<a className="button" href={localizedPath(locale,'my-mujeen',look)+'&returnTo='+encodeURIComponent(returnTo)}>{t(locale,'loginBooking')}</a>:<form onSubmit={submit} onChange={()=>{key.current=null;setError('')}} aria-busy={busy}>
 <label className="field"><span>{t(locale,'date')}</span><input name="date" type="date" min={bangkokToday()} aria-describedby="booking-date-help"/></label><p id="booking-date-help" className="field-help">{L(['เลือกวันนี้หรือวันถัดไปตามเวลาประเทศไทย หรือเว้นไว้ให้ทีมช่วยนัดหมาย','Choose today or later in Thailand, or leave blank for help arranging a date.','可選泰國時間今天或以後的日期，也可留空由團隊協助安排。'])}</p>
 <label className="field"><span>{t(locale,'notes')}</span><textarea name="notes" rows={4} maxLength={1200}/></label>
 {error&&<p role="alert" className="form-error">{error}</p>}<button className="button" disabled={busy}>{t(locale,busy?'loading':'sendRequest')}</button></form>}
 </section>;
}
