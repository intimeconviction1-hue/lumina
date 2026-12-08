export const REGIONS = ["Tous", "France", "USA", "Europe hors France", "Asie", "Reste du monde", "Non classés"];
const europe = new Set("Albania|Andorra|Austria|Belarus|Belgium|Bosnia and Herzegovina|Bulgaria|Croatia|Cyprus|Czech Republic|Czechia|Denmark|Estonia|Finland|Germany|Greece|Hungary|Iceland|Ireland|Italy|Kosovo|Latvia|Liechtenstein|Lithuania|Luxembourg|Malta|Moldova|Monaco|Montenegro|Netherlands|North Macedonia|Macedonia|Norway|Poland|Portugal|Romania|Russia|San Marino|Serbia|Slovakia|Slovenia|Spain|Sweden|Switzerland|Ukraine|United Kingdom|Vatican City".split("|"));
const asia = new Set("Afghanistan|Armenia|Azerbaijan|Bahrain|Bangladesh|Bhutan|Brunei|Cambodia|China|Georgia|Hong Kong|India|Indonesia|Iran|Iraq|Israel|Japan|Jordan|Kazakhstan|Kuwait|Kyrgyzstan|Laos|Lebanon|Macau|Malaysia|Maldives|Mongolia|Myanmar|Nepal|North Korea|Oman|Pakistan|Palestine|Philippines|Qatar|Saudi Arabia|Singapore|South Korea|Sri Lanka|Syria|Taiwan|Tajikistan|Thailand|Timor-Leste|Turkey|Turkmenistan|United Arab Emirates|Uzbekistan|Vietnam|Yemen".split("|"));
export function regionFor(country) {
  if (country === "France") return "France";
  if (["United States", "United States of America", "USA"].includes(country)) return "USA";
  if (europe.has(country)) return "Europe hors France";
  if (asia.has(country)) return "Asie";
  return country ? "Reste du monde" : null;
}
// Conservative headline-only inference: explicit court/trial location, never publisher country.
const locations = [
  ["France", "France|Paris|Lyon|Marseille|Bordeaux|Toulouse|Nantes"],
  ["United States", "United States|USA|New York|Los Angeles|Chicago|Washington DC|Texas|Florida|California"],
  ["United Kingdom", "United Kingdom|London|Londres|England|Angleterre"],
  ["Germany", "Germany|Allemagne|Berlin"], ["Italy", "Italy|Italie|Rome"],
  ["Spain", "Spain|Espagne|Madrid"], ["Belgium", "Belgium|Belgique|Brussels|Bruxelles"],
  ["Japan", "Japan|Japon|Tokyo"], ["China", "China|Chine|Beijing|Pékin"],
  ["India", "India|Inde|New Delhi"], ["South Korea", "South Korea|Corée du Sud|Seoul|Séoul"],
  ["Brazil", "Brazil|Brésil|Brasilia"], ["Canada", "Canada|Toronto|Montréal|Ottawa"],
  ["Australia", "Australia|Australie|Sydney"], ["South Africa", "South Africa|Afrique du Sud"],
  ["Portugal","Portugal|Lisbon|Lisbonne"], ["Netherlands","Netherlands|Pays-Bas|Amsterdam"], ["Switzerland","Switzerland|Suisse|Geneva|Genève"], ["Poland","Poland|Pologne|Warsaw|Varsovie"], ["Ukraine","Ukraine|Kyiv|Kiev"], ["Sweden","Sweden|Suède|Stockholm"], ["Norway","Norway|Norvège|Oslo"], ["Greece","Greece|Grèce|Athens|Athènes"], ["Ireland","Ireland|Irlande|Dublin"], ["Pakistan","Pakistan|Islamabad"], ["Indonesia","Indonesia|Indonésie|Jakarta"], ["Thailand","Thailand|Thaïlande|Bangkok"], ["Singapore","Singapore|Singapour"], ["Vietnam","Vietnam|Hanoi"], ["Philippines","Philippines|Manila|Manille"], ["Israel","Israel|Israël|Tel Aviv"], ["Iran","Iran|Tehran|Téhéran"], ["Turkey","Turkey|Turquie|Ankara"], ["Mexico","Mexico|Mexique|Mexico City"], ["Argentina","Argentina|Argentine|Buenos Aires"], ["Chile","Chile|Chili|Santiago"], ["Colombia","Colombia|Colombie|Bogotá"], ["Egypt","Egypt|Égypte|Cairo|Le Caire"], ["Morocco","Morocco|Maroc|Rabat"], ["Tunisia","Tunisia|Tunisie|Tunis"], ["Algeria","Algeria|Algérie|Algiers|Alger"], ["Kenya","Kenya|Nairobi"], ["Nigeria","Nigeria|Nigéria|Abuja"], ["New Zealand","New Zealand|Nouvelle-Zélande|Wellington"]
];
export function trialCountry(title) {
  const matches = locations.filter(([, names]) => {
    const pattern = new RegExp("(?:trial|hearing|verdict|court|procès|audience|jugement|tribunal|cour d.assises)\\s+(?:in|at|en|au|aux|à|de|du)\\s+(?:" + names + ")(?![\\p{L}])", "iu");
    const prefix = new RegExp("(?:^|[^\\p{L}])(?:"+names+")(?:[’\u0027]s)?\\s+(?:criminal\\s+|district\\s+|high\\s+|supreme\\s+)?(?:court|tribunal)(?![\\p{L}])","iu");
    return pattern.test(title) || prefix.test(title);
  });
  return matches.length === 1 ? matches[0][0] : null;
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
    return [{title:a.title.trim(), url:key, source:url.hostname, country:trialCountry(a.title), sourceCountry:a.sourcecountry || null, region:regionFor(trialCountry(a.title)), date:new Date(date).toISOString()}];
  }).sort((a,b) => b.date.localeCompare(a.date));
}
export function filterNews(items, region) {
  return region === "Tous" ? items : items.filter(a => region === "Non classés" ? !a.region : a.region === region);
}
