import CountryCorrection from "@/components/works/CountryCorrection";
import JusticeNews from "@/components/works/JusticeNews";
import { Scale, ChevronRight, Plus, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import WorksGrid from "@/components/works/WorksGrid";
import WorksLoadError from "@/components/works/WorksLoadError";
import { useWorks } from "@/hooks/useWorks";
import { useWorkMutations } from "@/hooks/useWorkMutations";
import { statusPatch } from "@/lib/statusActions";
import WorkFormModal from "@/components/works/WorkFormModal";
import { REGIONS } from "@/lib/justiceNews";
import { key } from "@/lib/culture";
import { matchesRegion, changeThemeTags, articleWork } from "@/lib/themeNavigation";
import { PROCES_JUSTICE_TAG, isProcesJustice } from "@/lib/thematiques";
const tabs=[["collection","Ma collection"],["actualites","Actualités culturelles"],["decouvrir","Découvrir"]];
const types=["Tous","film","série","livre","documentaire"];
export default function Thematiques({onEditWork,onDeleteWork}){
 const {data,isLoading,isError,isFetching,refetch}=useWorks();
 const {updateWork,update,create}=useWorkMutations();
 const [params,setParams]=useSearchParams();
 const tab=tabs.some(([id])=>id===params.get("onglet"))?params.get("onglet"):"collection";
 const region=REGIONS.includes(params.get("origine"))?params.get("origine"):"Tous";
 const type=types.includes(params.get("type"))?params.get("type"):"Tous";
 const [addType,setAddType]=useState(null),[search,setSearch]=useState(""),[query,setQuery]=useState(""),[notice,setNotice]=useState(null),[busy,setBusy]=useState(false),[filtersOpen,setFiltersOpen]=useState(false);
 const [countryTargets,setCountryTargets]=useState([]),[batch,setBatch]=useState(false),[selected,setSelected]=useState([]);
 const works=useMemo(()=>(data||[]).filter(isProcesJustice).sort((a,b)=>a.title.localeCompare(b.title,"fr")),[data]);
 const visible=works.filter(w=>matchesRegion(w.country,region)&&(type==="Tous"||w.type===type)&&key(w.title).includes(key(query)));
 const candidates=(data||[]).filter(w=>search.trim()&&key(w.title).includes(key(search))).slice(0,20);
 const href=(patch)=>{const p=new URLSearchParams(params);for(const [k,v] of Object.entries(patch))p.set(k,v);return "?"+p.toString();};
 const go=(patch)=>setParams(new URLSearchParams(href(patch).slice(1)));
 async function attach(w,attached){setBusy(true);try{await update.mutateAsync({id:w.id,patch:{tags:changeThemeTags(w.tags,PROCES_JUSTICE_TAG,attached)}});setNotice({work:w,attached});}catch{setNotice({error:true});}finally{setBusy(false);}}
 if(isError)return <WorksLoadError retry={refetch} retrying={isFetching}/>;
 return <section className="mx-auto max-w-6xl space-y-3 sm:space-y-5" aria-labelledby="theme-title">
 <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-2 text-sm"><Link to="/Thematiques" className="underline">Thématiques</Link><ChevronRight size={14}/><span>Procès / Justice</span></nav>
 <header className="rounded-2xl border p-4 sm:p-6" style={{background:"linear-gradient(135deg, var(--card-bg), var(--border-subtle))",boxShadow:"var(--shadow-sm)"}}><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 id="theme-title" className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-3xl"><Scale className="h-8 w-8 rounded-xl border p-1.5 sm:h-10 sm:w-10"/>Procès / Justice</h2><p role="status" className="mt-2 text-sm">{isLoading?"Chargement…":works.length+" œuvres dans ma collection"}</p></div><Link to={href({onglet:"decouvrir"})} className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 font-semibold"><Plus size={18}/> Ajouter ou rattacher</Link></div></header>
 <nav aria-label="Navigation de la thématique" className="grid grid-cols-3 gap-1 rounded-xl border p-1">{tabs.map(([id,label])=><Link key={id} to={href({onglet:id})} aria-current={tab===id?"page":undefined} className={"rounded-lg px-2 py-3 text-center text-xs sm:text-sm "+(tab===id?"bg-[#E56B3A]/10 font-bold ring-1 ring-[#E56B3A]":"border")}>{label}</Link>)}</nav>
 {notice&&<div role="status" className="rounded-xl border p-3">{notice.error?"Modification impossible. Réessayez.":<><strong>{notice.work.title}</strong> {notice.attached?"rattaché à Procès / Justice":"retiré de la thématique, conservé dans la bibliothèque"}. <Link className="underline" to={"/WorkDetail?id="+encodeURIComponent(notice.work.id)}>Voir la fiche</Link> · <button disabled={busy} className="min-h-11 underline" onClick={()=>attach(notice.work,!notice.attached)}>Annuler</button> · <Link className="underline" to={href({onglet:"collection",origine:"Tous",type:"Tous"})}>Ma collection</Link></>}</div>}
 {tab==="collection"&&<><label className="block text-sm">Rechercher dans ma collection<input className="block w-full rounded-xl border p-3" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <button type="button" className="flex min-h-11 w-full items-center justify-between rounded-xl border px-3 text-sm sm:hidden" aria-expanded={filtersOpen} aria-controls="theme-filters" onClick={()=>setFiltersOpen(v=>!v)}><span className="flex items-center gap-2"><SlidersHorizontal size={16}/> Filtres · {region} · {type}</span><span>{visible.length} {visible.length===1?"œuvre":"œuvres"}</span></button><div id="theme-filters" className={(filtersOpen?"block":"hidden")+" space-y-2 sm:block"}><div className="flex flex-wrap gap-2" aria-label="Types d’œuvres">{types.map(t=><Link key={t} to={href({type:t})} aria-current={type===t?"true":undefined} className={"rounded-lg border px-3 py-3 "+(type===t?"font-bold ring-1 ring-[#E56B3A] bg-[#E56B3A]/10":"")}>{t}</Link>)}</div>
 <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7" role="group" aria-label="Origine des œuvres">{REGIONS.map(r=><Link key={r} to={href({origine:r})} aria-current={region===r?"true":undefined} className={"flex min-h-14 flex-col items-start justify-between rounded-xl border p-2 text-xs sm:text-sm "+(region===r?"font-bold ring-1 ring-[#E56B3A] bg-[#E56B3A]/10":"")}><span>{r}</span><span className="text-lg font-semibold tabular-nums">{works.filter(w=>matchesRegion(w.country,r)).length}</span></Link>)}</div></div>
 <div className="flex flex-wrap gap-2"><button className="min-h-11 rounded-xl border px-3 text-sm" onClick={()=>{setBatch(!batch);setSelected([]);}}>{batch?"Quitter la sélection":"Reclasser plusieurs œuvres"}</button>{batch&&<><button className="min-h-11 underline" onClick={()=>setSelected(visible.map(w=>w.id))}>Sélectionner les résultats</button><button className="min-h-11 rounded-xl border px-3" disabled={!selected.length} onClick={()=>setCountryTargets(works.filter(w=>selected.includes(w.id)))}>Corriger {selected.length} œuvre(s)</button></>}</div>
 {!isLoading&&<WorksGrid renderWorkAction={w=><div className="flex flex-wrap items-center gap-1 px-1 text-xs"><button className="min-h-11 text-left underline" onClick={()=>setCountryTargets([w])} aria-label={"Corriger le classement : "+w.title}>{w.country||"Non classé"} · Modifier</button>{batch&&<label className="flex items-center gap-1 min-h-11"><input type="checkbox" checked={selected.includes(w.id)} onChange={e=>setSelected(s=>e.target.checked?[...s,w.id]:s.filter(id=>id!==w.id))}/> Sélectionner</label>}</div>} works={visible} resultScope={region+type+query} onEdit={onEditWork} onDelete={onDeleteWork} onToggleFavorite={w=>updateWork(w.id,{favorite:!w.favorite})} onStatusChange={(w,s)=>updateWork(w.id,statusPatch(w,s))} emptyMessage="Aucune œuvre dans cette sélection"/>}
 <details className="rounded-xl border p-4"><summary className="cursor-pointer font-medium">Gérer les rattachements</summary>{visible.map(w=><div key={w.id} className="flex flex-wrap items-center justify-between gap-2 border-b py-2"><Link to={"/WorkDetail?id="+encodeURIComponent(w.id)}>{w.title}</Link><button disabled={busy} className="min-h-11 underline" onClick={()=>attach(w,false)}>Retirer de la thématique</button></div>)}</details></>}
 {tab==="actualites"&&<JusticeNews works={data||[]} onDiscover={a=>{setSearch(a.title.split(" : ")[0]);go({onglet:"decouvrir"});}} matchWork={articleWork}/>}
 {tab==="decouvrir"&&<div className="space-y-4 rounded-2xl border p-4 sm:p-6"><h3 className="text-xl font-semibold">Ajouter ou rattacher une œuvre</h3><div className="flex flex-wrap gap-2">{["film","livre","série","documentaire"].map(t=><button key={t} className="min-h-11 rounded-xl border px-4" onClick={()=>setAddType(t)}>+ Ajouter un {t}</button>)}</div><label className="block">Rechercher une œuvre existante<input className="block w-full rounded-xl border p-3" value={search} onChange={e=>setSearch(e.target.value)}/></label>{candidates.map(w=><div key={w.id} className="flex flex-wrap items-center justify-between gap-2 border-b py-2"><Link to={"/WorkDetail?id="+encodeURIComponent(w.id)} className="underline">{w.title}</Link><button disabled={busy} className="min-h-11 rounded-lg border px-3" onClick={()=>attach(w,!isProcesJustice(w))}>{isProcesJustice(w)?"Déjà rattaché · Retirer":"Rattacher : "+w.title}</button></div>)}<a className="underline" href="https://www.senscritique.com/liste/coupable_ou_non_coupable/176872" target="_blank" rel="noreferrer">Liste d’origine sur SensCritique</a></div>}
 <CountryCorrection targets={countryTargets} onClose={()=>setCountryTargets([])} update={update} works={works}/>
 {addType&&<WorkFormModal open onClose={()=>setAddType(null)} initialType={addType} initialTag={PROCES_JUSTICE_TAG} onSave={async d=>{await create.mutateAsync(d);setAddType(null);go({onglet:"collection",origine:"Tous",type:"Tous"});}}/>}
 </section>;
}