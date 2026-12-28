import bannerImage from './landmarks-banner.png';
import { MapLibreGameMap } from "web-map-ui/maplibre";
import gameLog from "./game-log.json";
import { useTranslation } from "web-map-ui/i18n";
import { useEffect, useRef, useState } from "react";
import { levels } from "./constants/gameData.js";
import { recordScore, scores } from "./scores.js";
import { Banner } from "web-map-ui";
import {
  GameAbout, formatTime, useTimer, LevelNav, Timer, GuidedTray, useBeginnerGuide, FinishDialog, Fireworks, Leaderboard
} from "web-map-ui/game";
import { landmarkSvg } from "./constants/landmarkArt.js";
import LandmarkIcon from "./components/LandmarkIcon.jsx";

const INTRO = "Drag each landmark to its city. Tap Map hint for a clue.";
const DIALOG_DELAY = 1600; // ms: let the fireworks play before the results pop up
const shuffle = (list) => list.slice().sort(() => Math.random() - 0.5);

function levelFromUrl(levels) {
  const id = new URLSearchParams(window.location.search).get("level");
  return Math.max(0, levels.findIndex(level => level.id === id));
}

function writeLevelUrl(id, push = false) {
  const url = new URL(window.location.href);
  if (url.searchParams.get("level") === id) return;
  url.searchParams.set("level", id);
  if (push) window.history.pushState(null, "", url);
  else window.history.replaceState(window.history.state, "", url);
}

