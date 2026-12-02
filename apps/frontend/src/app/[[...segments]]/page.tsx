import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {lookOf} from "@mujeen/content/types";
import {pageFor} from "@/lib/content";
import {SessionProvider} from "@/components/SessionProvider";
import {SiteTemplate} from "@/components/SiteTemplate";
import {SiteRuntime} from "@/components/SiteRuntime";
type Props={params:Promise<{segments?:string[]}>;searchParams:Promise<{look?:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {page,locale,route}=pageFor((await params).segments);if(!page)return {title:"Page not found | MUJEEN"};
 const index=process.env.SITE_INDEXABLE==="true"&&!/^(saved|my-mujeen|compare|passport|lottery)(\/|$)/.test(route);
 const base=(process.env.SITE_URL||'https://www.mujeen.com').replace(/\/$/,''),routePath=route?route+'/':'';
 const languages={th:base+'/'+routePath,en:base+'/en/'+routePath,'zh-Hant':base+'/zh/'+routePath};
 const canonical=languages[locale==='zh'?'zh-Hant':locale];
 const image=base+page.imagePath;
 return {title:page.title,description:page.description,robots:{index,follow:true},alternates:{canonical,languages:(route==="devotion/siam-si"||route==="devotion/ju-si-hu-ong-ia")?{th:languages.th}:languages},openGraph:{title:page.title,description:page.description,url:canonical,images:[{url:image}],siteName:'MUJEEN',locale:locale==='zh'?'zh_TW':locale==='en'?'en_GB':'th_TH'},twitter:{card:'summary_large_image',images:[image]}};
}
export default async function Page({params,searchParams}:Props){
 const {page,locale,route,catalog}=pageFor((await params).segments),look=lookOf((await searchParams).look);
 if(!page)notFound();
 return <SessionProvider locale={locale}><SiteTemplate body={page.body} locale={locale} look={look} route={route} catalog={catalog}/><SiteRuntime locale={locale} scripts={page.scripts} quest={page.quest} route={route}/></SessionProvider>;
}
