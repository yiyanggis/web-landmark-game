// Coordinates are city-scale game targets. Hints cover a wider region.
const cities = {
  golden: ["San Francisco",37.82,-122.48,"right"],
  cn: ["Toronto",43.64,-79.39,"left"],
  kukulkan: ["Chichén Itzá",20.68,-88.57,"left"],
  machu: ["Machu Picchu",-13.16,-72.55,"left"],
  obelisk: ["Buenos Aires",-34.6,-58.38,"right"],
  costanera: ["Santiago",-33.42,-70.61,"left"],
  taj: ["Agra",27.17,78.04,"above"],
  tokyo: ["Tokyo",35.66,139.75,"left"],
  burj: ["Dubai",25.2,55.27,"below"],
  hassan: ["Casablanca",33.61,-7.63,"right"],
  zimbabwe: ["Masvingo",-20.27,30.93,"right"],
  stadium: ["Cape Town",-33.9,18.41,"left"],
  sky: ["Auckland",-36.85,174.76,"left"],
  bells: ["Perth",-31.96,115.86,"right"],
  parliament: ["Canberra",-35.31,149.12,"below"],

  ny: ["New York", 40.71, -74, "above"],
  paris: ["Paris", 48.86, 2.35, "above"],
  giza: ["Giza", 29.98, 31.14, "right"],
  beijing: ["Beijing", 40.35, 116.02, "left"],
  sydney: ["Sydney", -33.86, 151.21, "left"],
  rio: ["Rio", -22.95, -43.21, "right"],
  london: ["London", 51.5, -0.12, "left"],
  rome: ["Rome", 41.89, 12.49, "below"],
  athens: ["Athens", 37.97, 23.73, "right"],
  lisbon: ["Lisbon", 38.69, -9.22, "left"],
  stockholm: ["Stockholm", 59.33, 18.05, "right"]
};

const sights = {
  golden: ["Golden Gate Bridge","golden","Look on the Pacific coast of California."],
  cn: ["CN Tower","cn","Find the Canadian city on Lake Ontario."],
  kukulkan: ["Temple of Kukulcán","kukulkan","Find the Yucatán Peninsula in Mexico."],
  machu: ["Machu Picchu","machu","Look high in the Andes of Peru."],
  obelisk: ["Obelisk of Buenos Aires","obelisk","Find Argentina’s capital beside the Río de la Plata."],
  costanera: ["Gran Torre Santiago","costanera","Look between the Andes and the Pacific in Chile."],
  taj: ["Taj Mahal","taj","Find the Yamuna River in northern India."],
  tokyo: ["Tokyo Tower","tokyo","Look for the capital on Japan’s main island."],
  burj: ["Burj Khalifa","burj","Find the United Arab Emirates on the Arabian Peninsula."],
  hassan: ["Hassan II Mosque","hassan","Find Morocco’s Atlantic coast."],
  zimbabwe: ["Great Zimbabwe","zimbabwe","Look in southern Zimbabwe, north of South Africa."],
  stadium: ["Cape Town Stadium","stadium","Find the southwest coast of South Africa."],
  sky: ["Sky Tower","sky","Find New Zealand’s North Island."],
  bells: ["The Bell Tower","bells","Look on Australia’s west coast."],
  parliament: ["Parliament House","parliament","Look inland from Sydney in Australia’s capital."],

  liberty: ["Statue of Liberty", "ny", "I hold a torch in a harbor on the east coast of the United States."],
  empire: ["Empire State Building", "ny", "My tall spire rises over Manhattan in the Big Apple."],
  eiffel: ["Eiffel Tower", "paris", "My iron legs stand beside the Seine in the capital of France."],
  arc: ["Arc de Triomphe", "paris", "I stand at the end of the Champs-\u00c9lys\u00e9es in France."],
  pyramids: ["Pyramids of Giza", "giza", "Look for my stone triangles in Egypt, near the Nile."],
  wall: ["Great Wall of China", "beijing", "I wind over mountains just north of the Chinese capital."],
  opera: ["Sydney Opera House", "sydney", "My roof looks like white sails on the east coast of Australia."],
  bridge: ["Harbour Bridge", "sydney", "My steel arch crosses the Australian harbor beside the Opera House."],
  christ: ["Christ the Redeemer", "rio", "I stretch my arms above a seaside city in Brazil."],
  clock: ["Big Ben", "london", "My bell rings in a clock tower beside the River Thames."],
  colosseum: ["Colosseum", "rome", "I am an ancient arena in the capital of Italy."],
  temple: ["Parthenon", "athens", "My columns stand on a rocky hill in the capital of Greece."],
  belem: ["Bel\u00e9m Tower", "lisbon", "I guard the river in the capital of Portugal, west of Spain."],
  cityhall: ["Stockholm City Hall", "stockholm", "Three golden crowns top my red brick tower in Sweden."]
};

function round(id, name, ids, bounds, bonus = false) {
  const zones = {};
  const regional = id !== "world" && !bonus;
  const landmarks = ids.map(key => {
    const [n, zoneId, clue] = sights[key];
    const [l, lat, lng, side] = cities[zoneId];
    const labelSide = id === "north-america" && zoneId === "ny" ? "right"
      : id === "oceania" && zoneId === "sydney" ? "above" : side;
    const zone = zones[zoneId] ??= { id: zoneId, l, labelSide, members: [] };
    zone.members.push({ id: key, center: [lat, lng], radius: regional ? 120000 : 750000 });
    const dy = regional ? 4 : 15;
    const dx = regional ? 7 : 23;
    return {
      id: key, icon: key, n, zoneId,
      hint: { clue, bounds: [[lat - dy, lng - dx], [lat + dy, lng + dx]] }
    };
  });
  return { id, name, bounds, bonus, landmarks, zones };
}

const world = [[-47, -106], [68, 171]];
export const levels = [
  round("world", "World tour", ["liberty", "eiffel", "pyramids", "wall", "opera", "christ"], world),
  round("europe", "Europe", ["clock", "eiffel", "colosseum", "temple", "belem", "cityhall"],
    [[33, -17], [64, 32]]),
  round("north-america", "North America", ["golden", "cn", "kukulkan", "liberty"], [[12,-133],[53,-62]]),
  round("africa", "Africa", ["hassan", "pyramids", "zimbabwe", "stadium"], [[-40,-17],[42,52]]),
  round("asia", "Asia", ["taj", "wall", "tokyo", "burj"], [[6,42],[52,152]]),
  round("south-america", "South America", ["machu", "christ", "obelisk", "costanera"], [[-45,-87],[0,-32]]),
  round("oceania", "Oceania", ["sky", "bells", "parliament", "opera"], [[-44,106],[-17,179]]),
  round("pairs", "City pairs", ["liberty", "empire", "eiffel", "arc", "opera", "bridge"], world, true)
];
