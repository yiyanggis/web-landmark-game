import { drawings } from "web-map-assets/images/landmarks/art.js";

export function landmarkSvg(id, animated = false) {
  return `<svg class="landmark landmark-${id}${animated ? " animated" : ""}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" stroke="#223b55" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    ${drawings[id]}
  </svg>`;
}
