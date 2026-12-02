export class ClientError extends Error{
 code:string;status:number;
 constructor(code:string,status:number,message:string){super(message);this.code=code;this.status=status;}
}
export async function api<T>(path:string,options:RequestInit={}):Promise<T>{
 const response=await fetch("/api/v1/"+path,{credentials:"same-origin",...options,signal:options.signal||AbortSignal.timeout(15000),headers:{...(options.body?{"Content-Type":"application/json"}:{}),...options.headers}});
 const data=await response.json();
 if(!response.ok)throw new ClientError(data.error?.code||"UNKNOWN",response.status,data.error?.message||"Request failed");
 return data as T;
}
