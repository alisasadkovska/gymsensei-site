// Gyms: list, create, detail with equipment, add equipment, and the
// "Add to gym" button under scan results.
import { useState } from "react";
import { useApp, back } from "../App.jsx";
import { nameOf } from "../content.js";
import { gymName } from "../training.js";
import { Icon, Sheet, Thumb } from "../ui.jsx";
import { PageBar } from "./PlanParts.jsx";
import { ActionCard } from "./WorkoutParts.jsx";

function NameSheet({ title, action, initial = "", suggest, onSave, onClose }) {
  const { t } = useApp();
  const [name, setName] = useState(initial);
  const save = () => { if (name.trim()) { onSave(name); onClose(); } };
  return (
    <Sheet title={title} onClose={onClose} closeLabel={t("common.close")}>
      <form className="stack-sm" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <input className="field" autoFocus maxLength={60} value={name} onChange={(e) => setName(e.target.value)} aria-label={t("gym.name")} placeholder={t("gym.name.placeholder")} />
        {suggest && <div className="chips">{["home", "work", "main"].map((k) => <button type="button" key={k} className="pick" onClick={() => setName(t(`gym.suggest.${k}`))}>{t(`gym.suggest.${k}`)}</button>)}</div>}
        <button className="btn btn-primary" disabled={!name.trim()}>{action}</button>
      </form>
    </Sheet>
  );
}

function GymCard({ gym }) {
  const { t, byId, training, openPaywall } = useApp();
  const active = training.activeGym?.id === gym.id, locked = training.isLocked(gym);
  return (
    <div className={`card stack-sm ${active ? "active-card" : ""}`} style={locked ? { opacity: .6 } : null}>
      <a className="stack-sm" style={{ color: "inherit" }} href={locked ? undefined : `#/plans/gym/${gym.id}`} onClick={locked ? () => openPaywall() : undefined}>
        <div className="row" style={{ gap: 8 }}>
          <Icon name="dumbbell" size={18} style={{ color: active ? "var(--accent)" : "var(--text2)", flex: "none" }} />
          <span className="title ellipsis" style={{ fontWeight: 600 }}>{gymName(gym, t)}</span>
          {active && <span className="chip chip-accent" style={{ padding: "3px 7px", fontSize: 11, fontWeight: 800 }}>{t("gym.active")}</span>}
          <span className="grow" />
          <span className="caption muted">{t("gym.count", gym.equipmentIds.length)}</span>
        </div>
        {gym.equipmentIds.length > 0 && (
          <div className="thumb-strip">
            {gym.equipmentIds.slice(0, 8).map((id) => byId[id] && <Thumb key={id} equipment={byId[id]} style={{ width: 44, height: 44 }} radius={10} />)}
          </div>
        )}
      </a>
      {locked ? <button className="fold-btn" onClick={() => openPaywall()}>{t("gym.locked.unlock")}</button>
        : !active && <button className="fold-btn" style={{ alignSelf: "flex-start" }} onClick={() => training.makeActive(gym.id)}>{t("gym.makeActive")}</button>}
    </div>
  );
}

export function GymsSection() {
  const { t, user, requireSignIn, training, openPaywall } = useApp();
  const [create, setCreate] = useState(false);
  const start = () => (!user ? requireSignIn(() => setCreate(true), "web.signin.gym") : training.canCreateGym ? setCreate(true) : openPaywall());
  return (
    <>
      <ActionCard icon="plus" title={t("gym.create")} subtitle={t("gym.create.subtitle")} onClick={start} />
      {!training.gyms.length && <div className="card muted small">{t("gym.empty.subtitle")}</div>}
      {training.gyms.map((g) => <GymCard key={g.id} gym={g} />)}
      {create && <NameSheet title={t("gym.create")} action={t("gym.create.button")} suggest onClose={() => setCreate(false)}
                            onSave={(name) => { const g = training.createGym(name); location.hash = `#/plans/gym/${g.id}`; }} />}
    </>
  );
}

function EquipmentPicker({ gym, onClose }) {
  const { t, lang, equipment, training } = useApp();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState([]);
  const needle = q.trim().toLocaleLowerCase(lang);
  const list = equipment.filter((e) => !needle || nameOf(e, lang).toLocaleLowerCase(lang).includes(needle) || e.name.toLowerCase().includes(needle));
  return (
    <Sheet title={t("gym.add")} onClose={onClose} closeLabel={t("common.close")}>
      <label className="search" style={{ marginBottom: 12 }}>
        <Icon name="search" size={18} />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("library.search")} aria-label={t("library.search")} />
      </label>
      <div className="stack-sm">
        {list.map((e) => {
          const id = e.equipment_id, inGym = gym.equipmentIds.includes(id), on = picked.includes(id);
          return (
            <button key={id} className="row row-card" disabled={inGym} aria-pressed={on || inGym}
                    onClick={() => setPicked(on ? picked.filter((x) => x !== id) : [...picked, id])}>
              <Thumb equipment={e} style={{ width: 44, height: 44 }} radius={10} />
              <span className="grow title">{nameOf(e, lang)}</span>
              <Icon name={on || inGym ? "checkFill" : "circle"} size={24} style={{ color: on ? "var(--accent)" : "var(--text2)" }} />
            </button>
          );
        })}
      </div>
      {picked.length > 0 && (
        <div className="sheet-action">
          <button className="btn btn-primary" onClick={() => { training.addEquipment(picked, gym); onClose(); }}>{t("gym.addCount", picked.length)}</button>
        </div>
      )}
    </Sheet>
  );
}

