import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Construction, useConstruction } from "../src/components/Construction";
import App from "../src/App";
import { levels } from "../src/constants/gameData";
import { facts } from "../src/constants/facts";
import { readRatings, scoreChallenge, unlocked } from "../src/progression";

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  history.replaceState({}, "", "/");
});

vi.mock("web-map-ui", async original => ({ ...await original(), Banner: () => null }));
vi.mock("web-map-ui/game", async original => ({
  ...await original(), useBeginnerGuide: () => ({ stop() {} }),
  useGameSounds: () => ({ prepare() {}, play() {}, stop() {} }),
  Leaderboard: () => null, Fireworks: () => null
}));
vi.mock("web-map-ui/maplibre", async () => ({
  MapLibreGameMap: (await import("react")).forwardRef(({level, onZonePress, disableHints}, ref) =>
    <div data-testid="board" data-challenge={disableHints}>
      {Object.keys(level.zones).map(id => <button key={id} data-testid={id} onClick={() => onZonePress(id)}>{id}</button>)}
    </div>)
}));

const click = name => fireEvent.click(screen.getByRole("button", {name}));
function start(search = "") {
  history.replaceState({}, "", "/" + search);
  const view = render(<App />);
  expect(screen.getByRole("progressbar")).toBeVisible();
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", {name:"Close"}));
  return view.container;
}

test("Learning offers every region, hints, a collapsible tray and a fact browser", () => {
  const root = start();
  click("Hide tray");
  expect(root.querySelector("#landmark-tray")).not.toBeVisible();
  click("Show tray");
  expect(root.querySelector(".region-hint")).toBeVisible();
  click("Duck guide");
  expect(screen.getByText(facts.liberty)).toBeVisible();
  click(/Next fact/);
  expect(screen.getByText(facts.eiffel)).toBeVisible();
  click("Choose a game");
  for (const level of levels) expect(screen.getByRole("button",{name:level.name+" · Learning"})).toBeEnabled();
  expect(screen.queryByText(/Daily challenge/i)).toBeNull();
  click("Asia · Learning");
  expect(location.search).toBe("?level=asia");
});

test("no hints in Challenge, touch placement unlocks the next region", async () => {
  const data = new Map();
  vi.stubGlobal("localStorage", { getItem:k=>data.get(k), setItem:(k,v)=>data.set(k,v) });
  const root = start("?level=europe&mode=challenge");
  expect(root.querySelector(".region-hint, .clue")).toBeNull();
  expect(screen.getByTestId("board")).toHaveAttribute("data-challenge","true");
  click("Duck guide");
  expect(screen.getByText(/Match a landmark/)).toBeVisible();
  for (const card of levels[1].landmarks) {
    const touch = {pointerType:"touch",pointerId:3,isPrimary:true,button:0};
    fireEvent.pointerDown(screen.getByText(card.n, {selector:".name"}).closest(".chip"),touch);
    fireEvent.pointerUp(window,touch);
    fireEvent.click(screen.getByTestId(card.zoneId));
  }
  expect(readRatings().europe).toBe(3);
  click("Choose a game");
  expect(screen.getByRole("button",{name:"North America · Challenge"})).toBeEnabled();
  expect(screen.getByRole("button",{name:"Africa · Challenge"})).toBeDisabled();

});

test("locked URLs fall back to learning and bonus requires every standard win", () => {
  start("?level=pairs&mode=challenge");
  expect(screen.getByTestId("board")).toHaveAttribute("data-challenge","false");
  expect(location.search).toBe("?level=pairs");
  const stars = Object.fromEntries(levels.filter(l=>!l.bonus).map(l=>[l.id,1]));
  expect(unlocked(levels,levels.length-1,stars)).toBe(true);
  expect(scoreChallenge(0,60000)).toBe(3);
  expect(scoreChallenge(1,60001)).toBe(1);
});
test("mobile settings open above the board and dismiss on backdrop click", () => {
  vi.stubGlobal("matchMedia", () => ({ matches:true, addEventListener() {}, removeEventListener() {} }));
  const root = start();
  expect(root.querySelector("#game-panel")).toBeNull();
  click("Game setting");
  const dialog = screen.getByRole("dialog", { name:"Game setting" });
  expect(within(dialog).getByText("How to play")).toBeVisible();
  fireEvent.click(dialog);
  expect(dialog).not.toBeInTheDocument();
});

function LoadingMap() {
  const load = useConstruction();
  return <>
    <button onClick={() => load.report("osm")}>Tiles</button>
    <button onClick={() => load.report("partial")}>Partial</button>
    {load.active && <Construction {...load} destination="Europe" />}
  </>;
}

test("the skyline waits for map readiness and releases a partial map", () => {
  vi.useFakeTimers();
  render(<LoadingMap />);
  click("Tiles");
  for (let i=0; i<16; i++) act(() => vi.advanceTimersByTime(50));
  expect(screen.getByRole("progressbar")).toHaveValue(72);
  act(() => vi.advanceTimersByTime(8000));
  expect(screen.getByText("The map is still loading.")).toBeVisible();
  click("Partial");
  for (let i=0; i<6; i++) act(() => vi.advanceTimersByTime(50));
  expect(screen.getByText("Some map tiles are missing.")).toBeVisible();
  act(() => vi.advanceTimersByTime(1300));
  expect(screen.queryByRole("progressbar")).toBeNull();
});
