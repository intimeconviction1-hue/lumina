import { normalizeNews } from "../src/lib/justiceNews.js";
const feeds = ["https://www.theguardian.com/law/rss","https://www.theguardian.com/uk/ukcrime/rss","https://la1ere.franceinfo.fr/societe/justice/rss","https://abcnews.go.com/abcnews/usheadlines","https://rss.dw.com/xml/rss-en-all","https://www.scmp.com/rss/91/feed/"];
const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">");
export function parseJusticeRss(xml, sourceCountry = null) {
  return normalizeNews(Array.from(xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi), ([,item])=>{
    const get = tag => decode(new RegExp("<"+tag+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+tag+">","i").exec(item)?.[1]?.trim() || "");
    const title=get("title"), url=get("link"), date=new Date(get("pubDate"));
    if (!/\b(trial|court|verdict|sentenc(?:e|ed|ing)|hearing|judge|jury)\b/i.test(title) && !/(?:procès|tribunal|assises|audience|condamnation|jugement)/iu.test(title) || !Number.isFinite(date.getTime())) return null;
    return {title,url,seendate:date.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z"),sourcecountry:sourceCountry};
  }).filter(Boolean));
}
export default async function handler(req,res) {
  if(req.method!=="GET") return res.status(405).json({error:"Méthode non autorisée"});
  const url=new URL("https://api.gdeltproject.org/api/v2/doc/doc");
  url.search=new URLSearchParams({query:'("criminal trial" OR "court verdict" OR "cour d assises")',mode:"artlist",format:"json",maxrecords:"50",sort:"datedesc",timespan:"7d"}).toString();
  const primary=async()=>{const r=await fetch(url,{signal:AbortSignal.timeout(8000),redirect:"error"});if(!r.ok)throw Error("GDELT HTTP "+r.status);const p=await r.json();return normalizeNews(p.articles);};
  const backup=async()=>{const results=await Promise.allSettled(feeds.map(async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(8000),redirect:"follow"});if(!r.ok)throw Error("RSS HTTP "+r.status);return parseJusticeRss(await r.text());}));return [...new Map(results.flatMap(r=>r.status==="fulfilled"?r.value:[]).map(a=>[a.url,a])).values()].sort((a,b)=>b.date.localeCompare(a.date));};
  const [p,b]=await Promise.allSettled([primary(),backup()]);
  const articles=[...new Map([...(p.status==="fulfilled"?p.value:[]),...(b.status==="fulfilled"?b.value:[])].map(a=>[a.url,a])).values()].sort((a,b)=>b.date.localeCompare(a.date));
  if(!articles.length){res.setHeader("Cache-Control","no-store");return res.status(503).json({error:"Fil temporairement indisponible"});}
  const provider=p.status==="fulfilled"&&p.value.length?"GDELT + RSS internationaux":"RSS internationaux";
  res.setHeader("Cache-Control","public, s-maxage=300, stale-while-revalidate=300");
  return res.status(200).json({articles,provider});
}
