import { normalizeNews } from "../src/lib/justiceNews.js";
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({error:"Méthode non autorisée"});
  const url = new URL("https://api.gdeltproject.org/api/v2/doc/doc");
  url.search = new URLSearchParams({query:'("criminal trial" OR "court verdict" OR "procès criminel" OR "cour d’assises" OR "court hearing")',mode:"artlist",format:"json",maxrecords:"75",sort:"datedesc",timespan:"7d"}).toString();
  try {
    const response = await fetch(url, {signal:AbortSignal.timeout(20000),redirect:"error"});
    if (!response.ok) throw new Error("Source indisponible");
    const payload = await response.json();
    if (!Array.isArray(payload.articles)) throw new Error("Réponse inattendue");
    res.setHeader("Cache-Control","public, s-maxage=300, stale-while-revalidate=300");
    return res.status(200).json({articles:normalizeNews(payload.articles)});
  } catch (error) {
    console.warn("Justice feed upstream failure", error.name, error.message);
    res.setHeader("Cache-Control","no-store");
    return res.status(503).json({error:"Fil temporairement indisponible"});
  }
}
