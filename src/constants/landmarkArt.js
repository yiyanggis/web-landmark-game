import { drawings } from "web-map-assets/images/landmarks/art.js";

const regional = {
  golden: "<path fill='#78d8ed' d='M4 80Q22 70 36 80T66 80T96 80V92H4Z'/><path stroke='#cb4333' stroke-width='7' d='M22 80V18M78 80V18M5 64H95'/><path fill='none' d='M3 51L22 18Q50 83 78 18L97 51M33 39V64M45 50V64M55 50V64M67 39V64'/>",
  cn: "<path fill='#e9eef3' d='M35 92L47 36H53L65 92Z'/><path d='M50 40V5' stroke='#dc5246' stroke-width='5'/><path fill='#ec6554' d='M28 32H72L64 46H36Z'/><path stroke='#74e5fa' stroke-width='6' d='M32 37H68'/>",
  kukulkan: "<path fill='#e9b76d' d='M6 86V75H15V64H24V53H32V42H39V22H61V42H68V53H76V64H85V75H94V86Z'/><path fill='#fff0b5' d='M41 42L29 86H71L59 42Z'/><path d='M50 42V30M39 55H61M36 66H64M33 77H67'/>",
  machu: "<path fill='#4cb69a' d='M5 88L31 35L40 45L58 10L95 88Z'/><path fill='#e4c691' d='M4 90V76H20V62H39V49H60V62H75V76H96V90Z'/><path d='M20 76H75M39 62H60M47 76V88'/>",
  obelisk: "<path fill='#fff4d2' d='M38 87L42 23L50 6L58 23L62 87Z'/><path fill='#ceb18d' d='M50 6L58 23L62 87H50Z'/><path d='M25 89H75M42 23H58'/>",
  costanera: "<path fill='#57cedf' d='M23 91L32 17L52 6L70 17L77 91Z'/><path fill='#288ba9' d='M52 6L70 17L77 91H52Z'/><path stroke='#eaffff' d='M33 80L39 24M45 80L47 18'/>",
  taj: "<path fill='#fff4d9' d='M6 87V38L12 27L18 38V60H82V38L88 27L94 38V87Z'/><path fill='#fff9ec' d='M28 54C12 32 46 25 50 10C54 25 88 32 72 54Z M26 54H74V87H26Z'/><path fill='#51aaca' d='M39 87V71Q50 52 61 71V87Z'/>",
  tokyo: "<path fill='#f96743' d='M13 91Q42 55 47 16H53Q58 55 87 91H70Q50 57 30 91Z'/><path stroke='white' stroke-width='5' d='M44 32H56M31 65H69'/><path fill='#8dd9f0' d='M30 47H70V57H30Z'/><path d='M50 17V4M35 74L58 58M65 74L42 58'/>",
  burj: "<path fill='#75d2ed' d='M20 92V70H28V52H36V33H44V17H53V41H62V60H70V73H80V92Z'/><path d='M49 17V4M36 52V89M53 41V89M62 60V89'/><path stroke='white' d='M45 35V87'/>",
  hassan: "<path fill='#f5d798' d='M6 88V57L37 39L66 57V21H87V88Z'/><path fill='#27b4a9' d='M5 57L37 39L66 57ZM65 21L76 7L88 21Z'/><path fill='#4d9baf' d='M25 88V72Q37 54 49 72V88Z'/><path d='M72 32H81M72 40H81M72 48H81'/>",
  zimbabwe: "<path fill='#e5ad6e' d='M44 68L56 16H70L80 68Z'/><path fill='#d19860' d='M6 46Q50 70 94 46V78Q50 99 6 78Z'/><path fill='none' d='M7 57Q50 79 93 57M7 68Q50 90 93 68M29 56V66M48 69V79M71 55V66'/>",
  stadium: "<path fill='#c5dbea' d='M5 38L19 77Q50 91 81 77L95 38Z'/><ellipse fill='#f4fbff' cx='50' cy='38' rx='45' ry='21'/><ellipse fill='#6bb865' cx='50' cy='38' rx='29' ry='10'/><path d='M23 57L28 78M50 60V83M77 57L72 78'/>",
  sky: "<path fill='#dbebf7' d='M35 94L46 46H54L65 94Z'/><path d='M50 39V6M43 23H57'/><path fill='#54b7e6' d='M27 34H73L59 49H41Z'/><path d='M34 41H66M50 54V90'/>",
  bells: "<path fill='#73dec7' d='M9 89Q31 62 38 25L44 69L51 5L57 69L64 25Q69 62 91 89Z'/><path fill='#e89758' d='M12 89L35 52L43 89ZM57 89L68 52L90 89Z'/>",
  parliament: "<path fill='#8fc95b' d='M3 87L32 55H68L97 87Z'/><path fill='#fff8e8' d='M21 87V61H79V87Z'/><path fill='none' d='M31 54L50 26L69 54M50 54V9M33 70V86M45 70V86M57 70V86M69 70V86'/><path fill='#3162c3' d='M50 9H75V24H50Z'/>",
};

export function landmarkSvg(id, animated = false) {
  return `<svg class="landmark landmark-${id}${animated ? " animated" : ""}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" stroke="#223b55" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    ${regional[id] ?? drawings[id]}
  </svg>`;
}
