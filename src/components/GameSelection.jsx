import RewardStars from "./RewardStars.jsx";
import { BaseDialog } from "web-map-ui";
import { useTranslation } from "web-map-ui/i18n";
import { unlocked } from "../progression";
import { levels } from "../constants/gameData";
import LandmarkIcon from "./LandmarkIcon";
import "../styles/selection.css";

export default function GameSelection({ open, ratings, close, play }) {
  const { t } = useTranslation();
  return <BaseDialog open={open} title={t("Choose a game")} className="expeditions" onClose={close}>
    <div className="level-intro"><p className="mode-intro">{t("Learn with hints. Beat challenges without hints to unlock the next challenge.")}</p></div>
    <div className="expedition-grid">
      {levels.map((level, index) => {
        const stars = ratings[level.id] || 0;
        const name = t(level.name);
        const locked = !unlocked(levels, index, ratings);
        return <article key={level.id} className="expedition">
          <RewardStars stars={stars} />
          <div className="expedition-title">
            <LandmarkIcon id={level.bonus ? "arc" : level.landmarks[0].id} animated={stars === 3} size={58} />
            <h3>{name}</h3><small>{level.landmarks.length} {t("landmarks")}</small>
          </div>
          <div className="play-modes">
            {[false, true].map(challenge => {
              const label = t(challenge ? "Challenge" : "Learning");
              return <button key={label} disabled={challenge && locked} aria-label={name + " · " + label}
                onClick={() => play(index, true, challenge)}>{challenge && locked && "🔒 "}{label}</button>;
            })}
          </div>
          {locked && <small>{level.bonus ? t("Beat all standard challenges") :
            t("Beat {{level}} in Challenge", {level: t(levels[index-1].name)})}</small>}
        </article>;
      })}
    </div>
    <div className="prize-shelf">
      <div className="collection">
        {levels.map(level => <span key={level.id} title={t(level.name)}>{ratings[level.id] === 3
          ? <LandmarkIcon id={level.bonus ? "arc" : level.landmarks[0].id} size={38} animated /> : "?"}</span>)}
        <b>★ {levels.reduce((n,l) => n + (ratings[l.id] || 0), 0)} / {levels.length * 3}</b>
      </div>
      <small>{t("Earn stars for finishing, making no mistakes and finishing within 60 seconds. Get all three to collect a landmark!")}</small>
    </div>
  </BaseDialog>;
}
