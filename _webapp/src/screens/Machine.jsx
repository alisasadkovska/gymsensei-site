// Machine page: poster, name, category, muscles, exercises (direct + alternatives).
import { useApp, back } from "../App.jsx";
import { muscleKey, musclesFor, nameOf, posterSlug } from "../content.js";
import { Heart, Icon, Thumb } from "../ui.jsx";
import { AskSensei } from "./Ask.jsx";

export function BackBar({ t, fallback, right }) {
  return (
    <div className="page-title">
      <button className="nav-back" onClick={() => back(fallback)}>
        <Icon name="back" size={20} /> {t("web.back")}
      </button>
      <span style={{ flex: 1 }} />
      {right}
    </div>
  );
}

export function ExerciseRow({ slug, href }) {
  const { t, exercises } = useApp();
  const x = exercises[slug];
  if (!x) return null;
  return (
    <a className="row row-card" href={href} style={{ color: "inherit" }}>
      <span style={{ color: "var(--accent)", display: "flex" }}><Icon name="play" size={28} /></span>
      <div className="grow">
        <div className="title">{x.n}</div>
        <div className="sub">{x.p.map((m) => t(muscleKey(m))).join(" · ")}</div>
      </div>
      <Icon name="chevron" size={16} className="chev" />
    </a>
  );
}

export default function MachineScreen() {
  const { t, lang, byId, exercises, route, favs, toggleFavorite } = useApp();
  const e = byId[route.machine];
  const fallback = `/${route.tab}`;
  if (!e) return <div className="page"><BackBar t={t} fallback={fallback} /><div className="empty"><h3>404</h3></div></div>;

  const id = e.equipment_id;
  const muscles = musclesFor(e, exercises);
  const base = `#/${route.tab}/m/${encodeURIComponent(id)}/e/`;
  document.title = `${nameOf(e, lang)} · GymSensei`;

  return (
    <div className="page">
      <BackBar t={t} fallback={fallback}
               right={<Heart on={favs.includes(id)} onToggle={() => toggleFavorite(id)} size={26}
                             label={t(favs.includes(id) ? "favorites.remove" : "favorites.add")} />} />
      <div className="stack">
        {posterSlug(e) && <Thumb equipment={e} className="hero" radius={16} />}
        <div>
          <h1 className="machine-name">{nameOf(e, lang)}</h1>
          <span className="chip chip-accent">{t(`category.${e.category}`)}</span>
        </div>
        <AskSensei machine={e} />
        {muscles.length > 0 && (
          <div className="card stack-sm">
            <h2 className="h2">{t("detail.muscles")}</h2>
            <div className="chips">{muscles.map((m) => <span key={m} className="chip">{t(muscleKey(m))}</span>)}</div>
          </div>
        )}
        {e.movekit.length > 0 && (
          <div className="stack-sm">
            <h2 className="h2">{t("detail.exercises")}</h2>
            {e.movekit.map((s) => <ExerciseRow key={s} slug={s} href={base + encodeURIComponent(s)} />)}
          </div>
        )}
        {e.movekit_fallback.length > 0 && (
          <div className="stack-sm">
            <h2 className="h2 muted">{t("detail.alternative")}</h2>
            {e.movekit_fallback.map((s) => <ExerciseRow key={s} slug={s} href={base + encodeURIComponent(s)} />)}
          </div>
        )}
        {!e.movekit.length && !e.movekit_fallback.length && (
          <div className="card muted">{t("detail.comingsoon")}</div>
        )}
      </div>
    </div>
  );
}
