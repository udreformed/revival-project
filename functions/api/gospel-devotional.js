const cache=new Map();
const allowed=new Set(['ko','th']);
const validKey=/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const headers={'Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=60, must-revalidate','X-Content-Type-Options':'nosniff'};
export async function readGospel({env,request},lang,key){
 if(!(allowed.has(lang)||lang==='ko-literal')||!validKey.test(key))return null;
 let item=cache.get(lang);
 if(!item||Date.now()>=item.until){
  const r=await env.ASSETS.fetch(new URL('/data/gospel-canonical-v1/'+lang+'.json',request.url));
  if(!r.ok)throw Error('canonical unavailable');
  const feed=await r.json();
  if(feed.schema!==1||feed.language!==lang||Object.keys(feed.days??{}).length!==366)throw Error('canonical invalid');
  item={days:feed.days,until:Date.now()+60000};
  cache.set(lang,item);
 }
 return Object.hasOwn(item.days,key)?item.days[key]:null;
}
export async function onRequestGet(ctx){
 const q=new URL(ctx.request.url).searchParams, lang=q.get('lang')||'', date=q.get('date')||'';
 if(!allowed.has(lang)||!validKey.test(date))return Response.json({error:'invalid date or language'},{status:400,headers});
 try{
  const entry=await readGospel(ctx,lang,date);
  if(!entry)return Response.json({error:'date not found'},{status:404,headers});
  const payload={schema:1,language:lang,date,entry};
  if(lang==='th'&&q.get('literal')==='1'){
   const pair=await readGospel(ctx,'ko-literal',date);
   const source=new TextEncoder().encode(JSON.stringify([entry.title,entry.body,entry.prayer]));
   const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',source)),b=>b.toString(16).padStart(2,'0')).join('');
   if(!pair||pair.thaiSha256!==sha||!['body','prayer'].every(k=>Array.isArray(pair[k])&&pair[k].length===entry[k].length&&pair[k].every(p=>typeof p==='string'&&p.trim())))
    return Response.json({error:'literal edition pending review'},{status:409,headers:{...headers,'Cache-Control':'no-store'}});
   payload.literalKo={body:pair.body,prayer:pair.prayer};
  }
  return Response.json(payload,{status:200,headers});
 }catch{
  return Response.json({error:'temporarily unavailable'},{status:503,headers:{...headers,'Cache-Control':'no-store'}});
 }
}
