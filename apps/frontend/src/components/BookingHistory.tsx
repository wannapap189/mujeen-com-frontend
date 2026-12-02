"use client";
import {useEffect,useState} from 'react';
import type {Booking,Service,Locale,Look} from '@mujeen/content/types';
import {localizedPath} from '@mujeen/content/types';
import {journeyText} from '@mujeen/content/journeys';
import {api} from '@/lib/api';
import {formError} from '@/lib/form-errors';
export function BookingHistory({locale,look}:{locale:Locale;look:Look}){
 const L=(s:string[])=>journeyText(locale,s),[items,setItems]=useState<Booking[]>([]),[services,setServices]=useState<Service[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[confirm,setConfirm]=useState<string|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 async function load(){setLoading(true);setError('');try{const [b,s]=await Promise.all([api<{items:Booking[]}>('bookings'),api<{items:Service[]}>('services?locale='+locale)]);setItems(b.items);setServices(s.items);}catch(e){setError(formError(e,locale));}finally{setLoading(false);}}
 useEffect(()=>{void load()},[locale]);
 async function cancel(id:string){setBusy(true);setError('');try{const r=await api<{items:Booking[]}>('bookings/'+encodeURIComponent(id),{method:'DELETE'});setItems(r.items);setConfirm(null);setNotice(L(['ยกเลิกคำขอแล้ว','Request cancelled.','請求已取消。']));}catch(e){setError(formError(e,locale));}finally{setBusy(false);}}
 return <section className="surface" id="bookings"><h2>{L(['คำขอจองของฉัน','My booking requests','我的預約請求'])}</h2>
 {loading?<p role="status">{L(['กำลังโหลดคำขอ…','Loading requests…','正在載入請求…'])}</p>:!items.length&&!error?<p>{L(['ยังไม่มีคำขอจอง','No booking requests yet.','尚未有預約請求。'])} <a href={localizedPath(locale,'services',look)}>{L(['ดูบริการ','Explore services','瀏覽服務'])}</a></p>:<ul className="booking-list">{items.map(b=><li key={b.id}><div><a href={localizedPath(locale,'services/'+b.serviceId,look)}>{services.find(s=>s.id===b.serviceId)?.title||L(['บริการที่ขอจอง','Requested service','預約服務'])}</a><p>{L(['วันที่สะดวก','Preferred date','希望日期'])}: {b.preferredDate?new Intl.DateTimeFormat(locale==='th'?'th-TH':locale==='zh'?'zh-TW':'en-GB',{dateStyle:'long',timeZone:'Asia/Bangkok'}).format(new Date(b.preferredDate+'T12:00:00+07:00')):L(['ให้ทีมช่วยนัดหมาย','Arrange with the team','由團隊協助安排'])}</p><p>{L(['เลขคำขอ','Reference','編號'])}: <code>{b.id}</code></p><strong>{L(b.status==='cancelled'?['ยกเลิกแล้ว','Cancelled','已取消']:['รับคำขอแล้ว รอการติดต่อยืนยัน','Received; awaiting confirmation','已收到，等待確認'])}</strong></div>
 {b.status!=='cancelled'&&<div className="booking-actions"><a className="text-link" href={'https://line.me/R/oaMessage/%40mujeen/?'+encodeURIComponent(L(['ขอติดตามหรือแก้ไขคำขอจอง เลขที่ ','Please follow up or amend request ','請跟進或修改請求，編號 '])+b.id)} target="_blank" rel="noopener noreferrer">{L(['ติดตาม / ขอแก้ไขผ่าน LINE','Follow up / amend via LINE','透過 LINE 跟進或修改'])}</a>{confirm===b.id?<div><p>{L(['ต้องการยกเลิกคำขอนี้ใช่ไหม?','Cancel this request?','確定取消此請求？'])}</p><div className="button-row"><button className="button" disabled={busy} onClick={()=>cancel(b.id)}>{L(['ยืนยันยกเลิก','Confirm cancellation','確認取消'])}</button><button className="chip" disabled={busy} onClick={()=>setConfirm(null)}>{L(['เก็บคำขอไว้','Keep request','保留請求'])}</button></div></div>:<button className="text-link" onClick={()=>setConfirm(b.id)}>{L(['ยกเลิกคำขอ','Cancel request','取消請求'])}</button>}</div>}
 </li>)}</ul>}
 {error&&<div role="alert" className="form-error"><p>{error}</p><button type="button" className="text-link" disabled={busy||loading} onClick={load}>{L(['ลองโหลดใหม่','Try loading again','重新載入'])}</button></div>}{notice&&<p role="status">{notice}</p>}
 </section>;
}
