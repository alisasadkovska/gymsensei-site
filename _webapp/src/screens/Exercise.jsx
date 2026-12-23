// Exercise page: looping demo video, difficulty and muscles, numbered steps.
import { useState } from "react";
import { useApp } from "../App.jsx";
import { hasVideo, muscleKey, posterURL, videoURL } from "../content.js";
import { BackBar } from "./Machine.jsx";
import { AskSensei } from "./Ask.jsx";

export default function ExerciseScreen() {
  const { t, exercises, route, byId } = useApp();
  const x = exercises[route.exercise];
  const [videoFailed, setVideoFailed] = useState(false);
  const fallback = byId[route.machine] ? `/${route.tab}/m/${encodeURIComponent(route.machine)}` : `/${route.tab}`;
  if (!x) return <div className="page"><BackBar t={t} fallback={fallback} /><div className="empty"><h3>404</h3></div></div>;
  const slug = route.exercise;
  const machine = byId[route.machine];
  document.title = `${x.n} · GymSensei`;

  return (
    <div className="page">
      <BackBar t={t} fallback={fallback} />
      <div className="stack">
        {hasVideo(slug) && !videoFailed ? (
          <video className="video" src={videoURL(slug)} poster={posterURL(slug)} autoPlay loop muted playsInline
                 onError={() => setVideoFailed(true)} />
        ) : (
          <div className="video" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface-high)" }}>
            {machine && posterURL(machine.poster)
              ? <img src={posterURL(machine.poster)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 16 }} />
              : <span className="muted">{t("detail.video.unavailable")}</span>}
          </div>
        )}
        <div className="stack-sm">
          <h1 className="machine-name" style={{ fontSize: 24 }}>{x.n}</h1>
          <div className="chips">
            <span className="chip">{t(`difficulty.${x.d.toLowerCase()}`)}</span>
            {x.p.map((m) => <span key={m} className="chip">{t(muscleKey(m))}</span>)}
          </div>
        </div>
        <AskSensei slug={slug} />
        {x.i.length > 0 && (
          <div className="card stack-sm">
            <h2 className="h2">{t("detail.steps")}</h2>
            <ol className="steps">
              {x.i.map((s, i) => <li key={i}><span className="n">{i + 1}</span><span>{s}</span></li>)}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
