import {headers} from "next/headers";
import type {Metadata} from "next";
import {localeOf} from "@mujeen/content/types";
import assets from "@mujeen/content/assets";
import "./globals.css";
export const metadata:Metadata={title:"MUJEEN",description:"A world of wonder"};
export default async function RootLayout({children}:{children:React.ReactNode}){
 const requestHeaders=await headers(),locale=localeOf(requestHeaders.get("x-mujeen-locale"));
 return <html lang={locale==="zh"?"zh-Hant":locale} data-look="paper"><head>
 <link rel="icon" href="/assets/mujeen-icon.svg" type="image/svg+xml"/>
 <link rel="preconnect" href="https://fonts.googleapis.com"/>
 <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
 <link href="https://fonts.googleapis.com/css2?family=Fahkwang:wght@400;500;600&family=Noto+Sans+Thai:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet"/>
 {assets.styles.map((s,index)=><link key={s.href} rel="stylesheet" href={s.href} id={'id' in s?s.id:undefined} precedence={'mujeen-'+index}/>)}
 </head><body id="top">{children}</body></html>;
}
