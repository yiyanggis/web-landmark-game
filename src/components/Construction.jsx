import { useCallback, useEffect, useState } from "react";
import { BaseDialog } from "web-map-ui";
import { useTranslation } from "web-map-ui/i18n";
import "../styles/construction.css";

const initial = { active: true, stage: "start" };
const milestones = { start: 15, zones: 40, tiles: 72, base: 100, partial: 100 };

export function useConstruction() {
  const [state, setState] = useState(initial);
  const close = useCallback(() => setState(s => ({ ...s, active: false })), []);
  const report = useCallback(event => {
    const stage = event in milestones ? event : "tiles";
    setState(s => s.active && milestones[stage] > milestones[s.stage] ? { ...s, stage } : s);
  }, []);
  return { ...state, close, report, restart: () => setState(initial) };
}

export function Construction({ stage, close, destination }) {
  const { t } = useTranslation();
  const [percent, setPercent] = useState(0);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    const goal = milestones[stage];
    if (percent === 100) {
      const id = setTimeout(close, stage === "partial" ? 1300 : 350);
      return () => clearTimeout(id);
    }
    if (percent >= goal) return;
    const id = setTimeout(() => setPercent(n => Math.min(n + 5, goal)), 50);
    return () => clearTimeout(id);
  }, [stage, percent, close]);
  const label = percent === 100 ? (stage === "partial" ? "Some map tiles are missing." : "Ready to explore!")
    : slow ? "The map is still loading." : percent < 40 ? "Laying the foundations…" : "Building the skyline…";

  // Keep the lifting beam above the last completed floor, including tile-loading pauses.
  const floors = Math.floor(percent / 20);
  const lift = 100 - percent;
  return <BaseDialog open onClose={close} title={t(destination)} className="construction">
    <svg viewBox="0 0 400 194" aria-hidden="true">
      <circle cx="82" cy="54" r="32" fill="#ffe082" />
      <path fill="#fff" d="M18 68q0-16 19-13a18 18 0 0 1 35 0q22-2 21 13ZM301 73q0-18 22-14a21 21 0 0 1 41-3q19 0 19 17Z"/>
      <path fill="#74bed4" d="M0 184v-68h31v22h14V94h24v58h36v-33h40v65h94v-54h56v-26h38v32h15v-48h33v50h19v46Z"/>
      <g stroke="#844519" strokeWidth="2.4" strokeLinejoin="round" fill="#ffbd32">
        <path d="M273 184V33h17v151ZM221 28h111v11H150V28ZM172 28L282 5l41 23Z"/>
        <path d="M273 40l17 23-17 23 17 23-17 23 17 23-17 23" fill="none"/>
        <rect x="264" y="29" width="27" height="20" rx="4" fill="#165877"/>
        <path d="M270 35h14v8h-14" fill="#8cf4ef"/>
      </g>
      <path stroke="#28526b" strokeWidth="2" d={"M187 39V"+(40 + lift)}/>
      <g className="hoist" style={{transform:"translateY("+ lift +"px)"}}>
        <path stroke="#28526b" strokeWidth="2" d="M187 40l-32 12m32-12 32 12"/>
        <rect x="141" y="52" width="92" height="9" rx="3" fill="#fa8841"/>
      </g>

      {Array.from({length: floors}, (_, i) =>
        <g key={i} transform={"translate(134 "+(161-i*24)+")"}>
          <rect width="106" height="24" rx="2" fill="#165877"/>
          {[8,32,56,80].map(x => <rect key={x} x={x} y="4" width="17" height="16" rx="2" fill={(x+i)%3 ? "#93eced" : "#ffe382"}/>)}
          <path stroke="#ffb04a" strokeWidth="4" d="M-3 1H109"/>
        </g>)}
      <path stroke="#157869" strokeWidth="12" d="M0 188H400"/>
    </svg>
    <div className="build-status"><span role="status">{t(label)}</span> <b>{percent}%</b></div>
    <progress aria-label={t("Building the skyline…")} value={percent} max="100"/>
    {slow && percent < 100 && <button onClick={close}>{t("Continue")}</button>}
  </BaseDialog>;
}
