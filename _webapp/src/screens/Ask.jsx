// Ask Sensei: the card on machine and exercise pages, and its chat. The server
// owns the limit (3 free questions); chats stay in this browser.
import { useEffect, useRef, useState } from "react";
import { useApp } from "../App.jsx";
import { askSensei, FREE_ASKS, loadChat, saveChat } from "../ai.js";
import { APP_STORE_URL, PAYMENTS_ENABLED } from "../config.js";
import { muscleKey, musclesFor, nameOf } from "../content.js";
import { catalogueId } from "../cards.js";
import { Icon, Sheet, Thumb, themedImg } from "../ui.jsx";
import { ExerciseThumb } from "./WorkoutParts.jsx";

/** `machine` = equipment object, or `slug` = exercise. */
export function AskSensei({ machine, slug }) {
  const { t, user, userDoc, isPro, requireSignIn } = useApp();
  const [open, setOpen] = useState(false);
  const left = Math.max(0, FREE_ASKS - (userDoc?.askFreeUsed ?? 0));
  return (
    <>
      <button className="card row ask-card" onClick={() => (user ? setOpen(true) : requireSignIn(() => setOpen(true), "web.signin.ask"))}>
        <span className="ask-mark"><img src={themedImg("sensei-mark")} alt="" width="34" height="34" /></span>
        <span className="grow">
          <span className="title" style={{ display: "block", fontSize: 17, fontWeight: 700 }}>{t("ask.title")}</span>
          <span className="sub" style={{ display: "block" }}>{t("ask.button.subtitle")}</span>
        </span>
        {!isPro && left > 0 && <span className="chip chip-accent">{t("ask.badge.try")}</span>}
      </button>
      {open && <Chat machine={machine} slug={slug} left={left} onClose={() => setOpen(false)} />}
    </>
  );
}

function Chat({ machine, slug, left, onClose }) {
  const { t, lang, user, isPro, exercises, openPaywall } = useApp();
  const key = slug ? `exercise:${slug}` : `equipment:${machine.equipment_id}`;
  const title = slug ? exercises[slug].n : nameOf(machine, lang);
  const muscles = (slug ? exercises[slug].p : musclesFor(machine, exercises)).map((m) => t(muscleKey(m))).join(", ");
  const [messages, setMessages] = useState(() => loadChat(user.uid, key));
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState(null);
  const failed = useRef(null);
  const endRef = useRef(null);
  const canAsk = isPro || left > 0;
  useEffect(() => saveChat(user.uid, key, messages), [messages, key, user.uid]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [messages, sending, problem]);

  const send = async (raw) => {
    const question = raw.trim();
    if (question.length < 2 || sending) return;
    // On a retry the question is already the last bubble: keep it out of the history.
    const retry = failed.current === question && messages.at(-1)?.role === "user";
    const previous = retry ? messages.slice(0, -1) : messages;
    if (!retry) setMessages([...messages, { role: "user", text: question }]);
    setDraft(""); setProblem(null); setSending(true);
    const r = await askSensei({
      question, language: lang,
      history: previous.slice(-8).map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text })),
      context: { muscles, ...(slug ? { exerciseName: exercises[slug].n } : { equipmentId: catalogueId(machine), equipmentName: machine.name }) },
    });
    setSending(false);
    if (r.answer) { failed.current = null; setMessages([...previous, { role: "user", text: question }, { role: "sensei", text: r.answer }]); }
    else { failed.current = question; setProblem(r.problem); }
  };

  return (
    <Sheet title={t("ask.title")} onClose={onClose} closeLabel={t("common.close")}>
      <div className="chat">
        <div className="card row" style={{ background: "var(--surface-high)", border: 0, padding: 12 }}>
          {slug ? <ExerciseThumb slug={slug} size={48} /> : <Thumb equipment={machine} style={{ width: 48, height: 48 }} radius={10} />}
          <div className="grow"><div className="title">{title}</div><div className="sub">{muscles}</div></div>
          {messages.length > 0 && !sending && (
            <button className="fold-btn" onClick={() => { if (confirm(t("ask.clear.confirm"))) { setMessages([]); setProblem(null); failed.current = null; } }}>{t("ask.clear")}</button>
          )}
        </div>
        {!messages.length && (
          <div className="dialog" style={{ padding: 0 }}>
            <p>{t("ask.intro", title)}</p>
            <div className="chips" style={{ justifyContent: "center" }}>
              {["setup", "mistakes", "sets", "alternative"].map((s) => (
                <button key={s} className="pick" disabled={!canAsk || sending} onClick={() => send(t(`ask.suggest.${s}`))}>{t(`ask.suggest.${s}`)}</button>
              ))}
            </div>
            <p className="caption" style={{ marginBottom: 0 }}>{t("ask.privacy")}</p>
          </div>
        )}
        <div className="stack-sm" aria-live="polite">
          {messages.map((m, i) => <div key={i} className={`bubble ${m.role}`}>{m.text}</div>)}
          {sending && <div className="bubble sensei typing" aria-label={t("ask.typing")}><i /><i /><i /></div>}
        </div>
        {problem === "failed" && (
          <div className="row" style={{ justifyContent: "center" }}>
            <span className="small muted">{t("ask.error")}</span>
            <button className="fold-btn" onClick={() => send(failed.current)}>{t("ask.retry")}</button>
          </div>
        )}
        {problem === "dailyLimit" && <div className="small muted" style={{ textAlign: "center" }}>{t("ask.dailyLimit")}</div>}
        {(!canAsk || problem === "freeUsedUp") && !sending && (
          <div className="card stack-sm" style={{ background: "var(--surface-high)", border: 0 }}>
            <h2 className="h2">{t("ask.free.none.title")}</h2>
            <div className="small muted">{t(PAYMENTS_ENABLED ? "ask.free.none.subtitle" : "web.ask.none")}</div>
            {PAYMENTS_ENABLED
              ? <button className="btn btn-primary" onClick={() => openPaywall()}>{t("gym.locked.unlock")}</button>
              : <a className="btn btn-primary" href={APP_STORE_URL} target="_blank" rel="noopener"><Icon name="phone" size={18} /> {t("web.app.iphone")}</a>}
          </div>
        )}
        <span ref={endRef} />
      </div>
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
        {!isPro && <div className="caption muted">{t("ask.free.left", left)}</div>}
        <div className="row" style={{ gap: 8 }}>
          <input className="field" value={draft} maxLength={500} disabled={!canAsk} onChange={(e) => setDraft(e.target.value)}
                 placeholder={t("ask.placeholder")} aria-label={t("ask.placeholder")} enterKeyHint="send" />
          <button className="send" disabled={!canAsk || sending || draft.trim().length < 2} aria-label={t("ask.send")}><Icon name="arrowUp" size={20} /></button>
        </div>
        <div className="caption muted">{t("ask.disclaimer")}</div>
      </form>
    </Sheet>
  );
}
