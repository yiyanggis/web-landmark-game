// Coordinates are city-scale game targets. Hints cover a wider region.
const cities = {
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
  const regional = id === "europe";
  const landmarks = ids.map(key => {
    const [n, zoneId, clue] = sights[key];
    const [l, lat, lng, labelSide] = cities[zoneId];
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
  round("pairs", "City pairs", ["liberty", "empire", "eiffel", "arc", "opera", "bridge"], world, true)
];
