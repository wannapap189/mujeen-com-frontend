import pagesData from "@mujeen/content/pages";
import catalogs from "@mujeen/content/catalog";
import type {PageContent,Catalog,Locale} from "@mujeen/content/types";
export function pageFor(segments:string[]=[]){
 const key=segments.join("/")+(segments.length?"/":"");
 const locale:Locale=segments[0]==="en"||segments[0]==="zh"?segments[0]:"th";
 const route=(locale==="th"?segments:segments.slice(1)).join("/");
 const pages = pagesData as Record<string,PageContent>;
 const guide = pages["guide/"];
 const entries: Record<string, Pick<PageContent, "title" | "description"> & Partial<Pick<PageContent, "imagePath">>> = {
  "devotion/siam-si/": {
   title: "เสี่ยงเซียมซี 60 ใบ | MUJEEN",
   description: "เสี่ยงเซียมซี 60 ใบ อ่านคำทายและข้อคิด พร้อมเลขเสี่ยงดวง 2 ตัวและ 3 ตัวที่สุ่มแยกจากเลขใบ",
  },
  "devotion/ju-si-hu-ong-ia/": {
   title: "จูสี่ฮู้อ่องเอี่ย เทพผู้ชี้ทาง | MUJEEN",
   description: "รู้จักจูสี่ฮู้อ่องเอี่ยตามคำอธิบายของอาจารย์แขก มันตระสยาม ตั้งแต่คติผู้ตรวจตราแทนสวรรค์จนถึงคำสอนจากครูถึงศิษย์",
   imagePath: "/assets/editorial/ju-si-hu-ong-ia-teaching.jpg",
  },
 };
 const entry = entries[key];
 const page: PageContent | null = entry && guide
  ? {
     ...guide,
     ...entry,
     scripts: guide.scripts.filter(src => /\/(?:app|b-world|ux-v46)\.js(?:\?|$)/.test(src)),
     quest: false,
    }
  : pages[key] || null;
 return {page,locale,route,key,catalog:(catalogs as Record<Locale,Catalog>)[locale]};
}
