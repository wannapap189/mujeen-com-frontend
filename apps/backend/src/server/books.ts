import config from '../../../../legacy/book-platform.json' with {type:'json'};
export function bookPlatformUrl(){
 const value=process.env.EBOOK_LIBRARY_URL||config.url;
 if(!value)return null;
 try{const url=new URL(value);return url.protocol==='https:'||(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))?url.href:null}catch{return null}
}
