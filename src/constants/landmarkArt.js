// Static SVG parts used by cards, drag previews and placed markers.
const path = (d, fill = "none") => `<path d="${d}" fill="${fill}"/>`;
const rect = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join("");
const gold = "#ffbf45", sand = "#ffda91", red = "#dd7951", blue = "#548bc3";
const mint = "#63cfaf", cream = "#fff5da", slate = "#526881";
const windows = (x,y,n) => repeat(n, i => rect(x+i*11,y,4,7,cream));
const water = path("M5 89Q16 83 27 89T49 89T71 89T95 89V95H5Z","#51c9f1");
const drawings = {
  eiffel: path("M50 5V19M46 16Q44 62 14 91H32Q50 58 68 91H86Q56 62 54 16Z",red)
    + path("M37 60L57 39M43 39L63 60M39 66L24 89M60 66L75 89")
    + rect(37,37,26,5,gold) + rect(26,60,48,6,gold),
  liberty: rect(27,78,51,14,sand) + path("M32 78L40 47L22 31L27 22L49 38L66 40L74 78Z",mint)
    + path("M26 30V15M20 16H32M50 27L37 15L50 19L56 5L60 19L74 14L67 30Z",mint)
    + rect(49,23,15,14,mint) + path("M24 15Q16 11 26 2Q36 12 29 15Z",gold)
    + path("M56 45L42 74M58 75L56 58") + path("M60 46L80 40L83 60L64 66Z",cream),
  empire: path("M50 4V22M18 92V57H30V32H40V21H60V32H70V57H82V92Z",blue)
    + rect(39,33,22,59,sand) + path("M46 41V82M54 41V82M28 65V82M72 65V82"),
  arc: path("M14 91V24H86V91H65V64A15 15 0 0 0 35 64V91Z",sand)
    + rect(10,17,80,14,cream)+rect(9,84,28,8,red)+rect(63,84,28,8,red)
    + path("M20 39H80M24 51V73M76 51V73M17 24H83"),
  pyramids: path("M3 84L34 28L66 84Z",gold)+path("M34 28L23 84H66Z",red)
    + path("M21 89L63 12L97 89Z",sand)+path("M63 12L57 89H97Z",gold)
    + path("M46 45H68M36 64H57M72 72H89M58 30H70"),
  wall: path("M3 72L37 21L58 55L74 28L97 72Z",mint)
    + path("M4 93L55 53L40 39L73 20L84 32L64 41L84 56L40 93Z",sand)
    + path("M14 93L66 54L53 40L80 25M28 93L74 56")
    + path("M10 84V52H19V59H26V52H36V84Z",red)+rect(18,70,10,14,cream)
    + rect(67,11,19,21,red)+windows(74,18,1),
  opera: path("M19 80Q28 57 6 16Q50 21 62 80Z",cream)
    + path("M36 81Q48 36 90 19Q68 60 77 81Z","#fff")
    + path("M10 81Q10 61 4 50Q38 54 48 81ZM50 81Q67 53 96 53L86 81Z",cream)
    + rect(9,79,82,8,red)+water,
  bridge: water + path("M8 70Q50 -23 92 70M14 70Q50 2 86 70")
    + repeat(5,i=>{const h=[13,25,29,25,13][i];return path(`M${26+i*12} 70v-${h}`)})
    + rect(4,68,92,7,blue)+rect(9,47,12,38,sand)+rect(79,47,12,38,sand),
  christ: path("M4 94L29 76H70L96 94Z",mint)+rect(30,69,40,10,slate)
    + path("M42 25L43 11L50 7L57 11L58 25L95 28L93 36L60 42L67 70H33L40 42L7 36L5 28Z",cream)
    + path("M48 41L44 64M54 38L57 64M41 26L50 33L58 26"),
  clock: rect(31,36,38,55,gold)+path("M50 3V14M26 36L50 10L74 36Z",mint)
    + rect(26,34,48,7,sand)+rect(27,66,46,6,sand)
    + '<circle cx="50" cy="53" r="12" fill="white"/>'+path("M50 44V53L56 56M42 77V91M50 77V91M58 77V91"),
  colosseum: path("M6 89V32Q34 15 62 19V36L82 43V51L94 54V89Z",red)
    + path("M7 61H93M7 41L60 34")
    + repeat(6,i=>path(`M${12+i*14} 88v-14a4 4 0 0 1 8 0v14Z`,sand))
    + windows(13,46,5),
  temple: repeat(6,i=>rect(11+i*14,42,8,40,cream))
    + path("M4 34L50 11L96 34Z",gold)+rect(7,34,86,9,sand)
    + rect(9,81,82,6,sand)+rect(4,87,92,6,red),
  belem: water + rect(18,26,43,56,cream)+rect(12,17,55,11,sand)
    + path("M12 16L20 7L28 16M51 16L59 7L67 16",red)
    + windows(26,37,3)+rect(10,58,79,26,sand)+rect(6,55,87,7,cream)+windows(18,69,6),
  cityhall: water + rect(9,54,56,30,red)+rect(59,27,25,57,red)
    + path("M6 54L18 39H58V54ZM55 27L71 11L88 27Z",mint)
    + path("M65 13L61 4L71 9L81 4L78 13Z",gold)+windows(16,65,4)+windows(64,34,2)
};

export function landmarkSvg(id, animated = false) {
  return `<svg class="landmark landmark-${id}${animated ? " animated" : ""}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" stroke="#223b55" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    ${drawings[id]}
  </svg>`;
}
