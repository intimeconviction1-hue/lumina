import { cultureType, explicitOrigin, workRegion, curatedCulture } from "../src/lib/culture.js";
import { normalizeNews } from "../src/lib/justiceNews.js";
const feeds = ["https://www.theguardian.com/film/rss","https://www.theguardian.com/books/rss","https://www.theguardian.com/tv-and-radio/rss","https://www.france24.com/fr/culture/rss","https://variety.com/feed/"];
const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">");
export function parseJusticeRss(xml, sourceCountry = null) {
  const metadata=new Map();
  const normalized=normalizeNews(Array.from(xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi), ([,item])=>{
    const get = tag => decode(new RegExp("<"+tag+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+tag+">","i").exec(item)?.[1]?.trim() || "");
    const title=get("title"), url=get("link"), date=new Date(get("pubDate"));
    const description=get("description").replace(/<[^>]*>/g," ");
    if (!cultureType(title+" "+description) || !/\b(courtroom|criminal trial|murder trial|jury|court case|court proceedings|trial of (?:a |an |the )?(?:man|woman|defendant|suspect|officer|judge|lawyer|murderer)|on trial|legal drama|judicial proceedings|procès|assises|tribunal|audience judiciaire)\b/iu.test(title+" "+description) || !Number.isFinite(date.getTime())) return null;
    metadata.set(title,{type:cultureType(title+" "+description),country:explicitOrigin(title)});
    return {title,url,seendate:date.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"),sourcecountry:sourceCountry};
  }).filter(Boolean));
  return normalized.map(a=>({...a,...metadata.get(a.title),region:workRegion(metadata.get(a.title)?.country)}));
}
export default async function handler(req,res) {
  if(req.method!=="GET") return res.status(405).json({error:"Méthode non autorisée"});
  const url=new URL("https://api.gdeltproject.org/api/v2/doc/doc");
  url.search=new URLSearchParams({query:'("courtroom film" OR "courtroom drama" OR "trial documentary" OR "judicial novel")',mode:"artlist",format:"json",maxrecords:"50",sort:"datedesc",timespan:"30d"}).toString();
  const primary=async()=>{const r=await fetch(url,{signal:AbortSignal.timeout(8000),redirect:"error"});if(!r.ok)throw Error("GDELT HTTP "+r.status);const p=await r.json();return normalizeNews(p.articles);};
  const backup=async()=>{const results=await Promise.allSettled(feeds.map(async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(8000),redirect:"follow"});if(!r.ok)throw Error("RSS HTTP "+r.status);return parseJusticeRss(await r.text());}));if(!results.some(r=>r.status==="fulfilled"))throw Error("RSS unavailable");return [...new Map(results.flatMap(r=>r.status==="fulfilled"?r.value:[]).map(a=>[a.url,a])).values()].sort((a,b)=>b.date.localeCompare(a.date));};
  const [p,b]=await Promise.allSettled([primary(),backup()]);
  const articles=[...new Map([...(p.status==="fulfilled"?p.value:[]),...(b.status==="fulfilled"?b.value:[])].map(a=>[a.url,a])).values()].sort((a,b)=>b.date.localeCompare(a.date));
  const cultural=articles.filter(a=>a.type||cultureType(a.title)).map(a=>({...a,type:a.type||cultureType(a.title),country:explicitOrigin(a.title),region:workRegion(explicitOrigin(a.title))}));
  if(p.status==="rejected" && b.status==="rejected"){res.setHeader("Cache-Control","no-store");return res.status(503).json({error:"Sources indisponibles"});}
  const provider=p.status==="fulfilled"&&p.value.length?"GDELT + RSS internationaux":"RSS internationaux";
  res.setHeader("Cache-Control","public, s-maxage=300, stale-while-revalidate=300");
  return res.status(200).json({articles:[...new Map([...curatedCulture.filter(a=>Date.now()-Date.parse(a.date)<60*86400000),...cultural].map(a=>[a.url,a])).values()].sort((a,b)=>b.date.localeCompare(a.date)),provider:provider+" + sélection vérifiée"});
}
