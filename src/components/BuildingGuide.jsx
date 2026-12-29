import { useState } from "react";
import { DuckMascot } from "web-map-ui";
import { useTranslation } from "web-map-ui/i18n";
import { facts } from "../constants/facts";
import LandmarkIcon from "./LandmarkIcon";

function Tips({ cards }) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const card = cards[index];
  if (!card) return t("Match a landmark to discover its story!");
  return <span className="building-tip">
    <LandmarkIcon id={card.id} size={52} animated />
    <strong>{t(card.n)}</strong>
    <span>{t(facts[card.id])}</span>
    {cards.length > 1 && <button type="button" onClick={() => setIndex((index + 1) % cards.length)}>
      {t("Next fact")} · {index + 1}/{cards.length}
    </button>}
  </span>;
}

export default function BuildingGuide({ landmarks, placed, challenge }) {
  const matched = Object.values(placed).reverse();
  const cards = challenge ? matched : [...matched, ...landmarks.filter(card => !placed[card.id])];
  return <DuckMascot message={<Tips key={matched.length} cards={cards} />} />;
}
