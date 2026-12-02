"use client";
import {useEffect,useState,type FormEvent} from "react";
import type {Locale,Look,User} from "@mujeen/content/types";
import {interests,localizedPath} from "@mujeen/content/types";
import {t} from "@mujeen/content/i18n";
import {api} from "@/lib/api";
import {useSession} from "./SessionProvider";
import {LineAccount} from './LineAccount';
import {MemberKeepsakes} from './MemberKeepsakes';
import {PasswordRecovery} from './PasswordRecovery';
import {BookingHistory} from './BookingHistory';
import {taskReturnTo,journeyText} from '@mujeen/content/journeys';
import {formError} from '@/lib/form-errors';
export function AccountPanel({locale,look}:{locale:Locale;look:Look}){
 const {user,loading,refresh,report,notify,updateUser,saved}=useSession();
 const [mode,setMode]=useState<"login"|"register">("login"),[busy,setBusy]=useState(false),[selected,setSelected]=useState<string[]>([]),[points,setPoints]=useState(0);
 const [recover,setRecover]=useState(false),[error,setError]=useState('');
 const L=(s:string[])=>journeyText(locale,s);
 useEffect(()=>{const mode=new URLSearchParams(location.search).get('mode');if(mode==='register')setMode('register');if(mode==='reset')setRecover(true);},[]);
 useEffect(()=>{if(!user||loading)return;const next=taskReturnTo(new URLSearchParams(location.search).get('returnTo'));if(next)location.replace(next);},[user,loading]);
 useEffect(()=>{setSelected(user?.interests||[]);if(!user){setPoints(0);return;}api<{points:number}>('points').then(p=>setPoints(p.points)).catch(report);},[user,report]);
 async function authenticate(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=new FormData(event.currentTarget);setBusy(true);setError('');
  try{await api("auth/"+mode+"?locale="+locale,{method:"POST",body:JSON.stringify({email:form.get("email"),password:form.get("password"),name:form.get("name")})});await refresh();}catch(e){setError(formError(e,locale));}finally{setBusy(false);}
 }
 if(recover)return <section className="wrap section account-panel"><h1>{t(locale,'account')}</h1><PasswordRecovery locale={locale} onBack={()=>{setRecover(false);setError('');history.replaceState(null,'',location.pathname);}}/></section>;
 return <section className="wrap section account-panel"><h1>{t(locale,"account")}</h1><p>{t(locale,"accountDeck")}</p><LineAccount locale={locale}/>{loading?<p>{t(locale,"loading")}</p>:!user?<div className="account-grid"><div className="surface"><div className="chips"><button className={"chip"+(mode==="login"?" active":"")} onClick={()=>{setMode("login");setError('')}}>{t(locale,"signin")}</button><button className={"chip"+(mode==="register"?" active":"")} onClick={()=>{setMode("register");setError('')}}>{t(locale,"signup")}</button></div>{error&&<p role="alert" className="form-error">{error}</p>}<form onSubmit={authenticate} onChange={()=>setError('')} aria-busy={busy}>
 {mode==="register"&&<label className="field"><span>{t(locale,"name")}</span><input name="name" autoComplete="nickname" required maxLength={80}/></label>}
 <label className="field"><span>{t(locale,"email")}</span><input name="email" type="email" autoComplete="username" required maxLength={254}/></label><label className="field"><span>{t(locale,"password")}</span><input name="password" type="password" autoComplete={mode==="register"?"new-password":"current-password"} required minLength={12} maxLength={128}/></label><button className="button" disabled={busy}>{busy?t(locale,"loading"):t(locale,mode==="register"?"signup":"signin")}</button></form></div>
 <aside className="surface account-aside"><h2>{L(['กลับมาอ่านต่อกับมูจีน','Continue with MUJEEN','繼續探索 MUJEEN'])}</h2><p>{t(locale,"separateAccount")}</p><button type="button" className="text-link" onClick={()=>setRecover(true)}>{L(['ลืมรหัสผ่าน','Forgot password?','忘記密碼？'])}</button><a className="text-link" href="https://www.mujeen.com/login">{t(locale,"existing")} ↗</a></aside></div>:<>
 <div className="account-welcome"><h2>{user.name}</h2><button className="chip" disabled={busy} onClick={async()=>{setBusy(true);try{await api("auth/logout",{method:"POST"});await refresh();}catch(e){report(e);}finally{setBusy(false);}}}>{t(locale,"signout")}</button></div>
 <div className="account-grid"><section className="surface"><span className="eyebrow">{t(locale,"points")}</span><p className="points-total">{points}</p><p>{t(locale,"pointsNote")}</p><a className="button" href={localizedPath(locale,"rewards",look)+"#play"}>{t(locale,"gameTitle")}</a></section><section className="surface"><h2>{t(locale,"savedTitle")}</h2><p className="points-total">{saved.length}</p><a className="text-link" href={localizedPath(locale,"saved",look)}>{t(locale,"savedTitle")} ↗</a></section></div>
 <section className="surface"><h2>{t(locale,"interests")}</h2><div className="chips">{interests.map(id=><label key={id} className={"chip"+(selected.includes(id)?" active":"")}><input type="checkbox" checked={selected.includes(id)} onChange={()=>setSelected(selected.includes(id)?selected.filter(x=>x!==id):[...selected,id])}/>{t(locale,id)}</label>)}</div><button className="button" disabled={busy} onClick={async()=>{setBusy(true);try{const result=await api<{user:User}>("profile",{method:"PATCH",body:JSON.stringify({interests:selected})});updateUser(result.user);notify(t(locale,"profileSaved"));}catch(e){report(e);}finally{setBusy(false);}}}>{t(locale,"saveProfile")}</button></section>
 <MemberKeepsakes locale={locale}/><BookingHistory locale={locale} look={look}/></>}</section>;
}
