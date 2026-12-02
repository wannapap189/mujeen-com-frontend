"use client";
import {useEffect,useRef,useState} from "react";
import {drawSiamSi,formatSiamSiNumber,fortuneById,restoreSiamSiDraw,storeSiamSiDraw,type SiamSiDraw} from "@/lib/siam-si";
import "./siam-si.css";
type Phase="idle"|"shaking"|"selected"|"revealed";
function Arrow({back=false}:{back?:boolean}){return <svg aria-hidden="true" viewBox="0 0 24 24" className={"siam-si-icon"+(back?" is-back":"")}><path d="M5 12h14M13 6l6 6-6 6"/></svg>}
function CopyIcon(){return <svg aria-hidden="true" viewBox="0 0 24 24" className="siam-si-icon"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M15 8V4H4v11h4"/></svg>}
export function SiamSi(){
 const [draw,setDraw]=useState<SiamSiDraw|null>(null),[phase,setPhase]=useState<Phase>("idle"),[ready,setReady]=useState(false);
 const [drawError,setDrawError]=useState(""),[announcement,setAnnouncement]=useState(""),[copyStatus,setCopyStatus]=useState(""),[fallback,setFallback]=useState("");
 const stage=useRef<HTMLDivElement>(null),result=useRef<HTMLElement>(null),title=useRef<HTMLHeadingElement>(null),revealButton=useRef<HTMLButtonElement>(null),copyText=useRef<HTMLTextAreaElement>(null);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null),busy=useRef(false),shouldFocus=useRef(false),revision=useRef(0);
 useEffect(()=>{
  const restored=restoreSiamSiDraw();if(restored){setDraw(restored);setPhase("revealed")}
  if(typeof window.crypto?.getRandomValues==="function")setReady(true);else setDrawError("เปิดระบบเสี่ยงเซียมซีไม่ได้ กรุณาลองเปิดด้วยเบราว์เซอร์อื่น");
  return()=>{if(timer.current)clearTimeout(timer.current)};
 },[]);
 useEffect(()=>{
  if(!shouldFocus.current)return;
  const element=phase==="selected"?revealButton.current:phase==="revealed"?title.current:null;
  if(!element)return;shouldFocus.current=false;element.focus({preventScroll:true});
  const area=phase==="revealed"?result.current:stage.current;
  if(area&&(area.getBoundingClientRect().top<0||area.getBoundingClientRect().top>window.innerHeight*.7))area.scrollIntoView({block:"start",behavior:"instant"});
 },[phase]);
 useEffect(()=>{if(fallback){copyText.current?.focus();copyText.current?.select()}},[fallback]);
 function pick(){
  if(!ready||busy.current)return;busy.current=true;
  try{
   const next=drawSiamSi(window.crypto);revision.current+=1;
   setDrawError("");setCopyStatus("");setFallback("");setPhase("shaking");setAnnouncement("กำลังเขย่ากระบอกเซียมซี");
   const finish=()=>{timer.current=null;setDraw(next);setPhase("selected");busy.current=false;shouldFocus.current=true;setAnnouncement("ได้ใบเซียมซีที่ "+formatSiamSiNumber(next.slipId,2)+" กดเปิดใบคำทายเพื่ออ่าน")};
   if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)finish();else timer.current=setTimeout(finish,1100);
  }catch{busy.current=false;setPhase("idle");setDrawError("สุ่มไม่ได้ในครั้งนี้ ลองกดเสี่ยงเซียมซีอีกครั้ง")}
 }
 const fortune=draw?fortuneById(draw.slipId):null,slipNumber=draw?formatSiamSiNumber(draw.slipId,2):"",two=draw?formatSiamSiNumber(draw.two,2):"",three=draw?formatSiamSiNumber(draw.three,3):"";
 const currentStep=phase==="idle"?0:phase==="shaking"?1:2;
 function reveal(){if(!draw||phase!=="selected")return;storeSiamSiDraw(draw);shouldFocus.current=true;setPhase("revealed");setAnnouncement("ใบที่ "+slipNumber+" "+fortune?.title+" เลข 2 ตัว "+two.split("").join(" ")+" เลข 3 ตัว "+three.split("").join(" "))}
 async function copyResult(){
  if(!fortune||phase!=="revealed")return;const current=revision.current;
  const text=["เซียมซี MUJEEN · ใบที่ "+slipNumber+" "+fortune.title,fortune.reading,"ข้อคิดที่ลองทำได้ "+fortune.action,"เลข 2 ตัว "+two+" · เลข 3 ตัว "+three,"เลขสุ่มเพื่อความบันเทิง"].join("\n");
  try{await navigator.clipboard.writeText(text);if(revision.current!==current)return;setFallback("");setCopyStatus("คัดลอกคำทายแล้ว เก็บไว้หรือส่งต่อได้เลย")}
  catch{if(revision.current!==current)return;setFallback(text);setCopyStatus("เลือกข้อความเพื่อคัดลอกได้เลย")}
 }
 return <main id="main" className="siam-si-main"><div className="wrap siam-si-wrap">
  <a className="siam-si-back" href="/devotion/ju-si-hu-ong-ia/"><Arrow back/>รู้จักจูสี่ฮู้อ่องเอี่ย เทพผู้ชี้ทาง</a>
  <div className="siam-si-layout" data-phase={phase}>
   <div className="siam-si-intro">
    <h1>เสี่ยงเซียมซี<span>เปิดคำทาย<br/>ให้ใจได้มองอีกมุม</span></h1>
    <p className="siam-si-lead">พักความวุ่นวายไว้สักครู่ นึกถึงเรื่องที่อยากพิจารณา แล้วให้เซียมซีหนึ่งใบชวนคุณมองทางข้างหน้า</p>
    <ol className="siam-si-steps" aria-label="ขั้นตอนเสี่ยงเซียมซี">{["ตั้งใจ","เขย่ากระบอก","เปิดคำทาย"].map((label,index)=><li key={label} aria-current={index===currentStep?"step":undefined} className={index<=currentStep?"is-active":""}><span aria-hidden="true">{index+1}</span>{label}</li>)}</ol>
    {phase==="idle"||phase==="shaking"?<button id="draw-button" className="siam-si-primary" type="button" disabled={!ready||phase==="shaking"} onClick={pick}>{phase==="shaking"?"กำลังเขย่าเซียมซี…":"เขย่าเซียมซี"}<Arrow/></button>:phase==="selected"?<p className="siam-si-invitation">ใบที่ {slipNumber} รอคุณอยู่<br/><span>พร้อมแล้ว เปิดอ่านคำทายได้เลย</span></p>:<p className="siam-si-invitation">เก็บข้อคิดดี ๆ ไว้กับวันนี้<br/><span>เลือกสิ่งเล็ก ๆ ที่คุณพร้อมเริ่มต้น</span></p>}
    <p className="siam-si-details">คำทาย 60 ใบ · เรียบเรียงโดย MUJEEN</p>
    {drawError&&<p className="siam-si-error" role="alert">{drawError}</p>}
    <noscript><p className="siam-si-error">เปิด JavaScript ในเบราว์เซอร์เพื่อเสี่ยงเซียมซี</p></noscript>
   </div>
   <div ref={stage} className="siam-si-stage">
    {phase!=="revealed"?<div className="siam-si-experience" aria-busy={phase==="shaking"}>
     <div className="siam-si-orbit" aria-hidden="true"/>
     <div className="siam-si-art">
      <button className="siam-si-vessel" type="button" onClick={pick} disabled={!ready||phase!=="idle"} aria-label="เขย่ากระบอกเซียมซี"><img src="/assets/siam-si/fortune-vessel.webp" width="640" height="800" alt="กระบอกเซียมซีสีแดงประดับลายเมฆและดอกบัวสีทอง" fetchPriority="high"/></button>
      {phase==="selected"&&<div className="siam-si-selected-stick" aria-hidden="true"><span>ใบที่</span><strong>{slipNumber}</strong><i/></div>}
     </div>
     <div className="siam-si-stage-action">{phase==="selected"?<button ref={revealButton} className="siam-si-primary" type="button" onClick={reveal}>เปิดใบคำทาย<Arrow/></button>:<p>{phase==="shaking"?"คำทายของคุณกำลังเดินทางมา":"แตะกระบอก หรือกดปุ่มเพื่อเริ่มต้น"}</p>}</div>
    </div>:fortune&&<section ref={result} id="draw-result" className="siam-si-result" aria-labelledby="result-title">
     <div className="siam-si-result-head"><span className="siam-si-seal">籤</span><p>เซียมซีของคุณ<span>{fortune.category}</span></p><span className="siam-si-slip">ใบที่<strong id="slip-number">{slipNumber}</strong></span></div>
     <h2 ref={title} id="result-title" tabIndex={-1}>{fortune.title}</h2>
     <p className="siam-si-reading">{fortune.reading}</p>
     <div className="siam-si-action"><h3>สิ่งเล็ก ๆ ที่ลองทำได้วันนี้</h3><p>{fortune.action}</p></div>
     <div className="siam-si-numbers"><h3>เลขเสี่ยงดวง</h3><dl><div><dt>2 ตัว</dt><dd id="number-two">{two}</dd></div><div><dt>3 ตัว</dt><dd id="number-three">{three}</dd></div></dl><p>เลขสุ่มเพื่อความบันเทิง · สุ่มแยกจากเลขใบเซียมซี</p></div>
     <div className="siam-si-copy"><button className="siam-si-redraw" type="button" disabled={!ready} onClick={pick}>เสี่ยงอีกครั้ง<Arrow/></button><button type="button" onClick={copyResult}><CopyIcon/>คัดลอกผล</button></div>
     <p className="siam-si-copy-status" role="status">{copyStatus}</p>
     {fallback&&<div className="siam-si-fallback"><label htmlFor="siam-si-copy-text">เลือกข้อความเพื่อคัดลอก</label><textarea ref={copyText} id="siam-si-copy-text" rows={5} value={fallback} readOnly/></div>}
    </section>}
    <p className="siam-si-sr" role="status" aria-live="polite">{announcement}</p>
   </div>
  </div>
  <div className="siam-si-after"><p>จากความศรัทธา สู่ข้อคิดที่นำกลับไปใช้ในชีวิต</p><a href="/devotion/ju-si-hu-ong-ia/">อ่านเรื่องจูสี่ฮู้อ่องเอี่ย<Arrow/></a></div>
 </div></main>
}
