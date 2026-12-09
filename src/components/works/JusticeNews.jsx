import { Link } from "react-router-dom";
import { searchCulture } from "@/lib/culture";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { REGIONS, filterNews } from "@/lib/justiceNews";
export default function JusticeNews({works=[],onDiscover,matchWork}) {
  const [search,setSearch]=useState("");
  const [type,setType]=useState("Tous");
  const [region,setRegion] = useState("Tous");
  const {data,isLoading,isError,isFetching,refetch} = useQuery({
    queryKey:["justice-news"],
    queryFn:async ({signal}) => {
      const r = await fetch("/api/works?mode=justice-news",{signal});
      if (!r.ok) throw new Error("Fil indisponible");
      return await r.json();
    },
    staleTime:300000,refetchInterval:300000,retry:1
  });
  const items = searchCulture(filterNews(data?.articles || [],region).filter(a=>type==="Tous"||a.type===type),search);
  return <section aria-labelledby="justice-news-title" className="space-y-3 rounded-xl border p-4">
    <h3 id="justice-news-title" className="text-xl font-semibold">Actualité culturelle : Procès / Justice</h3>
    <p className="text-sm">Source : {data?.provider || 'GDELT / RSS de secours'}. Films, séries, livres et documentaires. Origine indiquée uniquement si explicitement identifiable dans le titre. Sinon : non classés. Dates de détection (GDELT) ou de publication (RSS), actualisation toutes les 5 minutes.</p>
    <label className="block text-sm">Rechercher une œuvre dans le fil<input className="block w-full rounded-lg border p-2" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Titre du film ou du livre" /></label>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Zone géographique">
      {REGIONS.map(r => <button key={r} type="button" aria-pressed={region===r} onClick={()=>setRegion(r)} className={"min-h-11 rounded-lg border px-3 text-sm "+(region===r?"font-bold ring-2 ring-current":"")}>{r}</button>)}
    </div>
    <div className="flex flex-wrap gap-2">{["Tous","film","série","livre","documentaire"].map(t=><button key={t} aria-pressed={type===t} className="min-h-11 rounded-lg border px-3" onClick={()=>setType(t)}>{t}</button>)}</div>
    <button type="button" disabled={isFetching} onClick={()=>refetch()} className="min-h-11 underline">Actualiser</button>
    <p role="status" className="text-sm">{isLoading?"Chargement…":isError?"Fil temporairement indisponible. Réessayez.":items.length+" articles"}</p>
    <ul className="max-h-96 space-y-3 overflow-y-auto">{items.map(a=><li key={a.url} className="border-b pb-3">
      <a href={a.url} target="_blank" rel="noopener noreferrer" className="font-medium underline">{a.title}</a>
      <div className="flex flex-wrap gap-3 py-2">{matchWork?.(a,works)?<Link className="underline" to={"/WorkDetail?id="+encodeURIComponent(matchWork(a,works).id)}>Voir la fiche</Link>:<button className="min-h-11 underline" onClick={()=>onDiscover?.(a)}>Rechercher ou ajouter cette œuvre</button>}</div><p className="text-xs">{a.source} · {a.country || "Origine non confirmée"} · <time dateTime={a.date}>{new Date(a.date).toLocaleString("fr-FR")}</time></p>
    </li>)}</ul>
    {!isLoading && !isError && !items.length && <p>Aucun article dans cette zone pour le moment.</p>}
  </section>;
}
