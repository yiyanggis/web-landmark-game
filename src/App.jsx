import { useMusic } from "./hooks/useMusic";
import bannerImage from './landmarks-banner.png';
import { MapLibreGameMap } from "web-map-ui/maplibre";
import gameLog from "./game-log.json";
import { useTranslation } from "web-map-ui/i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import { levels } from "./constants/gameData.js";
import { recordScore, scores } from "./scores.js";
import { Banner, BaseDialog } from "web-map-ui";
import {
  GameAbout, formatTime, useTimer, useGameSounds, Timer, GuidedTray, useBeginnerGuide, FinishDialog, Fireworks, Leaderboard
} from "web-map-ui/game";
import { landmarkSvg } from "./constants/landmarkArt.js";
import LandmarkIcon from "./components/LandmarkIcon.jsx";

import GameSelection from "./components/GameSelection";
import RewardStars from "./components/RewardStars";
import BuildingGuide from "./components/BuildingGuide";
import { Construction, useConstruction } from "./components/Construction";
import { readRatings, saveBest, scoreChallenge, unlocked } from "./progression";
import { useBoard } from "./hooks/useBoard";
import "./styles/board.css";

function ResetMapIcon() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8a10 10 0 1 1 .2 8M3 3.5V8h4.5" />
      <circle cx="12" cy="12" r="6" strokeWidth="1.5" />
      <ellipse cx="12" cy="12" rx="2.5" ry="6" strokeWidth="1.3" />
      <path d="M6 12h12" strokeWidth="1.4" />
    </svg>
  );
}

const phoneLayout = "(max-width: 820px), (max-height: 540px)";

function GameSettings({ compact, open, title, onClose, children }) {
  if (!compact) return <aside id="game-panel" className="side" hidden={!open}>{children}</aside>;
  return (
    <BaseDialog open={open} title={title} className="landmark-layout settings-dialog"
      dismissOnBackdrop onClose={onClose}>
      <div className="side">{children}</div>
    </BaseDialog>
  );
}

const INTRO = "Drag each landmark to its city. Tap Map hint for a clue.";
const DIALOG_DELAY = 1600; // ms: let the fireworks play before the results pop up
const shuffle = (list) => list.slice().sort(() => Math.random() - 0.5);

function levelFromUrl(levels) {
  const id = new URLSearchParams(window.location.search).get("level");
  return Math.max(0, levels.findIndex(level => level.id === id));
}

function requestedChallenge() {
  return new URLSearchParams(window.location.search).get("mode") === "challenge";
}

