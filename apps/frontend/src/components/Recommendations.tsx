"use client";
import {useState} from "react";
import type {Article,Locale,Look} from "@mujeen/content/types";
import {interests} from "@mujeen/content/types";
import {subinterests,t} from "@mujeen/content/i18n";
import {api} from "@/lib/api";
import {ArticleCard} from "./ArticleBrowser";
import {useSession} from "./SessionProvider";
export function Recommendations({locale,look}:{locale:Locale;look:Look}){
 const [interest,setInterest]=useState<typeof interests[number]>("health"),[sub,setSub]=useState(0),[items,setItems]=useState<Article[]|null>(null),[busy,setBusy]=useState(false);const {report}=useSession();
 const images=look==="classic"?["health-v3.webp","finance-v3.webp","career-v3.webp","relationships-v3.webp"]:["health-v3.webp","guanyu-v4.webp","desk-v4.webp","workshop-v4.webp"];
 return <section className="section wrap" id="discover"><span className="eyebrow">FIND YOUR MEANING</span><h2>{t(locale,"interestTitle")}</h2><p>{t(locale,"interestDeck")}</p><div className="interest-grid">{interests.map((id,i)=><button type="button" className={"interest"+(interest===id?" selected":"")} key={id} aria-pressed={interest===id} onClick={()=>{setInterest(id);setSub(0);setItems(null);}}><img src={"/assets/"+images[i]} alt="" loading="lazy"/><strong>{t(locale,id)}</strong></button>)}</div><div className="chips" aria-label={t(locale,interest)}>{subinterests[locale][interest].map((label,i)=><button className={"chip"+(i===sub?" active":"")} key={label} aria-pressed={i===sub} onClick={()=>{setSub(i);setItems(null);}}>{label}</button>)}</div><button className="button" disabled={busy} onClick={async()=>{setBusy(true);try{const result=await api<{items:Article[]}>("recommendations?"+new URLSearchParams({locale,interest}));setItems(result.items);}catch(e){report(e);}finally{setBusy(false);}}}>{busy?t(locale,"loading"):t(locale,"recommend")}</button>
 {items&&<div className="native-recommendations" aria-live="polite"><span className="eyebrow">{t(locale,interest)} · {subinterests[locale][interest][sub]}</span><h3>{t(locale,"recommendTitle")}</h3><div className="article-grid">{items.map(article=><ArticleCard key={article.id} article={article} locale={locale} look={look}/>)}</div></div>}</section>;
}
