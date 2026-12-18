import { landmarkSvg } from "../constants/landmarkArt.js";

// Static picture by default; animated={true} makes it move (used for placed landmarks).
// size (px) is set inline so the picture is visible even if the stylesheet is missing or stale.
export default function LandmarkIcon({ id, animated = false, size }) {
  const style = { display: "block", ...(size ? { width: size, height: size } : null) };
  return <span className="art" style={style} dangerouslySetInnerHTML={{ __html: landmarkSvg(id, animated) }} />;
}
