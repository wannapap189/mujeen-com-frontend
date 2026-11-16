"use client";
import {useEffect,useRef,useState} from "react";
import type {Locale} from "@mujeen/content/types";
/** Reviewed same-origin editorial widgets; account tools remain React components. */
export function SiteRuntime({locale,scripts,quest,route}:{locale:Locale;scripts:string[];quest:boolean;route:string}){
 const started=useRef(false),[failed,setFailed]=useState(false);
 useEffect(()=>{
  if(started.current)return;started.current=true;
  document.documentElement.dataset.look="paper";
  document.documentElement.toggleAttribute("data-quest-v19",quest&&route!=="rewards");
  (async()=>{for(const src of scripts){const url=new URL(src,location.origin);if(url.origin!==location.origin||!url.pathname.endsWith('.js'))throw Error('Invalid widget source');if(route==='rewards'&&/\/quest-(?:engine-)?v19\.js$/.test(url.pathname))continue;
   await new Promise<void>((resolve,reject)=>{const script=document.createElement('script');script.src=url.href;script.async=false;script.dataset.mujeenRuntime='';script.onload=()=>resolve();script.onerror=()=>reject(Error('Widget loading failed'));document.body.append(script)});
  }})().catch(()=>setFailed(true));
 },[scripts,quest,route]);
 return failed?<p role="status" className="wrap runtime-status">{locale==='th'?'บางเครื่องมือโหลดไม่ครบ กรุณาโหลดหน้าอีกครั้ง':locale==='zh'?'部分工具未能載入，請重新整理頁面。':'Some tools could not load. Please reload this page.'}</p>:null;
}
