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

Current state: Day 01 Dubai, Day 02 St Davids, Day 03 Cairo, Day 04 Antakya,
Day 05 Incheon, Day 06 London, Day 07 Cape Town, Day 08 Baikonur, Day 09
Kigali, Day 10 Honolulu and Day 11 Bangkok are `open`. Days 12–22 are `locked`
(change their coordinates and add content when you pick the city).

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

### Built day (Day 03 — Cairo, Day 04 — Antakya, Day 05 — Incheon, Day 06 — London, Day 07 — Cape Town, Day 08 — Baikonur, Day 09 — Kigali, Day 10 — Honolulu, Day 11 — Bangkok: portrait cards on a city-map globe)

Add `layout: "map-cards"` plus a `map: { lat, lon, half, tex }` frame to a city
entry with `acts` and it uses `day-three.js` (`window.DAY_THREE`).

- The day globe is a round window over a real satellite map of the city (three.js,
  same round, glowing globe as the home page, but the surface is the actual
  city). At every stop the view sits about 1.5 km wide over the landmark, so
  houses and streets are sharp. Each stop has its own near map
  (`assets/textures/<tex>_pinNN.jpg`, 2048 px, 0.032° × 0.032° around the pin).
  To go to the next stop the view lifts out to a city overview
  (`<tex>_overview_6k.jpg`, or `<tex>_overview_sm.jpg` on smaller GPUs), glides
  across the city, and settles into the next stop. Close stops slide across
  directly. The globe keeps the blue sky, stars, curved horizon and atmosphere
  glow, plus a light idle drift. A small credit line shows: "Map: Esri World
  Imagery — Esri, Maxar, Earthstar Geographics, and the GIS User Community".
- Scroll dock: each slide docks at one scroll step (f = k + 1), and one small
  wheel, swipe or arrow-key move docks the next slide. The scroll locks to
  slides. The globe turns, and the card and its text finish arriving by
  themselves: no extra scroll is needed.
- The start (f = 0) is blank: no slide text, no active pin, no step label. Only
  the map globe and the empty, blurred ghost cards show.
