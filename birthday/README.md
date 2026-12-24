# Birthday Globe

A small birthday website: a photoreal Earth docked to the bottom of the screen.
The home page is a journey of 22 days. As you scroll, the globe turns to a new
city each day, glowing city markers appear on it, and curved rim text rides the
globe's rim in sync with the turn. Clicking a visible day opens its day view on
the spinning globe.

## Run it

It is plain static files. `index.html` loads its CSS, scripts and textures
from root-absolute paths under `/birthday/`, so the folder must be served at
`/birthday/` (on the live site it is `My-Website/birthday/`). To preview it
locally, serve the folder that contains it as `birthday`:

```bash
cp -r birthday-globe /tmp/site/birthday
cd /tmp/site
python -m http.server 8000
```

Then open `http://localhost:8000/birthday/`. The root-absolute paths also make
`/birthday` (no trailing slash) work. (Open it through a server, not by
double-clicking `index.html`: browsers block local textures on `file://`.)

## Edit the days

Open `journey-data.js`. `cities` has one entry per day (22 now). Each entry has
a `status`:

```js
{
  status: "open",              // "open" | "soft" | "locked"
  city: "Lisbon",
  country: "Portugal",
  lat: 38.7223,
  lon: -9.1393,
  date: "14 Feb",              // optional, shown in the small line above the title
  phrase: "Saudade",           // optional local word for the day
  meaning: "a longing you keep", // optional, shown next to the phrase
  note: "Your letter for today."
}
```

- `open`: full panel, marker on the globe, button "Open Day NN", clickable.
- `soft`: title, phrase and note are blurred a little ("a glimpse"); still
  clickable with "Peek inside".
- `locked`: blurred out, no globe marker, clicking shows "still a secret".
  Its `lat`/`lon` still turn the globe to a spot on Earth.

Current state: Day 01 Dubai, Day 02 St Davids and Day 03 Cairo are `open`.
Days 04–05 (Lagos, Kyoto) are `soft`. Days 06–22 are `locked` (change their
coordinates and add content when you pick the city).

- `lat`: + North, - South. `lon`: + East, - West.
- `day` is optional and defaults to the entry's position (Day 01, Day 02, ...).
- Set `beloved` to her name and `signature` to yours at the top of the file.

## The day view

Clicking an open or soft day (its button, its glowing globe marker, its gold rim
label, or opening a link like `#day-01`) opens the day view while the globe keeps
turning. Soft days show the reading card. The browser Back button or Escape
closes the day view.

### Built day (Day 01 — Dubai)

If a city entry has an `acts` array, its day view becomes a scroll experience on
the full-width globe instead of the card:

- The globe fills the bottom half of the screen and spans the full width (its
  top edge sits at mid-screen). Above it, inline SVG buildings (light vector
  art) line both walls of a one-point-perspective corridor that shrinks to a
  vanishing point at the top centre of the globe: generic Dubai homes
  (wind-tower houses, apartment blocks, mashrabiya towers, glass towers,
  villas, coral-roofed tenements, a neighbourhood mosque) fly toward the viewer
  as you scroll, and the landmarks ride in at their act: Burj Khalifa (act 1,
  left), Atlantis, The Palm (act 2, left) + Burj Al Arab (act 2, right), Dubai
  Frame (act 3, left) + Museum of the Future (act 3, right).
- Each `act` is one scroll: the text waits tiny and faded at the vanishing point,
  grows as you scroll toward it, fills the screen, then you pass through it and
  it fades out. Each act has a small tag, big stacked display lines that rise in
  word by word, and a body line. Add more objects to `acts` to get more scrolls
  per day (10+ is the goal). `orbit` is the curved text on the globe face.
- On phones the day still works, and a small prompt suggests opening it on a
  desktop or tablet for the full skyline. The home intro also shows a
  "Best on a desktop or tablet" hint on small screens.
- `?still=1` (or reduced motion) stops the idle motion and smoothing.

Skyline art and the corridor logic live in `day-one.js` (`window.DAY_ONE`); the
day's text lives in `journey-data.js`.

