import JusticeNews from "@/components/works/JusticeNews";
import { Scale } from "lucide-react";
import { useMemo, useState } from "react";
import WorksGrid from "@/components/works/WorksGrid";
import WorksLoadError from "@/components/works/WorksLoadError";
import { useWorks } from "@/hooks/useWorks";
import { useWorkMutations } from "@/hooks/useWorkMutations";
import { statusPatch } from "@/lib/statusActions";
import WorkFormModal from "@/components/works/WorkFormModal";
import { REGIONS } from "@/lib/justiceNews";
import { workRegion, key } from "@/lib/culture";
import { PROCES_JUSTICE_TAG, isProcesJustice } from "@/lib/thematiques";

export default function Thematiques({ onEditWork, onDeleteWork }) {
  const { data, isLoading, isError, isFetching, refetch } = useWorks();
  const { updateWork, create } = useWorkMutations();
  const [addType,setAddType]=useState(null);
  const [region,setRegion]=useState("Tous");
  const [search,setSearch]=useState("");
  const works = useMemo(() => (data || []).filter(isProcesJustice)
    .sort((a, b) => a.title.localeCompare(b.title, "fr")), [data]);

  const visible=works.filter(w=>region==="Tous"||(region==="Non classés"?!workRegion(w.country):workRegion(w.country)===region));
  const candidates=(data||[]).filter(w=>!isProcesJustice(w)&&["film","livre"].includes(w.type)&&search.trim()&&key(w.title).includes(key(search))).slice(0,10);
  if (isError) return <WorksLoadError retry={refetch} retrying={isFetching} />;

  return (
    <section className="mx-auto max-w-6xl space-y-5" aria-labelledby="theme-title">
      <header className="space-y-2">
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>Thématiques</h1>
        <h2 id="theme-title" className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
          <Scale className="h-8 w-8 shrink-0 rounded-lg border p-1 sm:h-10 sm:w-10" aria-hidden="true" /> Procès / Justice
        </h2>
        <p className="text-sm" role="status" style={{ color: "var(--text-secondary)" }}>
          {isLoading ? "Chargement…" : `${works.length} œuvre${works.length === 1 ? "" : "s"}`}
        </p>
        <a className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
          href="https://www.senscritique.com/liste/coupable_ou_non_coupable/176872"
          target="_blank" rel="noreferrer">Liste d’origine sur SensCritique</a>
      </header>
      <div className="flex flex-wrap gap-2">{["film","livre"].map(type=><button key={type} type="button" className="min-h-11 rounded-lg border px-4" onClick={()=>setAddType(type)}>+ Ajouter un {type}</button>)}</div>
      <label className="block">Rechercher une œuvre existante<input className="block w-full rounded-lg border p-2" value={search} onChange={e=>setSearch(e.target.value)} /></label>
      {candidates.map(w=><button key={w.id} className="block min-h-11 underline" onClick={()=>updateWork(w.id,{tags:[...new Set([...(w.tags||[]),PROCES_JUSTICE_TAG])]})}>Rattacher : {w.title}</button>)}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Origine des œuvres">{REGIONS.map(r=><button key={r} aria-pressed={region===r} className="min-h-11 rounded-lg border px-3" onClick={()=>setRegion(r)}>{r}</button>)}</div>
      {addType && <WorkFormModal open onClose={()=>setAddType(null)} initialType={addType} initialTag={PROCES_JUSTICE_TAG} onSave={async data=>{await create.mutateAsync(data);setAddType(null);}} />}
      <JusticeNews />
      {!isLoading && (
        <WorksGrid
          works={visible}
          onEdit={onEditWork}
          onDelete={onDeleteWork}
          onToggleFavorite={work => updateWork(work.id, { favorite: !work.favorite })}
          onStatusChange={(work, status) => updateWork(work.id, statusPatch(work, status))}
          emptyMessage="Aucun film dans cette thématique"
        />
      )}
    </section>
  );
}
