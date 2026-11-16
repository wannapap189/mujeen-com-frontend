"use client";
import {useEffect,useState} from "react";
import type {Article,Locale,Look} from "@mujeen/content/types";
import {localizedPath} from "@mujeen/content/types";
import {t} from "@mujeen/content/i18n";
import {api} from "@/lib/api";
import {SaveButton,useSession} from "./SessionProvider";
export function ArticleCard({article,locale,look}:{article:Article;locale:Locale;look:Look}){
 const href=localizedPath(locale,"articles/"+article.id,look);
 return <article className="article-card"><a className="article-image" href={href}><img src={"/assets/"+article.image} alt={article.imageAlt} loading="lazy"/><span className="image-arrow">↗</span></a><div className="card-meta"><span>{article.category}</span><SaveButton id={article.id} locale={locale}/></div><h3><a href={href}>{article.title}</a></h3><p>{article.desc}</p></article>;
}
export function ArticleBrowser({initial,locale,look,savedOnly=false}:{initial:Article[];locale:Locale;look:Look;savedOnly?:boolean}){
 const [query,setQuery]=useState(""),[category,setCategory]=useState(""),[articles,setArticles]=useState(initial),[error,setError]=useState(false),[busy,setBusy]=useState(false);
 const {saved}=useSession();
 useEffect(()=>{
  if(savedOnly)return;
  const controller=new AbortController();
  const timer=setTimeout(()=>{setBusy(true);api<{items:Article[]}>("articles?"+new URLSearchParams({locale,q:query,category}),{signal:controller.signal}).then(result=>{setArticles(result.items);setError(false);}).catch(e=>{if(e.name!=="AbortError")setError(true);}).finally(()=>{if(!controller.signal.aborted)setBusy(false);});},200);
  return()=>{clearTimeout(timer);controller.abort();};
 },[query,category,locale,savedOnly]);
 const visible=savedOnly?initial.filter(a=>saved.includes(a.id)):articles;
 return <section className="wrap section native-articles"><span className="eyebrow">MUJEEN JOURNAL</span><h1>{t(locale,savedOnly?"savedTitle":"articles")}</h1>{!savedOnly&&<><label className="field"><span>{t(locale,"search")}</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t(locale,"search")}/></label><div className="chips">{["",...new Set(initial.map(a=>a.category))].map(c=><button key={c} className={"chip"+(category===c?" active":"")} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c||t(locale,"all")}</button>)}</div></>}
 <p role="status">{busy?t(locale,"loading"):error?t(locale,"error"):visible.length+" "+t(locale,"articles")}</p><div className="article-grid">{visible.map(article=><ArticleCard key={article.id} article={article} locale={locale} look={look}/>)}</div>{!visible.length&&<p className="empty-state">{t(locale,"noResults")}</p>}</section>;
}