### Built day (Day 02 — St Davids, card path)

Add `layout: "cards"` to a city entry with `acts` and it uses the card path in
`day-two.js` (`window.DAY_TWO`) instead of the skyline corridor:

- Cards alternate sides (card 1 left, card 2 right, card 3 left ...) and start
  far away in the distance, small and faded. As you scroll, the next card comes
  forward from its side while its text waits at the centre distance and flies
  out to meet it.
- At the front, the card and its text make one centred pair: card on the right
  puts the text to its left (right-aligned, hugging the card); card on the left
  mirrors it. The text then passes through the viewer and fades.
- A finished card does not fly past. It drifts back into the distance, slides
  to its side lane and softens slightly, so at the end of the day all the cards
  sit in the distance, left, right, left, right, like a row of lights.
- Cards are glass panels with a photo, a soft neon accent (top light line,
  edge glow, glass sheen) and a small number chip. Each act needs `img` (a file
  in `assets/cards/`) plus `tag`, `lines` and optional `body`, same as Day 01.
- Day 01 is unchanged and still uses `day-one.js`.

### Built day (Day 03 — Cairo, portrait cards on a city-map globe)

Add `layout: "map-cards"` to a city entry with `acts` and it uses `day-three.js`
(`window.DAY_THREE`).

- The day globe is a round window over a real satellite map of Cairo (three.js,
  same round, glowing globe as the home page, but the surface is the actual
  city). At every stop the view sits about 1.5 km wide over the landmark, so
  houses, streets and the Nile are sharp. Each stop has its own near map
  (`assets/textures/cairo_pinNN.jpg`, 2048 px, 0.032° × 0.032° around the pin).
  To go to the next stop the view lifts out to a city overview
  (`cairo_overview_6k.jpg`, or `cairo_overview_sm.jpg` on smaller GPUs), glides
  across the city, and settles into the next stop. Close stops
  (Qasr El Nil Bridge) slide across directly. The globe keeps the blue sky,
  stars, curved horizon and atmosphere glow, plus a light idle drift.
  A small credit line shows: "Map: Esri World Imagery — Esri, Maxar, Earthstar
  Geographics, and the GIS User Community".
- Each act needs `pin` (the landmark name) and `at: [lat, lon]` (its real place),
  plus `img` (a portrait file in `assets/cards/`), `tag`, `lines` and optional
  `body`. Pins sit on their real map point and move with the map (they roll off
  the horizon when their place leaves the view). The active slide's landmark
  gets a glowing dot, a pulse ring and a label; the other landmarks stay as
  small dots. The small gold header line (`tag`) is shown on the first slide
  only.
- The text has no glyph shadow (it is clipped at the word masks). Instead a
  soft pool of shade sits behind the text and fades out on every side.
- Cards are 2:3 portrait glass cards (same glass, chip and neon look as Day 02).
  The next card rises from below the screen into its slot as you scroll; its
  text still flies in from the front to meet you, on the opposite side.
- Left/right alternation and the distance stacks stay from Day 02. A finished
  card drifts back into its side lane, turns slightly blurred and lines up in
  the distance. Empty, blurred ghost cards (no photo, no text) wait in both
  distance lanes from the start so the start is soft and the sides stay balanced.
- The map frame in `day-three.js` (`MAP`, `OVER`, `NEAR`) must match the map
  textures. To make the maps for another city, export a plate-carree satellite
  region from Esri World Imagery (or any licensed tile source) for the overview
  and one 0.032° square around each pin, then update `MAP`, `OVER` and `NEAR`.

## Files

