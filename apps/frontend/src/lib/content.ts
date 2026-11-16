import pagesData from "@mujeen/content/pages";
import catalogs from "@mujeen/content/catalog";
import type {PageContent,Catalog,Locale} from "@mujeen/content/types";
export function pageFor(segments:string[]=[]){
 const key=segments.join("/")+(segments.length?"/":"");
 const locale:Locale=segments[0]==="en"||segments[0]==="zh"?segments[0]:"th";
 const route=(locale==="th"?segments:segments.slice(1)).join("/");
 return {page:(pagesData as Record<string,PageContent>)[key]||null,locale,route,key,catalog:(catalogs as Record<Locale,Catalog>)[locale]};
}
