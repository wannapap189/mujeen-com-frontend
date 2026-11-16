import {NextResponse,type NextRequest} from "next/server";
export function proxy(request:NextRequest){
 const headers=new Headers(request.headers),look=request.nextUrl.searchParams.get("look"),first=request.nextUrl.pathname.split("/")[1];
 headers.set("x-mujeen-look","paper");
 headers.set("x-mujeen-locale",first==="en"||first==="zh"?first:"th");
 return NextResponse.next({request:{headers}});
}
export const config={matcher:["/((?!api|_next|assets|.*\\..*).*)"]};
