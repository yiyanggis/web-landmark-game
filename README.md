# Famous Landmarks

A standalone React and Leaflet map game based on web-map-game. Keep web-map-ui
in a sibling folder. Run npm ci and npm run dev, then open http://localhost:5177/.
No API or database is needed. OpenStreetMap tiles require internet access.

Drag a landmark to its city. Swipe the tray sideways or use the arrows to browse.
Map hint highlights a wider area. The clock starts on the first drag.
The bonus round accepts two cards per rectangle in either order.

- ?level=world opens World tour
- ?level=europe opens Europe
- ?level=pairs opens City pairs

Each round keeps its ten fastest saved nicknames and times in browser local
storage on this origin. Clearing site data removes them. Links select a round
and start fresh. Scores are for local play and are not synced to an account.

Run npm test for data and scoring checks and npm run build for static files
in dist. For a subpath deployment use npm run build -- --base=/landmarks/.
Edit src/constants/gameData.js for cards and city targets, and
src/constants/landmarkArt.js for the original illustrations.

World countries is bundled with web-map-ui and works without OSM tiles.
For IP-based selection the dev server proxies /api/map-preference to the
animal game backend on port 3000. In production route this same path to
that service. Without the API the layer switch still works manually.
