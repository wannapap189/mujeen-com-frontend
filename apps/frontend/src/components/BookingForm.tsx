"use client";
import {useRef,useState,type FormEvent} from "react";
import type {Locale,Look} from "@mujeen/content/types";
import {localizedPath} from "@mujeen/content/types";
import {t} from "@mujeen/content/i18n";
import {api} from "@/lib/api";
import {useSession} from "./SessionProvider";
export function BookingForm({serviceId,locale,look}:{serviceId:string;locale:Locale;look:Look}){
 const {user,report}=useSession(),[busy,setBusy]=useState(false),[done,setDone]=useState(false),key=useRef<string|null>(null);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const fields=new FormData(e.currentTarget);setBusy(true);
  try{key.current??=crypto.randomUUID();await api("bookings",{method:"POST",headers:{"Idempotency-Key":key.current},body:JSON.stringify({serviceId,preferredDate:fields.get("date"),notes:fields.get("notes")})});setDone(true);}catch(error){report(error);}finally{setBusy(false);}
 }
 return <section className="wrap section"><div className="surface"><h2>{t(locale,"bookingTitle")}</h2><p>{t(locale,"bookingNote")}</p>{done?<p role="status">{t(locale,"requested")} · <a href={localizedPath(locale,"my-mujeen",look)}>{t(locale,"requests")} ↗</a></p>:!user?<a className="button" href={localizedPath(locale,"my-mujeen",look)}>{t(locale,"loginBooking")}</a>:<form onSubmit={submit} onChange={()=>{key.current=null;}}><label className="field"><span>{t(locale,"date")}</span><input name="date" type="date"/></label><label className="field"><span>{t(locale,"notes")}</span><textarea name="notes" rows={4} maxLength={1200}/></label><button className="button" disabled={busy}>{t(locale,busy?"loading":"sendRequest")}</button></form>}</div></section>;
}