function writeLevelUrl(id, challenge, push = false) {
  const url = new URL(window.location.href);
  if (challenge) url.searchParams.set("mode", "challenge");
  else url.searchParams.delete("mode");
  url.searchParams.set("level", id);
  if (url.href === window.location.href) return;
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
  const [ratings, setRatings] = useState(readRatings);
  const [challenge, setChallenge] = useState(() => requestedChallenge() && unlocked(levels, index, ratings));
  const scoreLevel = useMemo(() => challenge ? { ...level, id: level.id + "-challenge" } : level, [level, challenge]);
  const [choosing, setChoosing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [trayOpen, setTrayOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [compact, setCompact] = useState(() => !!window.matchMedia?.(phoneLayout).matches);
  const [panelOpen, setPanelOpen] = useState(() => !window.matchMedia?.("(max-width: 1024px)").matches);
  const boardRef = useRef(null);
  const attach = useBoard(level);
  const sounds = useGameSounds();
  const music = useMusic();
  const construction = useConstruction();
  useEffect(() => {
    const query = window.matchMedia?.(phoneLayout);
    const update = () => {
      setCompact(query.matches);
      setSettingsOpen(false);
    };
    query?.addEventListener?.("change", update);
    return () => query?.removeEventListener?.("change", update);
  }, []);
  useEffect(() => {
    if (!compact || construction.active || choosing || (!challenge && guide.asking)) return;
    const frame = requestAnimationFrame(() => boardRef.current?.scrollIntoView?.({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [compact, construction.active, choosing, challenge, guide.asking, level]);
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
    writeLevelUrl(level.id, challenge);
    return () => {
      clearTimeout(dialogTimer.current);
      clearTimeout(shakeTimer.current);
      cancelDrag.current?.();
    };
  }, []);

  useEffect(() => {
    function onPopState() {
      const selected = levelFromUrl(levels);
      if (selected !== index || requestedChallenge() !== challenge) selectLevel(selected, false, requestedChallenge());
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  });

  /* ---------- game flow ---------- */
  function begin() {
    if (started.current) return;
    writeLevelUrl(level.id, challenge);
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
    const stars = challenge ? scoreChallenge(missesNow, timeMs) : 0;
    if (stars) setRatings(saveBest(ratings, level.id, stars));
    setCelebrate(c => c + 1);
    showResults({
      stars, timeMs, time: formatTime(timeMs), misses: missesNow, canSave: true,
      message: "Enter a nickname to save your time on this device."
    });
  }

  function handleDrop(landmark, zone) {
    if (!zone || placedRef.current[landmark.id]) return;
    setSelected(null);
    if (zone === landmark.zoneId) {
      sounds.play(Object.keys(placedRef.current).length + 1 === landmarks.length ? "finish" : "match");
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
      sounds.play("miss");
      setMisses((m) => m + 1);
      setStatus({ key: "Not quite! Try a different location for {{item}}.", item: landmark.n });
      setShake(landmark.id);
      shakeTimer.current = setTimeout(() => setShake(null), 400);
    }
  }
  dropRef.current = handleDrop; // listeners below always call the latest version

  async function saveScore(name) {
    recordScore(scoreLevel, { name, timeMs: finish.timeMs, misses });
    setFinish((f) => ({ ...f, message: "Saved! Thanks, {{name}}.", savedName: name, canSave: false }));
    setBoardKey((k) => k + 1);
  }

  function reset() { selectLevel(index); }

  function selectLevel(i, push = true, mode = challenge) {
    const nextMode = mode && unlocked(levels, i, ratings);
    writeLevelUrl(levels[i].id, nextMode, push);
    setChallenge(nextMode);
    if (i !== index) construction.restart();
    sounds.stop();
    setChoosing(false);
    setSettingsOpen(false);
    setTrayOpen(true);
    setSelected(null);
    mapRef.current?.closeZoneHint();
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
  function pressZone(id) {
    if (!selected) return false;
    handleDrop(selected, id);
    return true;
  }

  function startDrag(ev, landmark) {
    if (ev.isPrimary === false || ev.button !== 0 || cancelDrag.current) return;
    mapRef.current?.closeZoneHint();
    ev.preventDefault();
    if (landmark.id !== hintId) setHintId(null);
    sounds.prepare();
    begin();
    let hot = null;
    const { pointerId, clientX, clientY } = ev;
    let tapping = ev.pointerType === "touch" || ev.pointerType === "pen";
    function pickUp(x, y) {
      tapping = false;
      setSelected(null);
      setGhost({ id: landmark.id, icon: landmark.icon, x, y });
    }
    if (!tapping) pickUp(clientX, clientY);

    const move = (e) => {
      if (e.pointerId !== pointerId) return;
      if (tapping) {
        if (Math.hypot(e.clientX - clientX, e.clientY - clientY) < 8) return;
        pickUp(e.clientX, e.clientY);
      }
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
      if (e.pointerId !== pointerId) return;
      cancel();
      if (e.type === "pointercancel") return;
      if (tapping && Math.hypot(e.clientX - clientX, e.clientY - clientY) < 8) {
        setSelected(current => current?.id === landmark.id ? null : landmark);
        setStatus(INTRO);
        return;
      }
      dropRef.current(landmark, mapRef.current.zoneAt(e.clientX, e.clientY));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  function toggleHint(id) {
    setSelected(null);
    const next = hintId === id ? null : id;
    setHintId(next);
    setStatus(INTRO);
  }

  function reopenResults() {
    setSettingsOpen(false);
    setDialogOpen(true);
  }

  const resultMessage = finish && <>
    {finish.stars > 0 && <span className="earned"><RewardStars stars={finish.stars} />
      {finish.stars === 3 && <LandmarkIcon id={level.bonus ? "arc" : landmarks[0].id} animated size={60} />}
    </span>}
    {t(finish.message, { name: finish.savedName })}
  </>;
  const feedback = status === INTRO
    ? t(INTRO)
    : t(status.key, { item: status.item && t(status.item), place: status.place && t(status.place) });

  const hinted = landmarks.find(a => a.id === hintId);
  const remaining = order.filter(a => !placed[a.id]);
  const trayItems = challenge ? remaining.map(card => ({ ...card, hint: null, desc: "" })) : remaining;
  const next = challenge && !unlocked(levels, index + 1, ratings)
    ? levels.find((item, i) => !ratings[item.id] && unlocked(levels, i, ratings))
    : levels[index + 1];

  return (
    <>
      <Banner image={bannerImage} title="Famous Landmarks" subtitle="Where in the world do these landmarks belong?" />

      {construction.active && <Construction {...construction} destination={level.name} />}
      <GameSelection open={choosing} ratings={ratings} play={selectLevel} close={() => setChoosing(false)} />
      <div className="game-summary">
        <nav className="game-switch">
          <button className="choose-game" onClick={() => setChoosing(true)}>{t("Choose a game")} <span aria-hidden="true">▾</span></button>
          <strong>{t(level.name)} · {t(challenge ? "Challenge" : "Learning")}</strong>
        </nav>
        <span className="score">{Object.keys(placed).length} / {landmarks.length} {t("placed")} · {t("{{n}} misses", { n: misses })}</span>
        <Timer ms={timer.ms} />
        <button className="game-setting" aria-label={t("Game setting")} title={t("Game setting")}
          aria-controls={compact ? undefined : "game-panel"} aria-haspopup={compact ? "dialog" : undefined}
          aria-expanded={compact ? undefined : panelOpen}
          onClick={() => compact ? setSettingsOpen(true) : setPanelOpen(open => !open)}>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M10 2h4l.5 2.5 2 .9 2.2-1.4 2.8 2.8-1.4 2.2.9 2 2 .5v3l-2.5.5-.9 2 1.4 2.2-2.8 2.8-2.2-1.4-2 .9-.5 2.5h-4L9 21.5l-2-.9L4.8 22 2 19.2 3.4 17l-.9-2L0 14.5v-3l2.5-.5.9-2L2 6.8 4.8 4 7 5.4l2-.9Z" transform="translate(1.65 .3) scale(.9)" />
            <circle cx="12" cy="12" r="3.5" />
          </svg>
        </button>
      </div>
      <div className="layout landmark-layout" data-open={!compact && panelOpen}>
        <main className="game">
          <div className="play-surface" ref={boardRef}>
            <div className="status" aria-live="polite" hidden={!selected && !hinted && status === INTRO}>
              {selected ? t("Tap a target for {{item}}.", {item:t(selected.n)}) :
                hinted && status === INTRO ? <span className="hint-message">{t(hinted.n)} · {t("Look inside the gold outline.")}</span> : feedback}
            </div>
            <div className="landmark-board">
              <MapLibreGameMap key={level.id} items={landmarks} renderSvg={landmarkSvg} targetLabel="Landmark targets"
                resetIcon={<ResetMapIcon />} addOverlay={attach} onMapProgress={construction.report}
                collapsed disableHints={challenge} onZonePress={pressZone}
                guideZone={guide.active && hinted?.zoneId} hint={hinted?.hint} level={level} ref={mapRef} placed={placed} />
              <div className="landmark-dock" data-open={trayOpen}>
                <button className="tray-toggle" aria-controls="landmark-tray" aria-expanded={trayOpen}
                  onClick={() => {
                    setSelected(null);
                    setTrayOpen(open => !open);
                  }}>
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
                    <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  {t(trayOpen ? "Hide tray" : "Show tray")}
                </button>
                <div id="landmark-tray" hidden={!trayOpen}>
                  <GuidedTray guide={challenge || construction.active || choosing ? { ...guide, asking:false } : guide}
                    key={gameId.current} items={trayItems} Icon={LandmarkIcon} label="landmarks" hintId={hintId}
                    arrowsOnly selectedId={selected?.id} hintSize={48} onHint={toggleHint}
                    draggingId={ghost?.id} shake={shake} onPointerDown={startDrag} />
                </div>
              </div>
            </div>
          </div>
        </main>
        <GameSettings compact={compact} open={compact ? settingsOpen : panelOpen}
          title={t("Game setting")} onClose={() => setSettingsOpen(false)}>
          <div className="side-actions">
            <button onClick={reset}>{t("Play again")}</button>
            {!challenge && !guide.active && remaining.length > 0 && <button onClick={() => {
              setSettingsOpen(false);
              setTrayOpen(true);
              setSelected(null);
              setHintId(null);
              setStatus(INTRO);
              guide.start();
            }}>{t("How to play")}</button>}
            <GameAbout game={gameLog} />
            <button aria-pressed={sounds.enabled} onClick={sounds.toggle}>{t(sounds.enabled ? "Sound on" : "Sound off")}</button>
            <button aria-pressed={music.enabled} onClick={music.toggle}>
              {t(music.enabled ? "Music on" : "Music off")}
            </button>
          </div>
          {finish && !dialogOpen && (
            <div className="finish">
              <p>{resultMessage}</p>
              <div className="row">
                {finish.canSave && <button onClick={reopenResults}>{t("Save my time")}</button>}
                <button onClick={reopenResults}>{t("Show results")}</button>
              </div>
            </div>
          )}
          <Leaderboard loadScores={scores} note="On this device" key={scoreLevel.id} level={scoreLevel} refreshKey={boardKey} />
        </GameSettings>
      </div>

      <BuildingGuide key={"guide-"+gameId.current} landmarks={landmarks} placed={placed} challenge={challenge} />
      <Fireworks runKey={celebrate} />
      {finish && (
        <FinishDialog title="All landmarks matched!"
          invitation={{ game:"landmarks", title:"Famous Landmarks", mapRef, level, challenge }}
          key={gameId.current}
          open={dialogOpen}
          time={finish.time}
          misses={finish.misses}
          message={resultMessage}
          canSave={finish.canSave}
          onSave={saveScore}
          onClose={() => setDialogOpen(false)}
          onPlayAgain={reset}
          nextLevel={next}
          onNext={() => selectLevel(levels.indexOf(next))}
        />
      )}

      {ghost && <div className="ghost" style={{ left: ghost.x, top: ghost.y, width: 72, height: 72 }}><LandmarkIcon id={ghost.icon} size={72} /></div>}
    </>
  );
}