- `index.html` — shell, loader, day view and toast markup
- `styles.css` — layout, typography, blur states, markers, day view, responsive rules
- `app.js` — Three.js Earth, scroll logic, ribbon text, panels, day view
- `day-one.js` — Day 01 skyline engine: SVG building and landmark art, perspective corridor, flying text acts
- `day-two.js` — Day 02 card engine: glass cards, perspective card path, paired text
- `day-three.js` — Day 03 Cairo engine: zoomable Cairo map globe, stop-to-stop fly/pan, landmark pins (three.js), portrait cards rising from below, paired text
- `journey-data.js` — all of your content (Day 01, Day 02 and Day 03 acts and orbit text included)
- `vendor/three.min.js` — Three.js r147 (MIT), local copy
- `assets/textures/` — Earth day map (4K for the home globe, 8K loaded only when a
  built day opens), city lights, clouds, ocean mask, Day 03 Cairo map textures (`cairo_overview_6k.jpg`, `cairo_overview_sm.jpg`, `cairo_pin01.jpg`…`cairo_pin10.jpg`)
- `assets/cards/` — Day 02 and Day 03 card photos

## Photo and texture credits

- `assets/textures/earth_day_8192.jpg` — “Solar System Scope” Earth day map, CC BY 4.0, based on NASA imagery.
- `assets/textures/earth_atmos_4096.jpg`, `earth_lights_2048.png`, `earth_specular_2048.jpg`, `earth_clouds_2048.png` — NASA Blue Marble set via the three.js examples.
- `assets/textures/cairo_*.jpg` — Esri World Imagery exports (Cairo region: city overview `cairo_overview_6k.jpg` 6144 px / `cairo_overview_sm.jpg` 4096 px, and 10 house-level stop maps `cairo_pin01.jpg`…`cairo_pin10.jpg` 2048 px), credit: Esri, Maxar, Earthstar Geographics, and the GIS User Community. Used under the Esri World Imagery terms with the on-page credit line.
- Day 02 card photos (Wikimedia Commons):
  - 01 St Davids village and Cathedral — Manfred Heyde, CC BY-SA 3.0
  - 02 St Davids Coastline — Thomas Roberts (geograph.org.uk), CC BY-SA 2.0
  - 03 St David’s Cathedral at sunset — Alan Hughes (geograph.org.uk), CC BY-SA 2.0
  - 04 St Davids Head from Carn Llidi — Alan Hughes (geograph.org.uk), CC BY-SA 2.0
  - 05 High Street, St Davids from Nun Street — Michael Garlick (geograph.org.uk), CC BY-SA 2.0
  - 06 Whitesands beach and bay — Gareth James (geograph.org.uk), CC BY-SA 2.0
  - 07 Bishops Palace, St Davids — Niki.L, CC BY-SA 4.0
  - 08 St Davids Head — Alan Hughes (geograph.org.uk), CC BY-SA 2.0
  - 09 Sunset, St David’s — Jeff Gogarty (geograph.org.uk), CC BY-SA 2.0
- Day 03 card photos (Wikimedia Commons):
  - 01 Great Pyramids of Giza — Ricardo Liberato, CC BY 2.5
  - 02 The Hanging Church, Old Cairo — Przemyslaw “Blueshade” Idzkiewicz; derivative work MrPanyGoff, CC BY-SA 2.5
  - 03 Aerial view, Cairo — Matti Blume, CC BY-SA 4.0
  - 04 Interior of the Church of Saints Sergius and Bacchus (Abu Serga) — Middle East Minorities, CC BY 4.0
  - 05 Tree of the Virgin Mary, Al-Matariyya — Roland Unger, CC BY-SA 3.0
  - 06 Babylon Fortress, Old Cairo — Ovedc, CC BY-SA 4.0
  - 07 Cairo Tower at night — Jorge Láscar, CC BY 2.0
  - 08 Cairo Tower and Qasr El Nil Bridge at sunset — Frank Schulenburg, CC BY-SA 2.0
  - 09 Al-Azhar Park at sunset — Waynemowery, CC BY-SA 4.0
  - 10 Nile felucca at sunset — Mustang Joe, CC0

## Notes

- The globe is driven by scroll; the dots on the right jump between stops.
- `?still=1` in the URL (or the system "reduce motion" setting) stops the idle
  spin and scroll smoothing.
- If WebGL is unavailable, a CSS planet fallback is shown and all text still
  works.
