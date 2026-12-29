import { useTranslation } from "web-map-ui/i18n";

export default function RewardStars({ stars }) {
  const { t } = useTranslation();
  return <span className="level-stars" role="img" aria-label={t("My stars") + ": " + stars + " / 3"}>
    {[1, 2, 3].map(n => (
      <span key={n} className="star-slot" data-earned={stars >= n} style={{ "--delay": (n-1)*340 + 120 + "ms" }}>
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M17 5Q20 -1 23 5L27 13 36 14Q42 15 37 20L31 26 32 35Q33 40 27 37L20 33 12 37Q7 40 8 34L9 26 3 20Q-2 15 5 14L13 13Z"/>
          <path d="M19 8L15 17 7 18" fill="none" stroke="white" strokeWidth="3" opacity=".7"/>
        </svg>
      </span>
    ))}
  </span>;
}
