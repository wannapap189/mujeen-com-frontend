"use client";
import {useEffect,useState} from 'react';
import type {Locale} from '@mujeen/content/types';
import {api} from '@/lib/api';
import {useSession} from './SessionProvider';
type Reading={id:string;ids:number[];at:string;topic:string;deckVersion:string};
type Preferences={consents:Record<string,boolean>;policyVersion:string};
const choices=[
 ['editorial_updates',['เรื่องคัดสรรและความรู้ใหม่','New stories and discoveries','精選故事與新知']],
 ['events_updates',['กิจกรรมและการเยี่ยมวิหาร','Activities and temple visits','活動與仙殿參訪']],
 ['collection_updates',['เรื่องราวเทวศิลป์และคอลเลกชัน','Artworks and collection stories','神祇藝術與系列故事']]
] as const;
export function MemberKeepsakes({locale}:{locale:Locale}){
 const {user,report,notify}=useSession(),i=locale==='th'?0:locale==='en'?1:2,L=(a:readonly string[])=>a[i],prefix=locale==='th'?'':'/'+locale;
 const [readings,setReadings]=useState<Reading[]>([]),[consents,setConsents]=useState<Record<string,boolean>>({}),[ready,setReady]=useState(false),[busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;setReady(false);setReadings([]);setConsents({});if(user)Promise.all([api<{items:Reading[]}>('tarot/history'),api<Preferences>('preferences')]).then(([history,prefs])=>{if(active){setReadings(history.items);setConsents(prefs.consents);setReady(true)}}).catch(e=>{if(active)report(e)});return()=>{active=false}},[user?.id,report]);
 if(!user)return null;
 return <>
  <section className="surface member-keepsakes"><span className="eyebrow">YOUR PERSONAL COLLECTION</span><h2>{L(['ไพ่ที่เก็บไว้ กลับมาอ่านได้อีก','Keep a reading. Return to it.','收藏一組牌，隨時再回味。'])}</h2><p>{L(['เก็บ 30 ชุดล่าสุดในบัญชีของคุณ เปิดดูข้ามอุปกรณ์ได้เมื่อเข้าสู่บัญชีเดียวกัน','Your latest 30 saved readings stay with your account, available on another device when you sign in.','帳戶保留最近 30 組已收藏牌卡，登入相同帳戶即可跨裝置查看。'])}</p>
   {!ready?<p>{L(['กำลังโหลดรายการของคุณ…','Loading your collection…','正在載入你的收藏…'])}</p>:!readings.length?<a className="button" href={prefix+'/tarot/'}>{L(['เลือกไพ่ชุดแรกของคุณ','Choose your first reading','選擇第一組牌'])} ↗</a>:<div className="member-readings">{readings.slice(0,6).map(reading=><a className="member-reading" key={reading.id} href={prefix+'/tarot/?deck=oracle52-v1&topic='+encodeURIComponent(reading.topic)+'&cards='+reading.ids.join(',')}><div>{reading.ids.map(id=><img key={id} src={'/assets/oracle52/front-'+String(id+1).padStart(2,'0')+'.webp'} width={108} height={162} alt={'MUJEEN Oracle 52 · '+String(id).padStart(2,'0')} loading="lazy"/>)}</div><time dateTime={reading.at}>{new Date(reading.at).toLocaleDateString(['th-TH','en-GB','zh-TW'][i])}</time><span>{L(['เปิดอ่านอีกครั้ง','Read again','再次閱讀'])} ↗</span></a>)}</div>}
   {readings.length>6&&<a className="text-link" href={prefix+'/tarot/#tarot-history'}>{L(['ดูไพ่ที่บันทึกทั้งหมด','View all saved readings','查看全部收藏牌卡'])} ↗</a>}
  </section>
  <section className="surface member-preferences"><h2>{L(['เลือกเรื่องที่อยากติดตาม','Choose what you follow','選擇想關注的內容'])}</h2><p>{L(['คุณเลือกได้ว่าจะอนุญาตให้ MUJEEN ส่งข่าวประเภทใด และกลับมาเปลี่ยนใจได้เสมอ','Choose the kinds of MUJEEN updates you consent to receive. You can change these choices at any time.','自行選擇同意接收的 MUJEEN 資訊類型，之後可隨時更改。'])}</p><div className="member-consents">{choices.map(([key,label])=><label key={key}><input type="checkbox" disabled={!ready||busy} checked={!!consents[key]} onChange={e=>setConsents({...consents,[key]:e.target.checked})}/><span>{L(label)}</span></label>)}</div>
   <p className="muted">{L(['การเพิ่มเพื่อน LINE และความยินยอมรับข่าวเป็นคนละรายการ การสมัครสมาชิกไม่ทำให้เลือกช่องเหล่านี้อัตโนมัติ','Adding LINE as a friend is separate from update consent. Creating an account does not select these options automatically.','加入 LINE 好友與資訊接收同意分開處理；註冊帳戶不會自動勾選以上選項。'])}</p>
   <button className="button outline" disabled={!ready||busy} onClick={async()=>{setBusy(true);try{const result=await api<Preferences>('preferences',{method:'PATCH',body:JSON.stringify({consents})});setConsents(result.consents);notify(L(['บันทึกตัวเลือกแล้ว','Preferences saved.','偏好已儲存。']))}catch(e){report(e)}finally{setBusy(false)}}}>{L(['บันทึกตัวเลือก','Save preferences','儲存偏好'])}</button>
  </section>
 </>;
}
