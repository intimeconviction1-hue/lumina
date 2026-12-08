export const REGIONS = ["Tous", "France", "USA", "Europe hors France", "Asie", "Reste du monde"];
const europe = new Set("Albania|Andorra|Austria|Belarus|Belgium|Bosnia and Herzegovina|Bulgaria|Croatia|Cyprus|Czech Republic|Czechia|Denmark|Estonia|Finland|Germany|Greece|Hungary|Iceland|Ireland|Italy|Kosovo|Latvia|Liechtenstein|Lithuania|Luxembourg|Malta|Moldova|Monaco|Montenegro|Netherlands|North Macedonia|Macedonia|Norway|Poland|Portugal|Romania|Russia|San Marino|Serbia|Slovakia|Slovenia|Spain|Sweden|Switzerland|Ukraine|United Kingdom|Vatican City".split("|"));
const asia = new Set("Afghanistan|Armenia|Azerbaijan|Bahrain|Bangladesh|Bhutan|Brunei|Cambodia|China|Georgia|Hong Kong|India|Indonesia|Iran|Iraq|Israel|Japan|Jordan|Kazakhstan|Kuwait|Kyrgyzstan|Laos|Lebanon|Macau|Malaysia|Maldives|Mongolia|Myanmar|Nepal|North Korea|Oman|Pakistan|Palestine|Philippines|Qatar|Saudi Arabia|Singapore|South Korea|Sri Lanka|Syria|Taiwan|Tajikistan|Thailand|Timor-Leste|Turkey|Turkmenistan|United Arab Emirates|Uzbekistan|Vietnam|Yemen".split("|"));
export function regionFor(country) {
  if (country === "France") return "France";
  if (["United States", "United States of America", "USA"].includes(country)) return "USA";
  if (europe.has(country)) return "Europe hors France";
  if (asia.has(country)) return "Asie";
  return country ? "Reste du monde" : null;
}
export function normalizeNews(articles) {
  const seen = new Set();
  return (Array.isArray(articles) ? articles : []).flatMap(a => {
    if (!a || typeof a.title !== "string" || !a.title.trim() || typeof a.url !== "string") return [];
    let url;
    try { url = new URL(a.url); } catch { return []; }
    if (url.protocol !== "https:" && url.protocol !== "http:") return [];
    if (url.username || url.password) return [];
    url.hash = "";
    const key = url.href;
    const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(a.seendate || "");
    if (!m || seen.has(key)) return [];
    const date = Date.parse(m[1]+"-"+m[2]+"-"+m[3]+"T"+m[4]+":"+m[5]+":"+m[6]+"Z");
    if (!Number.isFinite(date)) return [];
    seen.add(key);
    return [{title:a.title.trim(), url:key, source:url.hostname, country:a.sourcecountry || null, region:regionFor(a.sourcecountry), date:new Date(date).toISOString()}];
  }).sort((a,b) => b.date.localeCompare(a.date));
}
export function filterNews(items, region) {
  return region === "Tous" ? items : items.filter(a => a.region === region);
}
