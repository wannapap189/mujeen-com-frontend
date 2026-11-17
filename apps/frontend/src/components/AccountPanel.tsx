"use client";
import {useEffect,useState,type FormEvent} from "react";
import type {Booking,Locale,Look,User} from "@mujeen/content/types";
import {interests,localizedPath} from "@mujeen/content/types";
import {t} from "@mujeen/content/i18n";
import {api} from "@/lib/api";
import {useSession} from "./SessionProvider";
import {LineAccount} from './LineAccount';
import {MemberKeepsakes} from './MemberKeepsakes';
export function AccountPanel({locale,look}:{locale:Locale;look:Look}){
 const {user,loading,refresh,report,notify,updateUser,saved}=useSession();
 const [mode,setMode]=useState<"login"|"register">("login"),[busy,setBusy]=useState(false),[selected,setSelected]=useState<string[]>([]),[points,setPoints]=useState(0),[bookings,setBookings]=useState<Booking[]>([]);
 useEffect(()=>{if(new URLSearchParams(location.search).get('mode')==='register')setMode('register');},[]);
 useEffect(()=>{if(!user||loading)return;const next=new URLSearchParams(location.search).get('returnTo')||'';if(/^\/(?:en\/|zh\/)?tarot\/$/.test(next))location.replace(next);},[user,loading]);
 useEffect(()=>{setSelected(user?.interests||[]);if(!user){setBookings([]);setPoints(0);return;}Promise.all([api<{points:number}>("points"),api<{items:Booking[]}>("bookings")]).then(([p,b])=>{setPoints(p.points);setBookings(b.items);}).catch(report);},[user,report]);
 async function authenticate(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=new FormData(event.currentTarget);setBusy(true);
  try{await api("auth/"+mode+"?locale="+locale,{method:"POST",body:JSON.stringify({email:form.get("email"),password:form.get("password"),name:form.get("name")})});await refresh();}catch(e){report(e);}finally{setBusy(false);}
 }
 return <section className="wrap section account-panel"><span className="eyebrow">YOUR MUJEEN</span><h1>{t(locale,"account")}</h1><p>{t(locale,"accountDeck")}</p><LineAccount locale={locale}/>{loading?<p>{t(locale,"loading")}</p>:!user?<div className="account-grid"><div className="surface"><div className="chips"><button className={"chip"+(mode==="login"?" active":"")} onClick={()=>setMode("login")}>{t(locale,"signin")}</button><button className={"chip"+(mode==="register"?" active":"")} onClick={()=>setMode("register")}>{t(locale,"signup")}</button></div><form onSubmit={authenticate}>
 {mode==="register"&&<label className="field"><span>{t(locale,"name")}</span><input name="name" autoComplete="nickname" required maxLength={80}/></label>}
 <label className="field"><span>{t(locale,"email")}</span><input name="email" type="email" autoComplete="username" required maxLength={254}/></label><label className="field"><span>{t(locale,"password")}</span><input name="password" type="password" autoComplete={mode==="register"?"new-password":"current-password"} required minLength={12} maxLength={128}/></label><button className="button" disabled={busy}>{busy?t(locale,"loading"):t(locale,mode==="register"?"signup":"signin")}</button></form></div>
 <aside className="surface account-aside"><h2>ONE MUJEEN.</h2><p>{t(locale,"separateAccount")}</p><a className="text-link" href="https://www.mujeen.com/login">{t(locale,"existing")} ↗</a></aside></div>:<>
 <div className="account-welcome"><h2>{user.name}</h2><button className="chip" disabled={busy} onClick={async()=>{setBusy(true);try{await api("auth/logout",{method:"POST"});await refresh();}catch(e){report(e);}finally{setBusy(false);}}}>{t(locale,"signout")}</button></div>
 <div className="account-grid"><section className="surface"><span className="eyebrow">{t(locale,"points")}</span><p className="points-total">{points}</p><p>{t(locale,"pointsNote")}</p><a className="button" href={localizedPath(locale,"rewards",look)+"#play"}>{t(locale,"gameTitle")}</a></section><section className="surface"><h2>{t(locale,"savedTitle")}</h2><p className="points-total">{saved.length}</p><a className="text-link" href={localizedPath(locale,"saved",look)}>{t(locale,"savedTitle")} ↗</a></section></div>
 <section className="surface"><h2>{t(locale,"interests")}</h2><div className="chips">{interests.map(id=><label key={id} className={"chip"+(selected.includes(id)?" active":"")}><input type="checkbox" checked={selected.includes(id)} onChange={()=>setSelected(selected.includes(id)?selected.filter(x=>x!==id):[...selected,id])}/>{t(locale,id)}</label>)}</div><button className="button" disabled={busy} onClick={async()=>{setBusy(true);try{const result=await api<{user:User}>("profile",{method:"PATCH",body:JSON.stringify({interests:selected})});updateUser(result.user);notify(t(locale,"profileSaved"));}catch(e){report(e);}finally{setBusy(false);}}}>{t(locale,"saveProfile")}</button></section>
 <MemberKeepsakes locale={locale}/><section className="surface"><h2>{t(locale,"requests")}</h2>{!bookings.length?<p>{t(locale,"noBookings")}</p>:<ul className="booking-list">{bookings.map(b=><li key={b.id}><a href={localizedPath(locale,"services/"+b.serviceId,look)}>{b.serviceId}</a><span>{b.preferredDate||"—"}</span><span>{t(locale,"requested")}</span></li>)}</ul>}</section></>}</section>;
}
