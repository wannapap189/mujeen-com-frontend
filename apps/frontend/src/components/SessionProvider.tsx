"use client";
import {createContext,useCallback,useContext,useEffect,useState,type ReactNode} from "react";
import type {Locale,User} from "@mujeen/content/types";
import {t,type TextKey} from "@mujeen/content/i18n";
import {api,ClientError} from "@/lib/api";
import {formError} from '@/lib/form-errors';
type SessionValue={user:User|null;loading:boolean;saved:string[];refresh:()=>Promise<void>;toggleSaved:(id:string)=>Promise<void>;notify:(text:string)=>void;report:(error:unknown)=>void;updateUser:(user:User)=>void};
const Context=createContext<SessionValue|null>(null);
const guestKey="mujeen-design-saved";
function guestSaved(){try{const v=JSON.parse(localStorage.getItem(guestKey)||"[]");return Array.isArray(v)?v.filter(x=>typeof x==="string").slice(0,100):[];}catch{return [];}}
export function SessionProvider({locale,children}:{locale:Locale;children:ReactNode}){
 const [user,setUser]=useState<User|null>(null),[loading,setLoading]=useState(true),[saved,setSaved]=useState<string[]>([]),[notice,setNotice]=useState("");
 const [noticeIsError,setNoticeIsError]=useState(false);
 const notify=useCallback((text:string)=>{setNoticeIsError(false);setNotice(text)},[]);
 const report=useCallback((error:unknown)=>{setNoticeIsError(true);setNotice(formError(error,locale))},[locale]);
 const refresh=useCallback(async()=>{
  const session=await api<{user:User|null}>("auth/me");
  if(session.user){
   const savedResult=await api<{ids:string[]}>("bookmarks");
   const guests=guestSaved().filter(id=>!savedResult.ids.includes(id));
   const imported=await Promise.allSettled(guests.map(id=>api("bookmarks/"+encodeURIComponent(id),{method:"PUT"})));
   const merged=[...new Set([...savedResult.ids,...guests.filter((_,i)=>imported[i].status==="fulfilled")])];
   setSaved(merged);try{localStorage.setItem(guestKey,JSON.stringify(guests.filter((_,i)=>imported[i].status==="rejected")));}catch{}
  } else setSaved(guestSaved());
  setUser(session.user);setLoading(false);
 },[]);
 useEffect(()=>{refresh().catch(()=>{setSaved(guestSaved());setLoading(false);});},[refresh]);
 useEffect(()=>{if(!notice||noticeIsError)return;const timer=setTimeout(()=>setNotice(""),6000);return()=>clearTimeout(timer);},[notice,noticeIsError]);
 const toggleSaved=async(id:string)=>{
  const shouldSave=!saved.includes(id);
  try{
   if(user)await api("bookmarks/"+encodeURIComponent(id),{method:shouldSave?"PUT":"DELETE"});
   const next=shouldSave?[...new Set([...saved,id])]:saved.filter(x=>x!==id);
   if(!user)try{localStorage.setItem(guestKey,JSON.stringify(next));}catch{}
   setSaved(next);notify(t(locale,shouldSave?(user?"savedMember":"savedGuest"):"removed"));
  }catch(error){report(error);}
 };
 return <Context.Provider value={{user,loading,saved,refresh,toggleSaved,notify,report,updateUser:setUser}}>{children}<div className={"app-toast"+(notice?" visible":"")} role={noticeIsError?'alert':'status'} aria-live={noticeIsError?'assertive':'polite'}>{notice}{notice&&noticeIsError&&<button type="button" onClick={()=>setNotice('')}>{locale==='th'?'ปิด':locale==='zh'?'關閉':'Dismiss'}</button>}</div></Context.Provider>;
}
export function useSession(){const value=useContext(Context);if(!value)throw Error("SessionProvider is required");return value;}
export function SavedCount(){return <>{useSession().saved.length}</>;}
export function SaveButton({id,locale,className="save-button",children}:{id:string;locale:Locale;className?:string;children?:ReactNode}){
 const {saved,toggleSaved}=useSession(),[busy,setBusy]=useState(false),selected=saved.includes(id);
 return <button type="button" className={className} aria-pressed={selected} aria-label={t(locale,selected?"saved":"save")} title={t(locale,selected?"saved":"save")} disabled={busy} onClick={async()=>{setBusy(true);try{await toggleSaved(id);}finally{setBusy(false);}}}>{children||<svg viewBox="0 0 24 24" width="21" height="21" fill={selected?"currentColor":"none"} stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4V3Z"/></svg>}</button>;
}