export default function App() {
  const { t } = useTranslation();
  const guide = useBeginnerGuide("landmarks");
  const mapRef = useRef(null);
  const timer = useTimer();

  const [index, setIndex] = useState(() => levelFromUrl(levels));
  const level = levels[index];
  const { landmarks } = level;
  const cancelDrag = useRef(null);
  const shakeTimer = useRef(null);
  const [order, setOrder] = useState(() => shuffle(landmarks));
  const [placed, setPlaced] = useState({});     // landmark id -> placed landmark
  const [misses, setMisses] = useState(0);
  const [hintId, setHintId] = useState(null);
  const [status, setStatus] = useState(INTRO);
  const [ghost, setGhost] = useState(null);     // landmark being dragged: { id, icon, x, y }
  const [shake, setShake] = useState(null);
  const [finish, setFinish] = useState(null);   // { time, misses, message, canSave, id }
  const [dialogOpen, setDialogOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(0);  // changes to fire the fireworks
  const [boardKey, setBoardKey] = useState(0);

  const started = useRef(false);
  const placedRef = useRef(placed);
  placedRef.current = placed;
  const dropRef = useRef(null);
  const gameId = useRef(0);                     // resets the tray on each new game
  const dialogTimer = useRef(null);

  useEffect(() => {
    writeLevelUrl(levels[levelFromUrl(levels)].id);
    return () => {
      clearTimeout(dialogTimer.current);
      clearTimeout(shakeTimer.current);
      cancelDrag.current?.();
    };
  }, []);

  useEffect(() => {
    function onPopState() {
      const selected = levelFromUrl(levels);
      if (selected !== index) selectLevel(selected, false);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  });

  /* ---------- game flow ---------- */
  function begin() {
    if (started.current) return;
    writeLevelUrl(level.id);
    started.current = true;
    timer.start();
  }

  function showResults(result) {
    setFinish(result);
    clearTimeout(dialogTimer.current);
    dialogTimer.current = setTimeout(() => setDialogOpen(true), DIALOG_DELAY);
  }

  function finishGame(missesNow) {
    const timeMs = timer.stop();
    setCelebrate(c => c + 1);
    showResults({
      timeMs, time: formatTime(timeMs), misses: missesNow, canSave: true,
      message: "Enter a nickname to save your time on this device."
    });
  }

  function handleDrop(landmark, zone) {
    if (!zone || placedRef.current[landmark.id]) return;
    if (zone === landmark.zoneId) {
      const next = { ...placedRef.current, [landmark.id]: landmark };
      placedRef.current = next;
      guide.stop();
      setPlaced(next);
      if (hintId === landmark.id) setHintId(null);
      if (Object.keys(next).length === landmarks.length) {
        setStatus({ key: "All landmarks matched!" });
        finishGame(misses);
      } else {
        setStatus({ key: "Correct! {{item}} matches {{place}}.", item: landmark.n, place: level.zones[zone].l });
      }
    } else {
      setMisses((m) => m + 1);
      setStatus({ key: "Not quite! Try a different location for {{item}}.", item: landmark.n });
      setShake(landmark.id);
      shakeTimer.current = setTimeout(() => setShake(null), 400);
    }
  }
  dropRef.current = handleDrop; // listeners below always call the latest version

  async function saveScore(name) {
    recordScore(level, { name, timeMs: finish.timeMs, misses });
    setFinish((f) => ({ ...f, message: "Saved! Thanks, {{name}}.", savedName: name, canSave: false }));
    setBoardKey((k) => k + 1);
  }

  function reset() { selectLevel(index); }

  function selectLevel(i, push = true) {
    writeLevelUrl(levels[i].id, push && i !== index);
    guide.stop();
    cancelDrag.current?.();
    clearTimeout(shakeTimer.current);
    setShake(null);
    setIndex(i);
    gameId.current++;
    clearTimeout(dialogTimer.current);
    timer.reset();
    started.current = false;
    setOrder(shuffle(levels[i].landmarks));
    setHintId(null);
    setPlaced({});
    setMisses(0);
    setStatus(INTRO);
    setFinish(null);
    setDialogOpen(false);
    setCelebrate(0);
    setBoardKey((k) => k + 1);
  }

  /* ---------- dragging ---------- */
  function startDrag(ev, landmark) {
    if (cancelDrag.current) return;
    mapRef.current?.closeZoneHint();
    ev.preventDefault();
    if (landmark.id !== hintId) setHintId(null);
    begin();
    let hot = null;
    setGhost({ id: landmark.id, icon: landmark.icon, x: ev.clientX, y: ev.clientY });

    const move = (e) => {
      setGhost((g) => g && { ...g, x: e.clientX, y: e.clientY });
      const h = mapRef.current.zoneAt(e.clientX, e.clientY);
      if (h !== hot) { hot = h; mapRef.current.setHot(h); }
    };
    const cancel = () => {
      cancelDrag.current = null;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setGhost(null);
      mapRef.current?.setHot(null);
    };
    cancelDrag.current = cancel;
    const up = (e) => {
      cancel();
      if (e.type === "pointercancel") return;
      dropRef.current(landmark, mapRef.current.zoneAt(e.clientX, e.clientY));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  function toggleHint(id) {
    const next = hintId === id ? null : id;
    setHintId(next);
    setStatus(INTRO);
  }

  const resultMessage = finish && t(finish.message, { name: finish.savedName });
  const feedback = status === INTRO
    ? t(INTRO)
    : t(status.key, { item: status.item && t(status.item), place: status.place && t(status.place) });

  const hinted = landmarks.find(a => a.id === hintId);
  const remaining = order.filter((a) => !placed[a.id]);

  return (
    <>
      <Banner image={bannerImage} title="Famous Landmarks" subtitle="Where in the world do these landmarks belong?" />

      <div className="layout">
        {/* Left, 2/3: the map and the landmarks to place */}
        <main className="game">
          <LevelNav levels={levels} index={index} onSelect={selectLevel} />
          <div className="status" aria-live="polite">
            {hinted && status === INTRO ? <span className="hint-message"><strong>{t(hinted.n)}</strong> &middot; {t("Look inside the gold outline.")}</span> : feedback}
            {status === INTRO && !hinted && <> {t("Tap a zone for a clue.")}</>}
          </div>
          <MapLibreGameMap items={landmarks} renderSvg={landmarkSvg} targetLabel="Landmark targets" collapsed
            guideZone={guide.active && hinted?.zoneId}
            hint={hinted?.hint} level={level} ref={mapRef} placed={placed} />
          <GuidedTray guide={guide} key={gameId.current} items={remaining} Icon={LandmarkIcon} label="landmarks" hintId={hintId}
            onHint={toggleHint} draggingId={ghost && ghost.id} shake={shake} onPointerDown={startDrag} />
        </main>

        {/* Right, 1/3: controls, timer, results */}
        <aside className="side">
          <div className="side-actions">
            <span className="score">{Object.keys(placed).length} / {landmarks.length} {t("placed")} &middot; {t("{{n}} misses", { n: misses })}</span>
            <button onClick={reset}>{t("Play again")}</button>
            {!guide.active && remaining.length > 0 && <button onClick={() => {
              setHintId(null);
              setStatus(INTRO);
              guide.start();
            }}>{t("How to play")}</button>}
            <GameAbout game={gameLog} />
          </div>
          <Timer ms={timer.ms} />
          {finish && !dialogOpen && (
            <div className="finish">
              <p>{resultMessage}</p>
              <div className="row">
                {finish.canSave && <button onClick={() => setDialogOpen(true)}>{t("Save my time")}</button>}
                <button onClick={() => setDialogOpen(true)}>{t("Show results")}</button>
              </div>
            </div>
          )}
          <Leaderboard loadScores={scores} note="On this device" key={level.id} level={level} refreshKey={boardKey} />
        </aside>
      </div>

      <Fireworks runKey={celebrate} />
      {finish && (
        <FinishDialog title="All landmarks matched!"
          key={gameId.current}
          open={dialogOpen}
          time={finish.time}
          misses={finish.misses}
          message={resultMessage}
          canSave={finish.canSave}
          onSave={saveScore}
          onClose={() => setDialogOpen(false)}
          onPlayAgain={reset}
          nextLevel={levels[index + 1]}
          onNext={() => selectLevel(index + 1)}
        />
      )}

      {ghost && <div className="ghost" style={{ left: ghost.x, top: ghost.y, width: 72, height: 72 }}><LandmarkIcon id={ghost.icon} size={72} /></div>}
    </>
  );
}
