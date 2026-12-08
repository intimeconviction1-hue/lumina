import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { REGIONS, filterNews } from "@/lib/justiceNews";
export default function JusticeNews() {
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
  const items = filterNews(data?.articles || [],region);
  return <section aria-labelledby="justice-news-title" className="space-y-3 rounded-xl border p-4">
    <h3 id="justice-news-title" className="text-xl font-semibold">Fil d’actualité judiciaire</h3>
    <p className="text-sm">Source : {data?.provider || 'GDELT / RSS de secours'}. Lieu du procès estimé à partir du titre, uniquement si explicite. Les autres articles restent non classés. Dates de détection (GDELT) ou de publication (RSS), actualisation toutes les 5 minutes.</p>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Zone géographique">
      {REGIONS.map(r => <button key={r} type="button" aria-pressed={region===r} onClick={()=>setRegion(r)} className={"min-h-11 rounded-lg border px-3 text-sm "+(region===r?"font-bold ring-2 ring-current":"")}>{r}</button>)}
    </div>
    <button type="button" disabled={isFetching} onClick={()=>refetch()} className="min-h-11 underline">Actualiser</button>
    <p role="status" className="text-sm">{isLoading?"Chargement…":isError?"Fil temporairement indisponible. Réessayez.":items.length+" articles"}</p>
    <ul className="max-h-96 space-y-3 overflow-y-auto">{items.map(a=><li key={a.url} className="border-b pb-3">
      <a href={a.url} target="_blank" rel="noopener noreferrer" className="font-medium underline">{a.title}</a>
      <p className="text-xs">{a.source} · {a.country || "Lieu non confirmé"} · <time dateTime={a.date}>{new Date(a.date).toLocaleString("fr-FR")}</time></p>
    </li>)}</ul>
    {!isLoading && !isError && !items.length && <p>Aucun article dans cette zone pour le moment.</p>}
  </section>;
}
