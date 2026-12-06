import { paletteText } from "@/lib/palette";
import React, { useState, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, LayoutGrid, Clock, Eye, Sun, Moon, Clapperboard, Calendar, Bookmark, Trash2, PlayCircle, BookOpen, BookCheck, ShieldAlert, BookImage, Tags, Users, X, Gift, Gamepad2, Scale } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useWorks } from "@/hooks/useWorks";
import { worksApi } from "@/api/works";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const navItems = [
  { label: "Accueil", icon: Home, path: "/", exact: true },
  { label: "Bibliothèque", icon: LayoutGrid, path: "/AllWorks" },
  { label: "Thématiques", icon: Scale, path: "/Thematiques" },
  { label: "Études de personnes", icon: Users, path: "/PersonStudies" },
  { label: "Envie de voir",  icon: Bookmark,  path: "/WantToWatch",                        color: "#EC4899" },
  { label: "Envie de lire", icon: BookOpen,  path: "/AllWorks?status=Envie+de+lire",       color: "#8B5CF6" },
  { label: "En cours",   icon: Clock,    path: "/AllWorks?status=En+cours",        color: "#D4AF37" },
  { label: "Vus",        icon: Eye,       path: "/AllWorks?status=Visionn%C3%A9",   color: "#2AA6A0" },
  { label: "Lus",        icon: BookCheck, path: "/AllWorks?status=Lu",              color: "#22C55E" },
  { label: "Pas sorti",  icon: Calendar,  path: "/AllWorks?status=Pas+sorti",       color: "#6366F1" },
  { label: "Audit",      icon: ShieldAlert, path: "/Audit",                            color: "#E56B3A" },
  { label: "Enrichissement", icon: BookImage, path: "/Enrichissement",                  color: "#6366F1" },
  { label: "Tags",       icon: Tags,      path: "/TagsManager",                     color: "#8B5CF6" },
  { label: "Cadeaux", icon: Gift, path: "/Gifts" },
  { label: "Jeux", icon: Gamepad2, path: "/Games" },
];

const TOP_GENRES = ["juifs", "polar", "procès", "cinéma", "biopic", "histoire"];
const GENRE_COLORS = ["#8B5CF6", "#0B2545", "#D4AF37", "#2AA6A0", "#EC4899", "#6366F1"];

