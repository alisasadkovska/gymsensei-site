// Library tab: every machine by category, category filter, search, favourites
// (foldable), grid or list. The floor is shown as bodyweight cards by body part.
import { useMemo, useState } from "react";
import { useApp } from "../App.jsx";
import { CATEGORIES, nameOf } from "../content.js";
import { FLOOR } from "../cards.js";
import { Filters, Heart, Icon, Thumb } from "../ui.jsx";

const read = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

export default function LibraryScreen() {
  const { t, lang, equipment, cards, exercises, byId, favs, toggleFavorite } = useApp();
  const [query, setQuery] = useState("");
  const [favOnly, setFavOnly] = useState(false);
  // Kept for this visit, so going back from a machine shows the same list.
  const [category, setCategoryState] = useState(() => { try { return sessionStorage.getItem("library.category"); } catch { return null; } });
  const setCategory = (c) => {
    setCategoryState(c);
    try { c ? sessionStorage.setItem("library.category", c) : sessionStorage.removeItem("library.category"); } catch {}
    window.scrollTo(0, 0);
  };
  const [layout, setLayout] = useState(() => read("libraryLayout", "grid"));
  const [collapsed, setCollapsed] = useState(() => read("library.favoritesCollapsed", "0") === "1");

  const q = query.trim().toLocaleLowerCase(lang);
  const nameMatches = (e) => nameOf(e, lang).toLocaleLowerCase(lang).includes(q) || e.name.toLowerCase().includes(q);
  // Cards without a machine are also found by an exercise name, the bodyweight ones by "floor" or "mat".
  const matchesQuery = (e) => !q || nameMatches(e) || (e.card && (
    (e.category === "bodyweight" && byId[FLOOR] && nameMatches(byId[FLOOR]))
    || e.movekit.some((s) => exercises[s].n.toLocaleLowerCase(lang).includes(q))));
  const catalogue = useMemo(() => [...equipment.filter((e) => e.equipment_id !== FLOOR), ...cards], [equipment, cards]);
  const favEquipment = favs.map((id) => byId[id]).filter(Boolean);
  const items = (favOnly ? favEquipment : catalogue).filter(matchesQuery);
  const groups = useMemo(() => CATEGORIES
    .map((c) => [c, items.filter((e) => e.category === c)])
    .filter(([, list]) => list.length), [items]);
  // A search with nothing in the picked category shows every category's results.
  const shown = groups.some(([c]) => c === category) ? category : null;
  const visible = shown ? groups.filter(([c]) => c === shown) : groups;
  const showFavSection = !q && !favOnly && !shown && favEquipment.length > 0;

  const toggleLayout = () => { const n = layout === "grid" ? "list" : "grid"; setLayout(n); write("libraryLayout", n); };
  const toggleFold = () => { setCollapsed(!collapsed); write("library.favoritesCollapsed", collapsed ? "0" : "1"); };

  const render = (list) => layout === "grid" ? (
    <div className="grid">
      {list.map((e) => (
        <a key={e.equipment_id} className="tile" href={`#/library/m/${encodeURIComponent(e.equipment_id)}`}>
          <Thumb equipment={e} radius={0} />
          <div className="name">{nameOf(e, lang)}</div>
          <Heart className="heart" on={favs.includes(e.equipment_id)} size={18}
                 onToggle={() => toggleFavorite(e.equipment_id)}
                 label={t(favs.includes(e.equipment_id) ? "favorites.remove" : "favorites.add")} />
        </a>
      ))}
    </div>
  ) : (
    <div className="stack-sm">
      {list.map((e) => (
        <a key={e.equipment_id} className="row row-card" href={`#/library/m/${encodeURIComponent(e.equipment_id)}`} style={{ color: "inherit" }}>
          <Thumb equipment={e} style={{ width: 48, height: 48 }} radius={10} />
          <div className="grow title">{nameOf(e, lang)}</div>
          <Heart on={favs.includes(e.equipment_id)} size={20} onToggle={() => toggleFavorite(e.equipment_id)}
                 label={t(favs.includes(e.equipment_id) ? "favorites.remove" : "favorites.add")} />
        </a>
      ))}
    </div>
  );

  return (
    <div className="page">
      <div className="page-title">
        <h1>{t("tab.library")}</h1>
        <button className={`icon-btn ${favOnly ? "on" : ""}`} onClick={() => setFavOnly(!favOnly)}
                aria-pressed={favOnly} aria-label={t("favorites.filter")}>
          <Icon name="heart" fill={favOnly} />
        </button>
        <button className="icon-btn" onClick={toggleLayout} aria-label={t(layout === "grid" ? "library.view.list" : "library.view.grid")}>
          <Icon name={layout === "grid" ? "list" : "grid"} />
        </button>
      </div>
      <label className="search">
        <Icon name="search" size={18} />
        <span className="sr">{t("library.search")}</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("library.search")} />
      </label>

      {groups.length > 1 && (
        <Filters row label={t("tab.library")} allLabel={t("bodypart.all")} selected={shown} onSelect={setCategory}
                 filters={groups.map(([c, list]) => [c, t(`category.${c}`), list.length])} />
      )}

      {showFavSection && (
        <>
          <div className="cat-header fav">
            <span>{t("favorites.title")} ({favEquipment.length})</span>
            <button className="fold-btn" onClick={toggleFold} aria-expanded={!collapsed}>
              {t(collapsed ? "library.favorites.show" : "library.favorites.hide")}
              <Icon name="chevron" size={14} style={{ transform: `rotate(${collapsed ? 90 : -90}deg)`, transition: "transform .2s" }} />
            </button>
          </div>
          {!collapsed && render(favEquipment)}
        </>
      )}

      {favOnly && favEquipment.length === 0 ? (
        <div className="empty">
          <Icon name="heart" size={40} />
          <h3>{t("favorites.empty.title")}</h3>
          <div>{t("favorites.empty.subtitle")}</div>
        </div>
      ) : visible.map(([c, list]) => (
        <section key={c}>
          <div className="cat-header">{t(`category.${c}`)}</div>
          {render(list)}
        </section>
      ))}
    </div>
  );
}
