import { GameAbout, LevelNav, Leaderboard } from "web-map-ui/game";
import { levels } from "../src/constants/gameData";
import game from "../src/game-log.json";
import { useState } from "react";
import { http, HttpResponse } from "msw";

export default { title: "Game/Components" };
export const About = { render: () => <GameAbout game={game} /> };
export const Levels = {
  render: function Navigation() {
    const [index, select] = useState(0);
    return <LevelNav levels={levels} index={index} onSelect={select} />;
  }
};
const loadScores = async () => (await fetch("/api/scores")).json();
export const Scores = {
  render: () => <Leaderboard level={levels[0]} loadScores={loadScores} />,
  parameters: { msw: { handlers: [http.get("/api/scores", () =>
    HttpResponse.json([{ name: "Explorer", misses: 1, timeMs: 12300 }]))] } }
};
