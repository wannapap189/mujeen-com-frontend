"use client";
import {useEffect,useState} from 'react';
import type {Locale} from '@mujeen/content/types';
import {api} from '@/lib/api';
import {useSession} from './SessionProvider';
import {taskReturnTo} from '@mujeen/content/journeys';
export function LineAccount({locale}:{locale:Locale}){
 const {user}=useSession(),[provider,setProvider]=useState<{line:boolean;lineLinked:boolean}|null>(null),[next,setNext]=useState(''),[failed,setFailed]=useState(false);
 const i=locale==='en'?1:locale==='zh'?2:0,L=(a:string[])=>a[i],base=(locale==='th'?'':'/'+locale);
 useEffect(()=>{let active=true;api<{line:boolean;lineLinked:boolean}>('auth/providers').then(p=>{if(active)setProvider(p)}).catch(()=>{});const query=new URLSearchParams(location.search);setNext(taskReturnTo(query.get('returnTo'))||'');setFailed(query.has('line'));return()=>{active=false}},[user?.id]);
 const href='/api/v1/auth/line/start?locale='+locale+'&returnTo='+encodeURIComponent(next||base+'/my-mujeen/');
 return <section className="line-account surface"><h2>{L(['อยู่ใกล้มูจีน ในแบบของคุณ','Stay connected in your own way','用你的方式，與 MUJEEN 保持聯繫'])}</h2>
 {failed&&<p role="status">{L(['การเข้าสู่ระบบ LINE ยังไม่สำเร็จ ลองอีกครั้งหรือใช้อีเมลด้านล่าง','LINE sign-in did not finish. Try again or use email below.','LINE 登入未完成，可重試或使用下方的電郵登入。'])}</p>}
 {provider?.line&&(provider.lineLinked?<p>{L(['บัญชีนี้เชื่อมกับ LINE แล้ว','Your account is linked to LINE.','此帳戶已連結 LINE。'])}</p>:<a className="button line-login" href={href}>{user?L(['เชื่อมบัญชี LINE','Link your LINE account','連結 LINE 帳戶']):L(['เข้าสู่ระบบด้วย LINE','Log in with LINE','使用 LINE 登入'])}</a>)}
 <a className="text-link" href="https://line.me/R/ti/p/%40mujeen" target="_blank" rel="noopener noreferrer">LINE @mujeen ↗</a>
 <p className="muted">{L(['ติดตามเรื่องใหม่และพูดคุยกับทีมผ่าน LINE @mujeen การเพิ่มเพื่อนเป็นทางเลือกแยกจากการสมัครสมาชิก','Follow new stories and contact the team through LINE @mujeen. Adding the Official Account is separate from creating a membership.','透過 LINE @mujeen 追蹤新故事及聯絡團隊；加入官方帳號好友與註冊會員是兩項獨立選擇。'])}</p>
 {user&&next&&<a className="button" href={next}>{L(['กลับไปทำรายการต่อ','Continue your previous task','繼續先前的操作'])} →</a>}
 </section>;
}
