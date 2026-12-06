import { ExternalLink, Gamepad2 } from "lucide-react";

export default function Games() {
  return (
    <section className="mx-auto max-w-4xl space-y-6 py-4" style={{ color: "var(--text-primary)" }}>
      <h1 className="flex items-center gap-3 text-2xl font-bold"><Gamepad2 aria-hidden="true" className="h-7 w-7" /> Jeux</h1>
      <article className="rounded-2xl border p-6 sm:p-8" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="text-5xl">♞</span>
          <div><h2 className="text-xl font-bold">Échecs</h2><p style={{ color: "var(--text-secondary)" }}>Lichess · Jouer, apprendre et progresser</p></div>
        </div>
        <a href="https://lichess.org/" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#0B2545] px-5 py-3 font-semibold text-white hover:bg-[#17416c]">Jouer sur Lichess <ExternalLink aria-hidden="true" className="h-4 w-4" /><span className="sr-only"> (nouvel onglet)</span></a>
        <p className="mt-4 text-sm" style={{ color: "var(--text-secondary)" }}>Connectez-vous directement sur Lichess une première fois. Votre navigateur pourra conserver votre session pour les prochaines visites.</p>
      </article>
    </section>
  );
}
