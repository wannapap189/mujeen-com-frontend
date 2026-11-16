import { createHash } from "node:crypto";
import { database } from "./db.ts";
export class ApiError extends Error {
  status:number; code:string;
  constructor(status:number, code:string, message:string) { super(message); this.status=status; this.code=code; }
}
export function json(data:unknown, status=200, extra:Record<string,string>={}) {
  return Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...extra}});
}
export function fail(status:number, code:string, message:string):never { throw new ApiError(status,code,message); }
export function publicOrigin(): string {
  const configured=process.env.APP_ORIGIN;
  if(!configured && process.env.NODE_ENV==="production") throw new Error("APP_ORIGIN must be configured");
  const url=new URL(configured||"http://127.0.0.1:3000");
  if(!["http:","https:"].includes(url.protocol))throw new Error("Invalid APP_ORIGIN");
  if(process.env.NODE_ENV==="production" && url.protocol!=="https:" && !["127.0.0.1","localhost"].includes(url.hostname)) throw new Error("Production APP_ORIGIN must use HTTPS");
  return url.origin;
}
export function assertOrigin(request:Request) {
  if(request.headers.get("origin")!==publicOrigin())fail(403,"INVALID_ORIGIN","The request origin is not allowed.");
}
export async function readJson(request:Request):Promise<Record<string,unknown>> {
  if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))fail(415,"JSON_REQUIRED","Send application/json.");
  if(Number(request.headers.get("content-length")||0)>8192)fail(413,"BODY_TOO_LARGE","Request body is too large.");
  const reader=request.body?.getReader();
  if(!reader)fail(400,"INVALID_BODY","A JSON object is required.");
  const chunks:Uint8Array[]=[];let bytes=0;
  try {
    while(true){const next=await reader.read();if(next.done)break;bytes+=next.value.byteLength;
      if(bytes>8192){await reader.cancel();fail(413,"BODY_TOO_LARGE","Request body is too large.");}chunks.push(next.value);}
  } finally { reader.releaseLock(); }
  let value:unknown;
  try {value=JSON.parse(Buffer.concat(chunks).toString("utf8"));}catch{fail(400,"INVALID_BODY","Invalid JSON.");}
  if(!value||typeof value!=="object"||Array.isArray(value))fail(400,"INVALID_BODY","A JSON object is required.");
  return value as Record<string,unknown>;
}
export function stringField(value:unknown,name:string,min=1,max=200) {
  if(typeof value!=="string"||value.trim().length<min||value.trim().length>max)fail(400,"INVALID_INPUT","Invalid "+name+".");
  return value.trim();
}
export function rateLimit(key:string,limit:number,windowMs:number) {
  const now=Date.now(),hashed=createHash("sha256").update(key).digest("hex"),db=database();
  db.prepare("DELETE FROM rate_limits WHERE reset_at <= ?").run(now);
  db.prepare("INSERT INTO rate_limits(key,count,reset_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1").run(hashed,now+windowMs);
  const row=db.prepare("SELECT count FROM rate_limits WHERE key=?").get(hashed) as {count:number};
  if(row.count>limit)fail(429,"RATE_LIMITED","Too many requests. Try again later.");
}
export function errorResponse(error:unknown) {
  if(error instanceof ApiError)return json({error:{code:error.code,message:error.message}},error.status,error.status===429?{"Retry-After":"900"}:{});
  console.error("Unexpected API failure:",error instanceof Error?error.name:"UnknownError");
  return json({error:{code:"INTERNAL_ERROR",message:"The request could not be completed."}},500);
}
