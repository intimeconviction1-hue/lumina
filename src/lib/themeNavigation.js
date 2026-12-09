import {key,workRegion} from "./culture.js";
export function matchesRegion(country,region){const parts=(Array.isArray(country)?country:String(country||"").split(/[,;/]+/)).map(x=>workRegion(x.trim())).filter(Boolean);return region==="Tous"|| (region==="Non classés"?!parts.length:parts.includes(region));}
export function changeThemeTags(tags,tag,attached){return attached?[...new Set([...(tags||[]),tag])]:(tags||[]).filter(t=>t!==tag);}
export function articleWork(article,works){const title=key(article.title.split(" : ")[0]);const matches=works.filter(w=>key(w.title)===title&&w.type===article.type);return matches.length===1?matches[0]:null;}