export default function Sidebar({ currentPage, darkMode, onToggleDark, onNavigate }) {
  const navigate = useNavigate();
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);

  const { data: works = [] } = useWorks();

  // Top genres calculés dynamiquement (ordre de priorité), mémoïsés sur la liste.
  const { genreCounts, topGenres } = useMemo(() => {
    const counts = {};
    works.forEach(w => (w.genre || []).forEach(g => { counts[g] = (counts[g] || 0) + 1; }));
    const top = TOP_GENRES
      .filter(g => counts[g] > 0)
      .concat(
        Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .map(([g]) => g)
          .filter(g => !TOP_GENRES.includes(g))
      )
      .slice(0, 6);
    return { genreCounts: counts, topGenres: top };
  }, [works]);

  const queryClient = useQueryClient();
  const handleDeleteAccount = async () => {
    await worksApi.list("-created_date", 500).then(async (works) => {
      await Promise.all(works.map(w => worksApi.remove(w.id)));
    });
    queryClient.invalidateQueries({ queryKey: ["works"] });
  };
  const { pathname, search } = useLocation();
  const currentParams = new URLSearchParams(search);

  const isActive = (item) => {
    const [path, query] = item.path.split("?");
    if (pathname !== path) return false;
    const status = new URLSearchParams(query).get("status");
    return path !== "/AllWorks" || (status ? currentParams.get("status") === status : !search);
  };

  return (
    <aside
      className="flex min-h-0 flex-col h-full"
      style={{
        width: onNavigate ? "100%" : "var(--sidebar-width)",
        backgroundColor: "var(--surface)",
        borderRight: "1px solid var(--border)",
      }}
    >
      {/* Logo */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "#0B2545" }}
          >
            <Clapperboard className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-bold tracking-tight leading-none" style={{ color: "var(--text-primary)" }}>
              Ma Culture
            </p>
            <p className="text-[10px] mt-0.5 font-medium" style={{ color: "var(--text-muted)" }}>Bibliothèque personnelle</p>
          </div>
          {/* Fermer (mobile only) — toujours visible depuis l'intérieur du tiroir, contrairement au bouton du Header qu'il peut recouvrir. */}
          {onNavigate && (
            <button
              onClick={onNavigate}
              className="lg:hidden flex-shrink-0 w-11 h-11 rounded-[10px] flex items-center justify-center"
              style={{ color: "var(--text-secondary)", backgroundColor: "var(--bg)", border: "1px solid var(--border)" }}
              aria-label="Fermer le menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Tout le contenu ci-dessous défile ensemble (une seule zone de scroll) — sinon le bas
          (mode sombre, supprimer le compte) devient inatteignable quand le contenu dépasse l'écran.
          min-h-0 est nécessaire : sans ça, un enfant flex refuse de rétrécir sous sa taille naturelle. */}
      <div className="flex-1 overflow-y-auto overscroll-contain min-h-0">
      {/* Nav label */}
      <div className="px-5 mb-1.5">
        <span className="text-[9.5px] font-bold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
          Navigation
        </span>
      </div>

      {/* Navigation */}
      <nav className="px-3 space-y-0.5 mb-2">
        {navItems.map((item) => {
          const active = isActive(item);
          const accentColor = item.color || "#0B2545";
          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className="flex items-center gap-2.5 min-h-11 px-3 py-2.5 rounded-[11px] text-[13px] font-medium transition-all"
              style={{
                backgroundColor: active ? `${accentColor}12` : "transparent",
                color: active ? paletteText(accentColor) : "var(--text-secondary)",
                fontWeight: active ? "600" : "500",
                userSelect: "none",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <span
                className="w-6 h-6 rounded-[8px] flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: active ? `${accentColor}18` : "transparent" }}
              >
                <item.icon className="w-3.5 h-3.5" style={{ strokeWidth: 1.8, color: active ? paletteText(accentColor) : undefined }} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Genres populaires */}
      {topGenres.length > 0 && (
        <div className="px-3 pb-3">
          <div className="px-3 mb-1.5">
            <span className="text-[9.5px] font-bold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
              Genres populaires
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 px-3 pb-1">
            {topGenres.map((g, i) => {
              const color = GENRE_COLORS[i % GENRE_COLORS.length];
              return (
                <button
                  key={g}
                  onClick={() => { navigate(`/AllWorks?genre=${encodeURIComponent(g)}`); onNavigate?.(); }}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium capitalize transition-all hover:opacity-80"
                  style={{ backgroundColor: `${color}12`, color: paletteText(color), border: `1px solid ${color}30` }}
                >
                  {g}
                  <span className="ml-1 text-[10px] opacity-60">{genreCounts[g]}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Navigation par type */}
      <div className="px-3 pb-3">
        <div className="px-3 mb-1.5">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
            Par type
          </span>
        </div>
        {[
          { label: "Films",    emoji: "🎬", type: "film",         color: "#0B2545" },
          { label: "Livres",   emoji: "📚", type: "livre",        color: "#6366F1" },
          { label: "Séries",   emoji: "📺", type: "série",        color: "#D4AF37" },
          { label: "Docs",     emoji: "🎙️", type: "documentaire", color: "#2AA6A0" },
        ].map(({ label, emoji, type, color }) => (
          <a
            key={type}
            href={`/AllWorks?type=${encodeURIComponent(type)}`}
            onClick={e => {
              e.preventDefault();
              navigate(`/AllWorks?type=${encodeURIComponent(type)}`);
              onNavigate?.();
            }}
            className="sidebar-type-link mb-0.5 flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 py-2 text-[12.5px] font-medium transition-colors"
            style={{
              "--shortcut-ink": paletteText(color),
              "--shortcut-border": type === "film" ? "var(--film-button-border, transparent)" : undefined,
              "--shortcut-bg": type === "film" ? "var(--film-button-bg, transparent)" : undefined,
              "--shortcut-color": type === "film" ? paletteText(color) : undefined,
            }}
          >
            <span className="text-[15px] w-5 text-center leading-none">{emoji}</span>
            {label}
          </a>
        ))}
      </div>

      {/* Liens externes : YouTube et Akadem */}
      <div className="px-3 pb-2">
        <div className="px-3 mb-1.5">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.14em]" style={{ color: "var(--text-muted)" }}>
            Externe
          </span>
        </div>
        <a
          href="https://www.youtube.com/playlist?list=WL"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-[11px] text-[13px] font-medium transition-all hover:opacity-90"
          style={{
            backgroundColor: "rgba(255,0,0,0.07)",
            color: paletteText("#CC2200"),
            userSelect: "none",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <span
            className="w-6 h-6 rounded-[8px] flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "rgba(255,0,0,0.1)" }}
          >
            <PlayCircle className="w-3.5 h-3.5" style={{ color: paletteText("#CC2200"), strokeWidth: 1.8 }} />
          </span>
          YouTube — À regarder
        </a>
        <a
          href="https://akadem.org/search?searchQuery=les+cinq+livres"
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className="flex items-center gap-2.5 px-3 py-2.5 mt-1 rounded-[11px] text-[13px] font-medium transition-all hover:opacity-90"
          style={{
            backgroundColor: "rgba(99,102,241,0.07)",
            color: "var(--text-secondary)",
            userSelect: "none",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <span
            className="w-6 h-6 rounded-[8px] flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: "rgba(99,102,241,0.1)" }}
          >
            <BookOpen className="w-3.5 h-3.5" style={{ color: paletteText("#6366F1"), strokeWidth: 1.8 }} />
          </span>
          Akadem — Les cinq livres
        </a>
      </div>

      {/* Footer */}
      <div className="px-3 pb-4 space-y-2">
        <div
          className="px-3 py-3 rounded-[12px]"
          style={{ backgroundColor: "var(--bg)" }}
        >
          <button
            onClick={onToggleDark}
            className="flex items-center gap-2.5 w-full text-[12.5px] font-medium transition-opacity hover:opacity-75"
            style={{ color: "var(--text-secondary)", userSelect: "none" }}
          >
            <span
              className="w-6 h-6 rounded-[8px] flex items-center justify-center"
              style={{ backgroundColor: "var(--border)" }}
            >
              {darkMode
                ? <Sun className="w-3 h-3" style={{ color: paletteText("#D4AF37") }} />
                : <Moon className="w-3 h-3" />
              }
            </span>
            {darkMode ? "Mode clair" : "Mode sombre"}
          </button>
        </div>

        <button
          onClick={() => setShowDeleteAccount(true)}
          className="flex items-center gap-2 px-3 py-2.5 w-full rounded-[11px] text-[12px] font-medium transition-all hover:bg-red-500/15"
          style={{ color: paletteText("#EF4444"), userSelect: "none" }}
        >
          <Trash2 className="w-3.5 h-3.5" />
          Supprimer mon compte
        </button>
      </div>
      </div>

      <AlertDialog open={showDeleteAccount} onOpenChange={setShowDeleteAccount}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer votre compte ?</AlertDialogTitle>
            <AlertDialogDescription>
              Toutes vos œuvres et données seront définitivement supprimées. Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAccount} className="bg-red-600 hover:bg-red-700">
              Supprimer définitivement
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
}