export function GymDetailScreen({ id }) {
  const { t, lang, byId, training } = useApp();
  const [sheet, setSheet] = useState(null); // menu | add | rename | delete
  const gym = training.gyms.find((g) => g.id === id);
  if (!gym) return <div className="page"><PageBar title="" onBack={() => back("/plans")} />{training.loaded ? <div className="empty"><h3>404</h3></div> : <div className="spinner" />}</div>;
  const items = gym.equipmentIds.map((x) => byId[x]).filter(Boolean);
  const active = training.activeGym?.id === gym.id;
  const close = () => setSheet(null);
  return (
    <div className="page">
      <PageBar title={gymName(gym, t)} onBack={() => back("/plans")}
               right={<button className="icon-btn" onClick={() => setSheet("menu")} aria-label={t("web.gym.options")}><Icon name="more" /></button>} />
      {!items.length ? (
        <div className="empty">
          <Icon name="dumbbell" size={44} />
          <h3>{t("gym.noEquipment.title")}</h3>
          <div style={{ marginBottom: 20 }}>{t("gym.noEquipment.subtitle")}</div>
          <div className="stack-sm">
            <button className="btn btn-primary" onClick={() => setSheet("add")}><Icon name="plus" /> {t("gym.add")}</button>
            <a className="btn btn-secondary" href="#/scan"><Icon name="scan" /> {t("workout.scanMachine")}</a>
          </div>
        </div>
      ) : (
        <div className="stack-sm">
          <div className="row">
            <span className="small muted grow">{t("gym.count", items.length)}</span>
            <button className="fold-btn" onClick={() => setSheet("add")}><Icon name="plus" size={16} /> {t("gym.add")}</button>
          </div>
          {items.map((e) => (
            <div key={e.equipment_id} className="row row-card">
              <a className="row grow" style={{ color: "inherit", minWidth: 0 }} href={`#/plans/m/${encodeURIComponent(e.equipment_id)}`}>
                <Thumb equipment={e} style={{ width: 48, height: 48 }} radius={10} />
                <div className="grow"><div className="title">{nameOf(e, lang)}</div><div className="sub">{t(`category.${e.category}`)}</div></div>
              </a>
              <button className="icon-btn" onClick={() => training.removeEquipment(e.equipment_id, gym)} aria-label={`${t("gym.removeEquipment")}: ${nameOf(e, lang)}`} title={t("gym.removeEquipment")}><Icon name="x" size={16} /></button>
            </div>
          ))}
        </div>
      )}
      {sheet === "add" && <EquipmentPicker gym={gym} onClose={close} />}
      {sheet === "rename" && <NameSheet title={t("gym.rename")} action={t("web.save")} initial={gym.name} onSave={(n) => training.renameGym(gym, n)} onClose={close} />}
      {sheet === "menu" && (
        <Sheet title={gymName(gym, t)} onClose={close} closeLabel={t("common.close")}>
          <div className="stack-sm">
            {!active && <button className="btn btn-secondary" onClick={() => { training.makeActive(gym.id); close(); }}>{t("gym.makeActive")}</button>}
            <button className="btn btn-secondary" onClick={() => setSheet("rename")}>{t("gym.rename")}</button>
            <button className="btn btn-danger" onClick={() => setSheet("delete")}><Icon name="trash" size={18} /> {t("gym.delete")}</button>
          </div>
        </Sheet>
      )}
      {sheet === "delete" && (
        <Sheet onClose={close}>
          <div className="dialog">
            <h2>{t("gym.confirm.delete")}</h2>
            <div className="stack-sm" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={() => { training.deleteGym(gym); location.hash = "#/plans"; }}>{t("common.delete")}</button>
              <button className="btn btn-secondary" onClick={close}>{t("common.cancel")}</button>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}

/** "Add 2 to My gym", while the scan found something the gym doesn't have. */
export function AddToGym({ ids }) {
  const { t, user, training } = useApp();
  const missing = ids.filter((id) => !training.activeGym?.equipmentIds.includes(id));
  if (!user || !missing.length) return null;
  return (
    <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => training.addEquipment(missing)}>
      <Icon name="plusCircle" size={20} /> {t("scan.addToGym.count", missing.length, gymName(training.activeGym, t))}
    </button>
  );
}