- The card rides the sideways roll as the globe turns. It enters from the
  screen edge near the globe (still out of view), from the side the roll starts
  from (the hop direction; mostly north/south hops use the card's lane), and it
  docks at the front. Left/right alternation stays.
- The text does not move with the card. It is a fixed object in the sky: its
  place on screen never changes. Day 03/04: as the globe turns, a curved horizon
  (the same curve as the globe's edge) sinks across the text slot, so the words
  come into view from behind the horizon and rise like a sunrise. After docking,
  the text fades out in place.
- Day 05 has `textReveal: "approach"`. The text is like the moon: it stays at
  its fixed spot in the sky, and the globe turns toward it. It starts tiny and
  far, grows as we come closer (full size at the dock), then keeps growing as
  we pass it, and is gone behind us.
- Each act needs `pin` (the landmark name) and `at: [lat, lon]` (its real place),
  plus `img` (a portrait file in `assets/cards/`), `tag`, `lines` and optional
  `body`. Pins sit on their real map point and move with the map (they roll off
  the horizon when their place leaves the view). The active slide's landmark
  gets a glowing dot, a pulse ring and a label; the other landmarks stay as
  small dots. The small gold header line (`tag`) is shown on the first slide
  only.
- The text has a soft pool of shade behind it that fades out on every side.
  On Day 03/04 it is revealed by the curved horizon mask (a CSS mask-image), not
  by motion. On Day 05 it is revealed by growing from far away (a scale change),
  not by a mask.
- Cards are 2:3 portrait glass cards (same glass, chip and neon look as Day 02).
- A finished card drifts back into its side lane, turns slightly blurred and
  lines up in the distance. Empty, blurred ghost cards (no photo, no text) wait
  in both distance lanes from the start so the start is soft and the sides stay
  balanced.
- The `map` frame in `journey-data.js` must match the map textures: the
  overview is a square in degrees (2 × `half`), centred on `lat`/`lon`, and each
  stop map is a 0.032° square around its pin. To make maps for another city,
  export those regions from Esri World Imagery (or any licensed tile source)
  with files named `<tex>_overview_6k.jpg` (6144 px), `<tex>_overview_sm.jpg`
  (4096 px) and `<tex>_pinNN.jpg` (2048 px), then set `map` on the entry.
- Day 07, Day 08, Day 09, Day 10 and Day 11 have `backdrop: true` (opt-in per city): each slide's card photo
  fills the whole screen behind the globe while you scroll through the day. It
  is darkened 10% and blurred 10px. The next slide's photo fades in over the
  old one in the middle of the dock. The backdrop is hidden during the opening
  intro and at the blank start (f = 0). With a backdrop on, the globe's blue
  atmosphere glow halos are turned off in the slide view: they draw over the
  photo as a dark disc, so the photo now runs right up to the globe edge (the
  globe keeps its own thin blue rim).
- Day 06, Day 07, Day 08, Day 09, Day 10 and Day 11 have an opening intro: add `intro: { from: <day number> }`
  (or just `intro: true` to start from the day before, if that was also a
  map-cards day) to a map-cards entry. When the day opens, the first screen is
  the previous day's last stop on the previous day's map (Day 06: Incheon;
  Day 07: London; Day 08: Cape Town; Day 09: Baikonur; Day 10: Kigali;
  Day 11: Honolulu). In the
  background, the page fetches the previous day's maps, today's overview and
  first stop map, the Earth maps and today's card photos (it starts doing this
  after the home page has loaded). A thin load bar sits under the caption
  "Yesterday ✦ Incheon". When loading is almost complete (all maps + most cards
  are in), a button "Enter today?" fades in. On click: the map pulls out from
  yesterday's stop to the home-globe size and becomes the Earth; a small
  aircraft flies along the route from yesterday's city to today's city while
  the Earth turns; the Earth becomes today's map at home-globe size; then the
  map zooms in to today's first stop and grows to day size. The normal day view
  then takes over at slide 1 (the first card and its text arrive). Scroll, keys
  and swipes are ignored while the intro is on screen. Closing the day (Back) or
  reducing motion (`?still=1` or the system setting) skips the intro; closing
  and reopening the day shows the "Enter today?" screen again.

## Files

- `index.html` — shell, loader, day view and toast markup
- `styles.css` — layout, typography, blur states, markers, day view, responsive rules
- `app.js` — Three.js Earth, scroll logic, ribbon text, panels, day view
- `day-one.js` — Day 01 skyline engine: SVG building and landmark art, perspective corridor, flying text acts
- `day-two.js` — Day 02 card engine: glass cards, perspective card path, paired text
- `day-three.js` — Day 03 Cairo / Day 04 Antakya / Day 05 Incheon / Day 06 London / Day 07 Cape Town / Day 08 Baikonur / Day 09 Kigali / Day 10 Honolulu / Day 11 Bangkok engine: zoomable city map globe, stop-to-stop fly/pan, landmark pins (three.js), docked portrait cards riding the sideways roll and fixed text (sunrise horizon mask on Day 03/04; moon-style approach on Day 05); optional slide-photo backdrop behind the globe (Day 07, Day 08, Day 09, Day 10, Day 11); Day 06, Day 07, Day 08, Day 09, Day 10 and Day 11 also have the opening intro (yesterday's map → "Enter today?" → home-size Earth → aircraft → today's first stop)
- `journey-data.js` — all of your content (Day 01–11 acts, map frames and orbit text included)
- `vendor/three.min.js` — Three.js r147 (MIT), local copy
- `assets/textures/` — Earth day map (4K for the home globe, 8K loaded only when a
  built day opens), city lights, clouds, ocean mask, Day 03 Cairo map textures (`cairo_overview_6k.jpg`, `cairo_overview_sm.jpg`, `cairo_pin01.jpg`…`cairo_pin10.jpg`), Day 04 Antakya map textures (`antakya_overview_6k.jpg`, `antakya_overview_sm.jpg`,   `antakya_pin01.jpg`…`antakya_pin10.jpg`), Day 05 Incheon map textures (`incheon_overview_6k.jpg`, `incheon_overview_sm.jpg`, `incheon_pin01.jpg`…`incheon_pin10.jpg`), Day 06 London map textures (`london_overview_6k.jpg`, `london_overview_sm.jpg`, `london_pin01.jpg`…`london_pin10.jpg`), Day 07 Cape Town map textures (`capetown_overview_6k.jpg`, `capetown_overview_sm.jpg`, `capetown_pin01.jpg`…`capetown_pin10.jpg`) , Day 08 Baikonur map textures (`baikonur_overview_6k.jpg`, `baikonur_overview_sm.jpg`, `baikonur_pin01.jpg`…`baikonur_pin10.jpg`), Day 09 Kigali map textures (`kigali_overview_6k.jpg`, `kigali_overview_sm.jpg`, `kigali_pin01.jpg`…`kigali_pin10.jpg`) Day 10 Honolulu map textures (`honolulu_overview_6k.jpg`, `honolulu_overview_sm.jpg`, `honolulu_pin01.jpg`…`honolulu_pin10.jpg`) and Day 11 Bangkok map textures (`bangkok_overview_6k.jpg`, `bangkok_overview_sm.jpg`, `bangkok_pin01.jpg`…`bangkok_pin11.jpg`)
- `assets/cards/` — Day 02, Day 03, Day 04, Day 05, Day 06, Day 07, Day 08, Day 09, Day 10 and Day 11 card photos

## Photo and texture credits

- `assets/textures/earth_day_8192.jpg` — “Solar System Scope” Earth day map, CC BY 4.0, based on NASA imagery.
- `assets/textures/earth_atmos_4096.jpg`, `earth_lights_2048.png`, `earth_specular_2048.jpg`, `earth_clouds_2048.png` — NASA Blue Marble set via the three.js examples.
- `assets/textures/cairo_*.jpg` and `assets/textures/antakya_*.jpg` — Esri World Imagery exports (Cairo region: `cairo_overview_6k.jpg` 6144 px / `cairo_overview_sm.jpg` 4096 px and 10 house-level stop maps `cairo_pin01.jpg`…`cairo_pin10.jpg` 2048 px; Antakya region: `antakya_overview_6k.jpg` 6144 px / `antakya_overview_sm.jpg` 4096 px and 10 stop maps `antakya_pin01.jpg`…`antakya_pin10.jpg` 2048 px), credit: Esri, Maxar, Earthstar Geographics, and the GIS User Community. Used under the Esri World Imagery terms with the on-page credit line.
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
- Day 04 card photos (Wikimedia Commons unless noted):
  - 01 Antakya and the Asi River — Mehmetalirende, CC BY-SA 3.0 (Antakya - panoramio (1).jpg)
  - 02 Lit Christmas tree in Antakya — illustration generated for this project
  - 03 Cave Church of St. Peter, altar area — Dosseman, CC BY-SA 4.0
  - 04 Cave Church of St. Peter, facade — Carole Raddato, CC BY-SA 2.0
  - 05 Uzun Çarşı street at dusk — Dosseman, CC BY-SA 4.0
  - 06 Lantern-lit street, old Antakya — Liselottediehl, CC BY-SA 4.0
  - 07 Old bridge over the Asi River — TutiTheAntiochian, CC BY-SA 4.0
  - 08 Dusk view over Antakya — Елена Карвовская, CC BY 2.0
  - 09 Antakya at night, Köprübaşı — Hikmet SiR, CC BY-SA 3.0
  - 10 Dark street in Antakya — Panegyrics of Granovetter, CC BY-SA 2.0
- Day 05 card photos:
  - 01 Incheon Bridge — Jinho Jung on Flickr, CC BY-SA 2.0
  - 02 Tri-Bowl, Songdo IBD — Ken Eckert (English Wikipedia file), CC BY-SA 4.0
  - 03 Incheon International Airport Terminal 2 — Choikwangmo25, CC0 1.0
  - 04 Incheon International Airport Control Tower and Terminal 2 — Christophe95, CC BY-SA 4.0
  - 05 Yeongjong Bridge — Glabb, CC BY-SA 3.0
  - 06 Incheon International Airport Terminal 1 Departure — Arne Müseler / arne-mueseler.com, CC BY-SA 3.0 DE
  - 07 Wolmi Observatory — Incheon Jung-gu Office (인천 중구청), KOGL Type 1
  - 08 City view from G-Tower’s 33rd floor — Manju, CC BY-SA 4.0
  - 09 Yeon-o-jeong pavilion, Freedom Park — 잉여빵, CC BY-SA 3.0
  - 10 Eurwangni (Eulwangri) Beach, Yeongjongdo — Ken Eckert, CC BY-SA 4.0
- Incheon map textures (`assets/textures/incheon_*.jpg`) — Esri World Imagery exports, same terms and credit line as Cairo and Antakya.
- Day 06 card photos (Wikimedia Commons):
  - 01 Tower Bridge at dawn — Fuzzypiggy, CC BY-SA 3.0
  - 02 Elizabeth Tower (Big Ben) and the north front of the Palace of Westminster — Christian David, CC BY-SA 4.0
  - 03 Piccadilly Circus at blue hour (Open Happiness) — Jimmy Baikovicius, CC BY-SA 2.0
  - 04 St Paul’s Cathedral from above — Mark Fosh, CC BY 2.0
  - 05 Covent Garden Market interior — Diliff; derivative work SilkTork, CC BY 2.5
  - 06 Westminster Abbey, west front — Antiquary, CC BY 4.0
  - 07 Buckingham Palace in the morning — Julian Herzog, CC BY 4.0
  - 08 Church of St Martin-in-the-Fields, Trafalgar Square — Doyle of London, CC BY-SA 4.0
  - 09 Albert Bridge at night — Diliff, CC BY-SA 3.0
  - 10 London Eye at sunset — Billy Hicks, CC BY-SA 3.0
- London map textures (`assets/textures/london_*.jpg`) — Esri World Imagery exports, same terms and credit line as Cairo and Antakya.
- Day 07 card photos (Wikimedia Commons):
  - 01 Table Mountain from Bloubergstrand (Big Bay view) — public domain
  - 02 Signal Hill and the Ferris wheel from the Victoria Wharf balcony, V&A Waterfront — Daniel Case, CC BY-SA 3.0
  - 03 Bo-Kaap houses with Table Mountain — SkyPixels, CC BY-SA 4.0
  - 04 Lion's Head and Signal Hill — Winstonza, CC BY-SA 3.0
  - 05 Twelve Apostles over Camps Bay — lumoplank, CC0
  - 06 Kirstenbosch National Botanical Garden — Discott, CC BY-SA 4.0
  - 07 Maclear's Beacon, Table Mountain — Barry Ne, CC BY-SA 4.0
  - 08 Table Mountain Aerial Cableway — Fazielah Williams, CC BY-SA 4.0
  - 09 Chapman's Peak Drive — kallerna, CC BY-SA 4.0
  - 10 Lion's Head from Table Mountain — Dietmar Rabich, CC BY-SA 4.0
- Cape Town map textures (`assets/textures/capetown_*.jpg`) — Esri World Imagery (overview stitched from the Esri tile cache, stop maps from the Esri export service), same terms and credit line as Cairo and Antakya.
- Day 08 card photos (Wikimedia Commons unless noted):
  - 01 Soyuz on the pad at dusk (Expedition 47 rollout) — Aubrey Gemignani / NASA, public domain
  - 02 Soyuz rocket monument, Korolev Avenue, Baikonur — Nikolai Bulykin, CC BY-SA 4.0
  - 03 Gagarin's Start (Site 1/5) launch table — Nikolai Bulykin, CC BY-SA 4.0
  - 04 Soyuz on the launch pad, Site 31/6 (Expedition 49 rollout) — Joel Kowsky / NASA, public domain
  - 05 Baikonur Cosmodrome Museum (Site 2) — Ninara, CC BY 2.0
  - 06 Assembly and Testing Building area (Site 112), Energia and Buran hangars — Nikolai Bulykin, CC BY-SA 4.0
  - 07 Monument to Yuri Gagarin, Baikonur — Георгий Долгопский, CC BY-SA 4.0 (from Russian Wikipedia)
  - 08 Cosmonaut Hotel, Baikonur: crew at the Soyuz rocket model (Expedition 72 hotel departure) — NASA/Bill Ingalls, public domain
  - 09 Trees planted by cosmonauts, Baikonur (Cosmonauts' Alley) — Ninaras, CC BY 4.0
  - 10 Monument to the Conquerors of Space, Baikonur — Ninara, CC BY 2.0 (stand-in photo for the Weightlessness stele; its pin sits on the airport approach road)
- Baikonur map textures (`assets/textures/baikonur_*.jpg`) — Esri World Imagery (overview stitched from the Esri tile cache, stop maps from the Esri export service), same terms and credit line as Cairo and Antakya.
- Day 09 card photos (Wikimedia Commons):
  - 01 Kigali city view (stand-in for the Rebero hilltop view; the pin sits on the Rebero Genocide Memorial) — Ferdinand IF99, CC BY-SA 4.0
  - 02 Kwibuka 32 commemoration at Amahoro Stadium, Remera (stand-in for the National Heroes' Mausoleum; its pin in Remera is approximate) — Ndahimana Frank Porter, CC0
  - 03 Facade of the Hôtel des Mille Collines — Adam Jones, Ph.D., CC BY-SA 3.0
  - 04 Kigali Genocide Memorial, Gisozi: plaza and hills — Dave Proffer, CC BY 2.0
  - 05 Aerial view of the Parliament of Rwanda, Kimihurura (Campaign Against Genocide Museum) — Emmanuel Kwizera, CC BY-SA 4.0
  - 06 Bisesero Genocide Memorial, Karongi: monument on the hill — J. Nicolas K. Y., CC BY 4.0
  - 07 Green Mosque, Nyamirambo (stand-in for the Nyamirambo Women's Centre, which has no free photo) — public domain
  - 08 Amahoro National Stadium, Remera — Nibeza, CC0
  - 09 Agaseke weavers making peace baskets (stand-in for Gahaya Links; the pin uses the Kicukiro address on gahayalinks.com) — Bintu utuje, CC BY-SA 4.0
  - 10 Rift Valley in Kayonza District (stand-in for the Women's Opportunity Center; the pin is the Urugo Women's Opportunity Center, Nyamirama, from OpenStreetMap) — Stevenndori289, CC BY-SA 4.0
- Kigali map textures (`assets/textures/kigali_*.jpg`) — Esri World Imagery (overview at z12 stitched from the Esri tile cache, stop maps from the Esri export service), same terms and credit line as Cairo and Antakya. The map frame is wide (half 0.95°, centred between Kigali, Bisesero and Kayonza) because two stops sit outside the city.
- Day 10 card photos (Wikimedia Commons):
  - 01 Diamond Head from Round Top Road, Honolulu — mar1865, CC BY-SA 3.0
  - 02 Aloha Tower between the palms — Bernard Spragg. NZ, CC0
  - 03 Magic Island and Ala Moana from the air — ErgoSum88, public domain
  - 04 Waikiki Beach and skyline from the water — Pickle the cool, CC BY-SA 4.0
  - 05 Makapuʻu Point Lighthouse from the hiking trail — Kaleismith, CC BY-SA 3.0
  - 06 Cliffs of the Koʻolau Range from Nuʻuanu Pali Lookout — Lukas, CC BY 2.0
  - 07 Hanauma Bay from the air — ErgoSum88, public domain
  - 08 Byodo-In Temple, Kahaluʻu (Kaneohe) — Puneet Abbott, CC BY 2.0
  - 09 ʻIolani Palace, Honolulu — Gage Skidmore, CC BY-SA 2.0
- Honolulu map textures (`assets/textures/honolulu_*.jpg`) — Esri World Imagery (overview at z14 stitched from the Esri tile cache, stop maps from the Esri export service), same terms and credit line as Cairo and Antakya. The frame is half 0.14° around (21.3465, -157.7572): it covers Diamond Head, Waikiki, Makapuʻu, Nuʻuanu Pali, Hanauma Bay, Byodo-In Temple in Kaneohe and ʻIolani Palace. Day 10 has nine stops, so only `honolulu_pin01.jpg`…`honolulu_pin09.jpg` are used (`honolulu_pin10.jpg` is an unused spare).
- Day 11 card photos (Wikimedia Commons):
  - 01 Wat Arun (Temple of Dawn), Bangkok — Diego Delso, CC BY-SA 3.0
  - 02 ICONSIAM by the Chao Phraya River — Chainwit., CC BY-SA 4.0
  - 03 Christmas tree outside CentralWorld, Ratchaprasong — Jianhui67, CC BY-SA 3.0
  - 04 The Grand Palace at night — Kevin Poh, CC BY 2.0
  - 05 Wat Phra Kaew (Temple of the Emerald Buddha) — Ninara, CC BY 4.0
  - 06 Asiatique The Riverfront at night — Rangan Datta Wiki, CC BY-SA 4.0
  - 07 Rama VIII Bridge at sunrise — Dominic Nelson, CC BY-SA 4.0
  - 08 King Power Mahanakhon — Kyle Hasegawa, CC BY 2.0
  - 09 Wat Saket (The Golden Mount) — Vyacheslav Argenberg, CC BY 4.0
  - 10 Lumphini Park — Jarcje, CC BY-SA 3.0
- Bangkok map textures (`assets/textures/bangkok_*.jpg`) — Esri World Imagery (overview at z15 stitched from the Esri tile cache, stop maps from the Esri export service, 0.016° boxes), same terms and credit line as Cairo and Antakya. The frame is half 0.075° around (13.739, 100.515): it covers Wat Arun, ICONSIAM, CentralWorld, the Grand Palace, Wat Phra Kaew, Asiatique, Rama VIII Bridge, King Power Mahanakhon, Wat Saket and Lumphini Park. Day 11 has ten stops, so `bangkok_pin01.jpg`…`bangkok_pin10.jpg` are all used (`bangkok_pin11.jpg` is an unused spare).

## Notes

- The globe is driven by scroll; the dots on the right jump between stops.
- `?still=1` in the URL (or the system "reduce motion" setting) stops the idle
  spin and scroll smoothing.
- If WebGL is unavailable, a CSS planet fallback is shown and all text still
  works.
