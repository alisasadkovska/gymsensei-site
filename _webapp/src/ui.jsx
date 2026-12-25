// Shared pieces: icons, background, thumbnails, heart, sheet.
import { useEffect, useRef, useState } from "react";
import { posterSlug, posterURL } from "./content.js";

const paths = {
  scan: <><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3.2"/></>,
  grid: <><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></>,
  plans: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h3"/></>,
  person: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.2a6.5 6.5 0 0 1 11 0"/></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>,
  chevron: <path d="m9 6 6 6-6 6"/>,
  back: <path d="m15 6-6 6 6 6"/>,
  x: <path d="M6 6l12 12M18 6 6 18"/>,
  photo: <><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-5 4 4 3-3 4 4"/></>,
  play: <><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M10 8.5v7l5.5-3.5z" fill="var(--surface)" stroke="none"/></>,
  search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></>,
  hand: <path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 5 15.5l-1-3a1.5 1.5 0 0 1 2.7-1.2L8 13"/>,
  doc: <><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
  logout: <><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10"/></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></>,
  noStore: <><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M8 20h8M12 16v4M3 3l18 18"/></>,
  gear: <><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></>,
  dumbbell: <path d="M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12"/>,
  camera: <><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></>,
  crown: <path d="m4 8 4 4 4-6 4 6 4-4-2 10H6z"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  plusCircle: <><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>,
  history: <><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3 4v4h4M12 7.5V12l3 2"/></>,
  timer: <><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5"/></>,
  more: <><circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/></>,
  circle: <circle cx="12" cy="12" r="9"/>,
  checkFill: <><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="m7.5 12.5 3 3 6-6.5" stroke="var(--surface)" strokeWidth="2.4"/></>,
  chevronDown: <path d="m6 9 6 6 6-6"/>,
  pause: <><rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/></>,
  resume: <path d="M8 5.5v13l10.5-6.5z"/>,
  wand: <><path d="m4 20 11-11M13.5 7.5l3 3"/><path d="M18 3v4M16 5h4M8 4v3M6.5 5.5h3M19 14v3M17.5 15.5h3"/></>,
  photoPerson: <><rect x="3.5" y="4" width="17" height="16" rx="2.5"/><circle cx="12" cy="10" r="2.5"/><path d="M7.5 17c.7-2.4 2.400-3.500 4.500-3.500s3.800 1.100 4.500 3.500"/></>,
  swap: <><path d="M4 9a8 8 0 0 1 14-2.500L20 9M20 4v5h-5"/><path d="M20 15a8 8 0 0 1-14 2.500L4 15M4 20v-5h5"/></>,
  speaker: <><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></>,
  speakerOff: <><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/></>,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6"/>,
  check: <path d="m5 12.500 4.500 4.500L19 7.500"/>,
  skip: <path d="M6 6v12l9-6zM18 6v12"/>,
  forward: <path d="M4 6v12l8-6zM12 6v12l8-6z"/>,
};

export function Icon({ name, size = 22, fill = false, stroke = 2, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"}
         stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
         aria-hidden="true" {...rest}>
      {paths[name]}
    </svg>
  );
}

/** SenseiBackground: ember glows, a weight stack and one cable curve. */
export function SenseiBackground() {
  return (
    <div className="sensei-bg" aria-hidden="true">
      <div className="glow g1" />
      <div className="glow g2" />
      <svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="cable" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0" />
            <stop offset=".5" stopColor="var(--accent)" stopOpacity=".22" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g transform="translate(64 272) rotate(-6)" fill="var(--text)" opacity=".035">
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x="-66" y={-98 + i * 16} width="132" height="10" rx="2" opacity={1 - i * 0.06} />
          ))}
        </g>
        <path d="M410 120 C 260 260, 300 520, -10 760" fill="none" stroke="url(#cable)" strokeWidth="1.25" />
      </svg>
    </div>
  );
}

/** Machine poster, or the category glyph when there's no poster. */
export function Thumb({ equipment, className = "", style, radius = 12 }) {
  const [failed, setFailed] = useState(false);
  const url = posterURL(posterSlug(equipment));
  return (
    <div className={`thumb ${className}`} style={{ borderRadius: radius, ...style }}>
      <Icon name="dumbbell" size={26} />
      {url && !failed && <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
}

export function Heart({ on, onToggle, className = "icon-btn", size = 22, label }) {
  return (
    <button className={`${className} ${on ? "on" : ""}`} aria-pressed={on} aria-label={label}
            onClick={(e) => { e.stopPropagation(); e.preventDefault(); onToggle(); }}>
      <Icon name="heart" size={size} fill={on} />
    </button>
  );
}

export function Sheet({ title, onClose, children, closeLabel = "Close" }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        {title !== undefined && (
          <div className="sheet-title">
            <h2>{title}</h2>
            {onClose && <button className="icon-btn" onClick={onClose} aria-label={closeLabel}><Icon name="x" size={18} /></button>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function Spinner() { return <div className="spinner" role="progressbar" />; }

/** Dark/light asset from public/img. */
export function themedImg(name) {
  const dark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
  return `${import.meta.env.BASE_URL}img/${name}-${dark ? "dark" : "light"}.png`;
}

/** "All 103 · Machines 28 · …". filters: [[id, label, count]…]; selected null = all.
 *  `row`: one scrolling line that stays under the top edge. */
export function Filters({ filters, selected, onSelect, allLabel, label, row = false }) {
  const ref = useRef(null);
  // Bring the picked chip into view without moving the page.
  useEffect(() => {
    const box = ref.current, chip = box?.querySelector("[aria-pressed=true]");
    if (row && chip) box.scrollTo({ left: chip.offsetLeft - (box.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }, [selected, row]);
  const chip = (id, text, count) => (
    <button key={id ?? "all"} className={`filter ${selected === id ? "on" : ""}`} aria-pressed={selected === id} onClick={() => onSelect(id)}>
      {text} <span>{count}</span>
    </button>
  );
  return (
    <div ref={ref} className={row ? "filters filter-row" : "filters"} role="group" aria-label={label}>
      {chip(null, allLabel, filters.reduce((a, [, , n]) => a + n, 0))}
      {filters.map(([id, text, n]) => chip(id, text, n))}
    </div>
  );
}
