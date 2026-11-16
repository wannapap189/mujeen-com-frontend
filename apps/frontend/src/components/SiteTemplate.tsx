import parse,{attributesToProps,domToReact,Element,type DOMNode,type HTMLReactParserOptions} from "html-react-parser";
import type {Catalog,Locale,Look} from "@mujeen/content/types";
import {localizedPath} from "@mujeen/content/types";
import {SaveButton,SavedCount} from "./SessionProvider";
import {ArticleBrowser} from "./ArticleBrowser";
import {Recommendations} from "./Recommendations";
import {AccountPanel} from "./AccountPanel";
import {BookingForm} from "./BookingForm";
import {Quiz} from "./Quiz";
export function SiteTemplate({body,locale,look,route,catalog}:{body:string;locale:Locale;look:Look;route:string;catalog:Catalog}){
 const options:HTMLReactParserOptions={replace(node){
  if(!(node instanceof Element))return;
  const a=node.attribs;
  if(node.name==="script"){
   if(a.type==='application/json'||a.type==='application/ld+json')return <script id={a.id} type={a.type} dangerouslySetInnerHTML={{__html:node.children.map(c=>'data' in c?c.data:'').join('')}}/>;
   return <></>;
  }
  if(node.name==="main"){
   if(route==="my-mujeen")return <main id="main"><AccountPanel locale={locale} look={look}/></main>;
   if(route==="rewards")return <main id="main"><section className="wrap section"><span className="eyebrow">MUJEEN CULTURE QUEST</span><h1>{locale==='th'?'เล่น เรียนรู้ เก็บความก้าวหน้าของคุณ':locale==='zh'?'邊玩邊學，記錄你的進步':'Play, learn and keep your progress'}</h1><p>{locale==='th'?'วันละสามคำถาม แล้วเลือกอ่านเรื่องที่ทำให้คุณอยากรู้ต่อ':locale==='zh'?'每天三道題目，發現讓你想繼續閱讀的故事。':'Three questions a day, and a story you want to explore next.'}</p></section><Quiz locale={locale} look={look}/></main>;
   if(route==="articles"||route==="saved")return <main id="main"><ArticleBrowser initial={catalog.articles} locale={locale} look={look} savedOnly={route==="saved"}/></main>;
  }
  if(node.name==='form'&&Object.hasOwn(a,'data-enquiry')&&catalog.services.some(s=>'services/'+s.id===route))return <BookingForm serviceId={route.split('/')[1]} locale={locale} look={look}/>;
  if(Object.hasOwn(a,'data-enquiry-output')&&catalog.services.some(s=>'services/'+s.id===route))return <></>;
  if(node.name==="button"&&a["data-save"])return <SaveButton id={a["data-save"]} locale={locale} className={a.class}/>;
  if(Object.hasOwn(a,"data-save-count"))return <span {...attributesToProps(a)}><SavedCount/></span>;
  if(node.name==="a"&&a.href){
   if(a["data-look"]){a.href=localizedPath(locale,route,a["data-look"] as Look);if(a["data-look"]===look)a["aria-current"]="true";else delete a["aria-current"];}
   else if(a.href.startsWith("/")&&!a.href.startsWith("//")){
    const url=new URL(a.href,"https://mujeen.invalid");if(!url.searchParams.has("look"))url.searchParams.set("look",look);a.href=url.pathname+url.search+url.hash;
   }else if(/^https:\/\/www\.mujeen\.com\/(login|register)\/?$/.test(a.href))a.href=localizedPath(locale,"my-mujeen",look)+(route==="tarot"?"&returnTo="+encodeURIComponent((locale==="th"?"":"/"+locale)+"/tarot/"):"");
  }
  if(node.name==="img"&&look!=="classic"){
   const replacement=a["data-b-src"]||a["data-paper-src"];
   if(replacement)a.src=look==="jade"?replacement.replace("sanctuary-paper-v6.png","sanctuary-jade-b2.png"):replacement;
  }
 }};
 return <>{parse(body,options)}</>;
}
