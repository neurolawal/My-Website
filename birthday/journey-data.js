/*
  EDIT THIS FILE to change the journey.
  ------------------------------------------------------------------
  beloved   : her name. Used in the top bar and the finale.
              Leave empty to show "my love".
  signature : your name, shown at the end. Leave empty to hide it.

  cities    : one entry per day. The journey has 22 days. The globe,
              the curved rim text and the navigation dots adapt on
              their own.
              Required: lat, lon (decimal degrees).
              status   : "open"   full panel, clickable, opens the day view
                         "soft"   slightly blurred glimpse, clickable
                         "locked" heavily blurred, not clickable yet
                         (defaults to "open" when left out)
              Optional: city, country, date (text, e.g. "14 Feb"),
                        phrase + meaning (a small local phrase),
                        note (your letter for the day).

              Locked days hide their city and note behind blur. Their
              lat/lon still turn the globe to a spot on Earth.

  tips      : lat is + for North, - for South.
              lon is + for East, - for West.
*/
window.JOURNEY = {
  beloved: "",
  signature: "",

  intro: {
    kicker: "For your birthday",
    titleTop: "Every day,",
    titleAccent: "a city for you.",
    body: "Until your birthday, I am picking one city each day and building a small world around it. Scroll down and travel with me.",
    ribbon: "For you, my love  ✦  one city a day"
  },

  cities: [
    // ---------- Day 01 — OPEN ----------
    {
      status: "open",
      city: "Dubai",
      country: "United Arab Emirates",
      lat: 25.2048,
      lon: 55.2708,
      date: "",
      phrase: "Habibi",
      meaning: "my love, in Arabic",
      note: "Dubai rose out of the desert: glass towers, warm sea, and gold light on the sand. They say this city was built from nothing but a dream and a lot of nerve. I am building you a world the same way — one city, one day at a time.",

      // Built day: one scroll per slide. The skyline moves with the scroll;
      // the landmarks ride in at their slide (Burj Khalifa → 1, Atlantis/Palm
      // + Burj Al Arab → 3, Dubai Frame + Museum of the Future → 5, Khalifa +
      // Burj Al Arab again for the closing → 9).
      orbit: "Habibi \u2726 my love \u2726 ",
      acts: [
        {
          tag: "Stop one",
          lines: ["Welcome to", "stop one:", "Dubai."],
          body: ""
        },
        {
          tag: "Hottest",
          lines: ["Because you're", "the hottest", "human alive..."],
          body: ""
        },
        {
          tag: "Hotter",
          lines: ["...we had to start", "in one of the", "hottest cities", "on Earth."],
          body: ""
        },
        {
          tag: "22",
          lines: ["And today,", "Dubai belongs", "to 22."],
          body: ""
        },
        {
          tag: "22-02-2022",
          lines: ["Dubai's Museum", "of the Future", "opened on", "22-02-2022."],
          body: ""
        },
        {
          tag: "Two records",
          lines: ["In 2026, they set", "two Guinness", "World Records"],
          body: "With a 16.5 kg pair of 22-carat gold earrings."
        },
        {
          tag: "Q 22",
          lines: ["Someone there", "even paid", "5 million dirhams"],
          body: "Just for the license plate 'Q 22'."
        },
        {
          tag: "Twenty-two",
          lines: ["Twenty-two days", "until we", "celebrate you", "properly."],
          body: ""
        },
        {
          tag: "Every city",
          lines: ["Every city", "on this globe", "is just an excuse", "to remind you", "how loved you are."],
          body: ""
        },
        {
          tag: "Grateful",
          lines: ["I'm grateful", "you were born."],
          body: ""
        }
      ]
    },

    // ---------- Day 02 — OPEN (card path) ----------
    {
      status: "open",
      layout: "cards",
      city: "St Davids",
      country: "Wales",
      lat: 51.8819,
      lon: -5.2653,
      date: "",
      phrase: "Cariad",
      meaning: "love, in Welsh",
      note: "The smallest city in the UK sits at the far west edge of Wales, where the land falls into the sea. Pembrokeshire is wild and green and quiet. Today we go to the edge of the map, where the light stays gold until late.",

      // Built day: one scroll per slide. Cards alternate left / right; card k
      // meets its text at the front at scroll f = k + 0.5, then drifts back
      // into the distance. img = photo file in assets/cards/.
      orbit: "Cariad \u2726 2021 \u2726 ",
      acts: [
        {
          tag: "Stop two",
          img: "day02-01.jpg",
          lines: ["Stop two:", "St Davids,", "Wales."],
          body: ""
        },
        {
          tag: "A little selfish",
          img: "day02-02.jpg",
          lines: ["Allow me", "to be a little", "selfish."],
          body: ""
        },
        {
          tag: "2021",
          img: "day02-03.jpg",
          lines: ["21 reminds me", "of 2021, when", "we got quite", "closer."],
          body: ""
        },
        {
          tag: "Ever grateful",
          img: "day02-04.jpg",
          lines: ["I'm ever", "grateful", "for that."],
          body: ""
        },
        {
          tag: "Smallest city",
          img: "day02-05.jpg",
          lines: ["Fun fact:", "St Davids is the", "UK's smallest city"],
          body: "\u2014 just 1,751 people in 2021. And its patron saint was nicknamed 'the water drinker' because he refused alcohol. My kind of guy."
        },
        {
          tag: "21\u00b0C",
          img: "day02-06.jpg",
          lines: ["21\u00b0C is perfect", "for softening", "butter."],
          body: "Included strictly for your cooking that never happens."
        },
        {
          tag: "Agreed",
          img: "day02-07.jpg",
          lines: ["You were 21", "when you agreed", "to do this", "with me."],
          body: ""
        },
        {
          tag: "Grateful again",
          img: "day02-08.jpg",
          lines: ["Again, I'm really", "grateful", "that happened."],
          body: ""
        },
        {
          tag: "Born",
          img: "day02-09.jpg",
          lines: ["I'm grateful", "you were born."],
          body: ""
        }
      ]
    },

    // ---------- Day 03 — OPEN (portrait card path on the real Cairo map globe) ----------
    {
      status: "open",
      layout: "map-cards",
      day: 3,
      city: "Cairo",
      country: "Egypt",
      lat: 30.0444,
      lon: 31.2357,
      date: "",
      // Map frame for the day globe (must match the map textures in assets/textures/).
      map: { lat: 30.0459, lon: 31.2087, half: 0.17, tex: "cairo" },
      phrase: "Ahlan",
      meaning: "welcome, in Arabic",
      note: "Cairo holds an old story in the middle of the noise. The Nile runs through it, the pyramids stand at its edge, and in Old Cairo the churches and the Roman walls sit close together. It is not the city that takes the spotlight. It is the one that quietly kept the story safe.",

      // Built day: one scroll per slide. Portrait cards rise from below into
      // view; text comes forward to meet you. The globe is a real satellite map
      // of Cairo. pin + at = landmark marker on the globe (lat, lon).
      orbit: "Ahlan \u2726 Cairo \u2726 ",
      acts: [
        {
          tag: "Stop three",
          img: "day03-01.jpg",
          pin: "Great Pyramids of Giza",
          at: [29.9792, 31.1342],
          lines: ["Stop three:", "Cairo,", "Egypt."],
          body: ""
        },
        {
          tag: "24 December",
          img: "day03-02.jpg",
          pin: "The Hanging Church",
          at: [30.0054, 31.2301],
          lines: ["It's December 24\u2014", "one day before", "the birth of Christ."],
          body: ""
        },
        {
          tag: "That story",
          img: "day03-03.jpg",
          pin: "Cairo & the Nile",
          at: [30.0470, 31.2250],
          lines: ["We don't talk", "about Egypt", "enough in that", "story."],
          body: ""
        },
        {
          tag: "The flight",
          img: "day03-04.jpg",
          pin: "Abu Serga",
          at: [30.0062, 31.2306],
          lines: ["After Jesus was born,", "Herod went looking", "for him\u2014so Joseph,", "Mary, and Jesus", "fled to Egypt."],
          body: ""
        },
        {
          tag: "No spotlight",
          img: "day03-05.jpg",
          pin: "Tree of the Virgin Mary",
          at: [30.1126, 31.2832],
          lines: ["It wasn't the", "main stage.", "It didn't get", "the spotlight", "like Bethlehem."],
          body: ""
        },
        {
          tag: "Essential",
          img: "day03-06.jpg",
          pin: "Babylon Fortress",
          at: [30.0061, 31.2297],
          lines: ["Still, some places\u2014", "and some people\u2014", "are essential", "to a story without", "always being", "celebrated for it."],
          body: ""
        },
        {
          tag: "That mistake",
          img: "day03-07.jpg",
          pin: "Cairo Tower",
          at: [30.0458, 31.2244],
          lines: ["I don't want", "to make that", "mistake", "with you."],
          body: ""
        },
        {
          tag: "Primary or quiet",
          img: "day03-08.jpg",
          pin: "Qasr El Nil Bridge",
          at: [30.0437, 31.2340],
          lines: ["Whether your role", "is primary, central,", "or quiet behind", "the scenes,"],
          body: "I want to keep reminding you how important you are."
        },
        {
          tag: "Always grateful",
          img: "day03-09.jpg",
          pin: "Al-Azhar Park",
          at: [30.0404, 31.2635],
          lines: ["I'm always grateful", "for you, and I'll keep", "saying it for as long", "as I can."],
          body: ""
        },
        {
          tag: "Born",
          img: "day03-10.jpg",
          pin: "Nile felucca",
          at: [30.0420, 31.2270],
          lines: ["I'm grateful", "you were born."],
          body: ""
        }
      ]
    },

    // ---------- Day 04 — OPEN (portrait card path on the real Antakya map globe) ----------
    {
      status: "open",
      layout: "map-cards",
      day: 4,
      city: "Antakya",
      country: "Turkey",
      lat: 36.2021,
      lon: 36.1600,
      date: "",
      phrase: "Hoş geldiniz",
      meaning: "welcome, in Turkish",
      note: "Antakya is the old city of Antioch, where the followers of Jesus were first called Christians. It sits where the Asi River curves past old stone streets, with the mountain watching over it. It is a quiet place that carried a great story — and still does.",
      // Map frame for the day globe (must match the map textures in assets/textures/).
      map: { lat: 36.20235, lon: 36.1677, half: 0.05, tex: "antakya" },

      // One scroll per slide. The globe rolls (or flies out to the city
      // overview for hops over ~1 km); the card rides in from the side the roll
      // starts from, and the text (fixed on screen) rises into view behind a
      // curved horizon like a sunrise.
      // pin + at = landmark marker on the globe (lat, lon).
      orbit: "Antioch ✦ Antakya ✦ ",
      acts: [
        {
          tag: "Stop four",
          img: "day04-01.jpg",
          pin: "Antakya & the Asi River",
          at: [36.2026, 36.1610],
          lines: ["Stop four:", "Antakya,", "Turkey."],
          body: "Once known as Antioch."
        },
        {
          tag: "25 December",
          img: "day04-02.jpg",
          pin: "Saray Caddesi",
          at: [36.1982, 36.1608],
          lines: ["Today is", "December 25th.", "Merry Christmas,", "my love."],
          body: ""
        },
        {
          tag: "God's love",
          img: "day04-03.jpg",
          pin: "Saints Peter & Paul Church",
          at: [36.2001, 36.1610],
          lines: ["Christmas is", "about God's love:"],
          body: "giving us His son, Jesus Christ."
        },
        {
          tag: "First called Christians",
          img: "day04-04.jpg",
          pin: "Cave Church of St. Peter",
          at: [36.2094, 36.1782],
          lines: ["Antioch isn't", "where Jesus", "was born.", "It's a product of it:"],
          body: "the city where His followers were first called Christians."
        },
        {
          tag: "Why today",
          img: "day04-05.jpg",
          pin: "Old Antakya Street",
          at: [36.2018, 36.1640],
          lines: ["That's why I", "picked it today."],
          body: "It reminds me of a moment that produced something lasting in my life."
        },
        {
          tag: "July & August 2025",
          img: "day04-06.jpg",
          pin: "Old Antakya Courtyard",
          at: [36.2014, 36.1636],
          lines: ["If you remember", "July and August 2025,"],
          body: "that period became a marker of a love that reaches beyond oneself."
        },
        {
          tag: "Love as charity",
          img: "day04-07.jpg",
          pin: "Old Asi Bridge",
          at: [36.1953, 36.1566],
          lines: ["Love as charity.", "Christ-like,", "unforced."],
          body: ""
        },
        {
          tag: "It was you",
          img: "day04-08.jpg",
          pin: "Mount Silpius",
          at: [36.1994, 36.1783],
          lines: ["I'm very grateful", "it was you,"],
          body: "because even setting romance aside, if it had been anyone else, I'd still be telling the exact same story."
        },
        {
          tag: "A permanent fixture",
          img: "day04-09.jpg",
          pin: "Antakya Night Skyline",
          at: [36.2020, 36.1600],
          lines: ["I might not be able", "to paint it well", "with my words,"],
          body: "but that event changed me as a person. It's a permanent fixture in my life now; I'll keep holding onto it and telling the story for as long as I can."
        },
        {
          tag: "Born",
          img: "day04-10.jpg",
          pin: "Starlit Antakya",
          at: [36.1986, 36.1615],
          lines: ["Again, I'm very", "grateful", "that you were born."],
          body: ""
        }
      ]
    },

    // ---------- Day 05 — OPEN (portrait card path on the real Incheon map globe;
    // text comes nearer like the moon: tiny at first, big at the dock, then behind) ----------
    {
      status: "open",
      layout: "map-cards",
      day: 5,
      city: "Incheon",
      country: "South Korea",
      lat: 37.469,
      lon: 126.504,
      date: "",
      phrase: "환영합니다",
      meaning: "welcome, in Korean",
      note: "Incheon is the door to Korea. The airport sits on Yeongjong Island, joined to the city by long bridges over the sea. It is a place of leaving and arriving — where distance becomes a crossing.",
      // Map frame for the day globe (must match the map textures in assets/textures/).
      map: { lat: 37.469, lon: 126.504, half: 0.16, tex: "incheon" },
      // Day 05 text: a fixed object, like the moon. The globe turns toward it,
      // so it grows from tiny and far to full size, then passes like a sunrise.
      textReveal: "approach",
      orbit: "Incheon ✦ 인천 ✦ ",
      acts: [
        {
          tag: "Stop five",
          img: "day05-01.jpg",
          pin: "Incheon Bridge",
          at: [37.4137, 126.5665],
          lines: ["Stop five:", "Incheon,", "South Korea."],
          body: ""
        },
        {
          tag: "26 December",
          img: "day05-02.jpg",
          pin: "Tri-bowl, Songdo",
          at: [37.3941, 126.6350],
          lines: ["Today is", "December 26th,", "18 days to go."],
          body: ""
        },
        {
          tag: "The airport",
          img: "day05-03.jpg",
          pin: "Airport Terminal 2",
          at: [37.4784, 126.4250],
          lines: ["I picked Incheon", "for one obvious", "reason:"],
          body: "the airport."
        },
        {
          tag: "Aviation hub",
          img: "day05-04.jpg",
          pin: "Airport Control Tower",
          at: [37.4610, 126.4404],
          lines: ["It is one of the largest", "and most impressive", "aviation hubs", "in the world,"],
          body: "and watching those massive machines actually get off the ground never gets old to me."
        },
        {
          tag: "Distance",
          img: "day05-05.jpg",
          pin: "Yeongjong Bridge",
          at: [37.5451, 126.5820],
          lines: ["Still, that is not", "the main reason", "my head is here today."],
          body: "It is really about the distance between us."
        },
        {
          tag: "Leaving and arriving",
          img: "day05-06.jpg",
          pin: "Passenger Terminal",
          at: [37.4490, 126.4514],
          lines: ["Airports are built", "around two things:", "leaving and arriving."],
          body: "They are proof that distance is just a gap waiting to be crossed."
        },
        {
          tag: "By your side",
          img: "day05-07.jpg",
          pin: "Wolmi Observatory",
          at: [37.4696, 126.6053],
          lines: ["Honestly, I always", "want to be by your side,"],
          body: "actually there with you in person."
        },
        {
          tag: "Booking a flight",
          img: "day05-08.jpg",
          pin: "G-Tower Observatory",
          at: [37.3964, 126.6342],
          lines: ["So the moment", "I get the chance,"],
          body: "you already know what I will be doing: booking a flight straight to you."
        },
        {
          tag: "Every mile worth it",
          img: "day05-09.jpg",
          pin: "Freedom Park",
          at: [37.4756, 126.6220],
          lines: ["Until then, I am happy", "working with what", "we have right now,"],
          body: "because just knowing you are in this world makes every mile worth it."
        },
        {
          tag: "Born",
          img: "day05-10.jpg",
          pin: "Eurwangni Beach",
          at: [37.4464, 126.3728],
          lines: ["I'm really glad", "you were born."],
          body: ""
        }
      ]
    },
    // ---------- Day 06 — OPEN (portrait card path on the real London map globe) ----------
    {
      status: "open",
      layout: "map-cards",
      day: 6,
      city: "London",
      country: "England",
      lat: 51.4983,
      lon: -0.1202,
      date: "",
      phrase: "Cheers",
      meaning: "thank you, in British English",
      note: "London is where Boxing Day took shape: churches opened alms boxes for the poor, and households handed out Christmas boxes the day after Christmas. The city spans the Thames with bridges, towers and domes, and in December it glows with lights.",
      // Map frame for the day globe (must match the map textures in assets/textures/).
      map: { lat: 51.4983, lon: -0.1202, half: 0.055, tex: "london" },
      // Opening intro: start on yesterday's map (Day 05, Incheon), zoom out to
      // the home-globe size, fly across to London, then zoom in to the first stop.
      intro: { from: 5 },
      orbit: "London ✦ Boxing Day ✦ ",
      acts: [
        {
          tag: "Stop six",
          img: "day06-01.jpg",
          pin: "Tower Bridge",
          at: [51.50546, -0.07545],
          lines: ["Stop six:", "London,", "England."],
          body: ""
        },
        {
          tag: "27 December",
          img: "day06-02.jpg",
          pin: "Big Ben & Palace of Westminster",
          at: [51.50073, -0.12463],
          lines: ["Today is", "December 27th,", "17 days to go."],
          body: "And we are here because of Boxing Day."
        },
        {
          tag: "Full transparency",
          img: "day06-03.jpg",
          pin: "Piccadilly Circus",
          at: [51.51007, -0.13399],
          lines: ["Full transparency:", "I got my dates", "mixed up."],
          body: "Boxing Day was actually yesterday, but I was so eager to show off Incheon that I bumped it ahead of London."
        },
        {
          tag: "Where it took shape",
          img: "day06-04.jpg",
          pin: "St Paul's Cathedral",
          at: [51.51383, -0.09836],
          lines: ["Either way,", "London is where", "the tradition", "took shape:"],
          body: "churches opening alms boxes for the poor and households handing out Christmas boxes the day after Christmas."
        },
        {
          tag: "Boxing Day gifts",
          img: "day06-05.jpg",
          pin: "Covent Garden Market",
          at: [51.51179, -0.12310],
          lines: ["Since we are on", "the topic of", "Boxing Day gifts,"],
          body: "I actually got mine for this year early: on September 1st. You already know what I mean."
        },
        {
          tag: "In person",
          img: "day06-06.jpg",
          pin: "Westminster Abbey",
          at: [51.49937, -0.12730],
          lines: ["I really wish", "I were there", "with you right now"],
          body: "so I could give you everything I wanted to in person too."
        },
        {
          tag: "Perspective",
          img: "day06-07.jpg",
          pin: "Buckingham Palace",
          at: [51.50136, -0.14192],
          lines: ["Still, the whole", "season puts gifts", "into perspective."],
          body: ""
        },
        {
          tag: "The greatest gift",
          img: "day06-08.jpg",
          pin: "St Martin-in-the-Fields",
          at: [51.50889, -0.12806],
          lines: ["The greatest gift", "to mankind", "is Christ Himself", "through His coming."],
          body: ""
        },
        {
          tag: "His greatest gift",
          img: "day06-09.jpg",
          pin: "Albert Bridge",
          at: [51.48278, -0.16500],
          lines: ["And as far as", "I am concerned,", "His greatest gift", "to me is you."],
          body: ""
        },
        {
          tag: "Born",
          img: "day06-10.jpg",
          pin: "The London Eye",
          at: [51.50332, -0.11952],
          lines: ["I am honestly", "so grateful", "you were born."],
          body: ""
        }
      ]
    },

    // ---------- Day 07 — OPEN (portrait card path on the real Cape Town map globe) ----------
    {
      status: "open",
      layout: "map-cards",
      day: 7,
      city: "Cape Town",
      country: "South Africa",
      lat: -33.945,
      lon: 18.410,
      date: "",
      phrase: "Molo",
      meaning: "hello, in Xhosa",
      note: "Cape Town sits under a flat-topped mountain that often wears a blanket of cloud. The city wraps around the mountain and the sea: bright streets, a busy waterfront, and long roads that follow the cliffs. I have known Table Mountain from a distance for years. Today I finally bring you there.",
      // Map frame for the day globe (must match the map textures in assets/textures/).
      map: { lat: -33.945, lon: 18.410, half: 0.17, tex: "capetown" },
      // Opening intro: start on yesterday's map (Day 06, London), zoom out to
      // the home-globe size, fly across to Cape Town, then zoom in to the first stop.
      intro: { from: 6 },
      // Each slide's card photo also fills the screen behind the globe.
      backdrop: true,
      orbit: "Cape Town \u2726 Molo \u2726 ",
      acts: [
        {
          tag: "Stop seven",
          img: "day07-01.jpg",
          pin: "Table Mountain",
          at: [-33.9622, 18.4136],
          lines: ["Stop seven:", "Cape Town,", "South Africa."],
          body: ""
        },
        {
          tag: "28 December",
          img: "day07-02.jpg",
          pin: "V&A Waterfront",
          at: [-33.9062, 18.4197],
          lines: ["Today is", "December 28th,", "16 days to go."],
          body: "And we are here because of one landmark: Table Mountain."
        },
        {
          tag: "Primary school",
          img: "day07-03.jpg",
          pin: "Bo-Kaap",
          at: [-33.9206, 18.4146],
          lines: ["I first came across", "it back in", "primary school,"],
          body: "and I was instantly fascinated by it."
        },
        {
          tag: "Long before",
          img: "day07-04.jpg",
          pin: "Signal Hill",
          at: [-33.9178, 18.3986],
          lines: ["That was long before", "traveling out of", "my country even felt", "like a real possibility", "in my head."],
          body: ""
        },
        {
          tag: "Back again",
          img: "day07-05.jpg",
          pin: "Twelve Apostles",
          at: [-33.9910, 18.3560],
          lines: ["Funny enough, at least", "once every two", "or three years", "since then,"],
          body: "it just pops back into my mind."
        },
        {
          tag: "Share",
          img: "day07-06.jpg",
          pin: "Kirstenbosch",
          at: [-33.9880, 18.4327],
          lines: ["Now it is back again,", "and I realized", "something:"],
          body: "this is a part of my past I would really love to share with my future, hopefully with you."
        },
        {
          tag: "Touch the clouds",
          img: "day07-07.jpg",
          pin: "Maclear's Beacon",
          at: [-33.9669, 18.4258],
          lines: ["Did you know you can", "basically touch", "the clouds up there?"],
          body: "The flat top traps thick cloud cover locals call the tablecloth, so standing at the summit puts you right inside it."
        },
        {
          tag: "One day",
          img: "day07-08.jpg",
          pin: "Aerial Cableway",
          at: [-33.9484, 18.4035],
          lines: ["I would genuinely", "love to take that", "ride up with you", "one day"],
          body: "and see it in person instead of just picturing it."
        },
        {
          tag: "Beside me",
          img: "day07-09.jpg",
          pin: "Chapman's Peak Drive",
          at: [-34.0860, 18.3550],
          lines: ["It feels right bringing", "you into places", "I have wondered", "about for years,"],
          body: "because you are the person I want beside me when I finally get to them."
        },
        {
          tag: "Born",
          img: "day07-10.jpg",
          pin: "Lion's Head",
          at: [-33.9358, 18.3894],
          lines: ["Again, mo dupe gan", "that you were born!"],
          body: ""
        }
      ]
    },

    // ---------- Day 08 — OPEN (portrait card path on the real Baikonur map globe) ----------
    {
      status: "open",
      layout: "map-cards",
      day: 8,
      city: "Baikonur",
      country: "Kazakhstan",
      lat: 45.622,
      lon: 63.315,
      date: "",
      phrase: "S\u00e4lem",
      meaning: "hello, in Kazakh",
      note: "Baikonur is a small city in the steppe of Kazakhstan, on the Syr Darya river. It exists because of the cosmodrome beside it: the Soviet Union built its space program here, and Yuri Gagarin left Earth from Gagarin's Start in 1961. Russia still leases the site and runs its crewed launches from here. Space travel has been a big part of my life since Space Launch Day first brought me to this name. Today I bring you to it.",
      // Map frame for the day globe (must match the map textures in assets/textures/).
      map: { lat: 45.810, lon: 63.413, half: 0.22, tex: "baikonur" },
      // Opening intro: start on yesterday's map (Day 07, Cape Town), zoom out to
      // the home-globe size, fly across to Baikonur, then zoom in to the first stop.
      intro: { from: 7 },
      // Each slide's card photo also fills the screen behind the globe.
      backdrop: true,
      orbit: "Baikonur \u2726 S\u00e4lem \u2726 ",
      acts: [
        {
          tag: "Stop eight",
          img: "day08-01.jpg",
          pin: "Baikonur Cosmodrome",
          at: [45.9650, 63.3050],
          lines: ["Stop eight:", "Baikonur,", "Kazakhstan."],
          body: ""
        },
        {
          tag: "29 December",
          img: "day08-02.jpg",
          pin: "Soyuz Spacecraft Monument",
          at: [45.6283, 63.3210],
          lines: ["Today is", "December 29th,", "15 days to go."],
          body: ""
        },
        {
          tag: "Space Launch Day",
          img: "day08-03.jpg",
          pin: "Gagarin's Start",
          at: [45.9203, 63.3423],
          lines: ["I first came across", "Baikonur because of", "Space Launch Day."],
          body: ""
        },
        {
          tag: "Main base",
          img: "day08-04.jpg",
          pin: "Site 31/6 Launch Pad",
          at: [45.9961, 63.5642],
          lines: ["When the Soviet Union", "started its space", "program,"],
          body: "this was its main base. Russia still leases it and runs its crewed launches from here today."
        },
        {
          tag: "A huge thing",
          img: "day08-05.jpg",
          pin: "Baikonur Cosmodrome Museum",
          at: [45.9095, 63.3173],
          lines: ["Space travel is", "a huge thing for me", "and a part", "I genuinely love."],
          body: ""
        },
        {
          tag: "On my own",
          img: "day08-06.jpg",
          pin: "Assembly and Testing Building",
          at: [45.9275, 63.2985],
          lines: ["Most of the time,", "though, it is an interest", "I end up", "enjoying alone."],
          body: "I do not have many people around me who care about it enough to talk through it with me."
        },
        {
          tag: "Still",
          img: "day08-07.jpg",
          pin: "Monument to Yuri Gagarin",
          at: [45.6312, 63.3196],
          lines: ["Still,", "you try to listen."],
          body: ""
        },
        {
          tag: "You stay",
          img: "day08-08.jpg",
          pin: "Cosmonaut Hotel",
          at: [45.6348, 63.3265],
          lines: ["Even though it is", "completely uninteresting", "to you,"],
          body: "you stay present and try to show some interest anyway."
        },
        {
          tag: "Grateful",
          img: "day08-09.jpg",
          pin: "Cosmonauts' Alley",
          at: [45.6345, 63.3286],
          lines: ["I am really grateful", "that you give me", "a place to channel", "that excitement", "and share it with you."],
          body: ""
        },
        {
          tag: "Every day",
          img: "day08-10.jpg",
          pin: "Weightlessness Monument",
          at: [45.6189, 63.2660],
          lines: ["Every single day,", "I am just so glad", "you are here."],
          body: ""
        }
      ]
    },

    // ---------- Day 09 — OPEN (portrait card path on the real Kigali map globe) ----------
    {
      status: "open",
      layout: "map-cards",
      day: 9,
      city: "Kigali",
      country: "Rwanda",
      lat: -1.9441,
      lon: 30.0619,
      date: "",
      phrase: "Amahoro",
      meaning: "peace, in Kinyarwanda. On her terms",
      note: "Kigali is built across many hills, and it learned to stand its ground. After the 1994 genocide, women made up about 70 percent of the people left, and they rebuilt the country. Today Rwanda's parliament has the highest share of women in the world. The city also keeps the memory of what happened: at the genocide memorials, and at the places where people chose to resist. Today I bring you to it.",
      // Map frame for the day globe (must match the map textures in assets/textures/).
      map: { lat: -2.02, lon: 29.918, half: 0.95, tex: "kigali" },
      // Opening intro: start on yesterday's map (Day 08, Baikonur), zoom out to
      // the home-globe size, fly across to Kigali, then zoom in to the first stop.
      intro: { from: 8 },
      // Each slide's card photo also fills the screen behind the globe.
      backdrop: true,
      orbit: "Kigali \u2726 Amahoro \u2726 ",
      acts: [
        {
          tag: "Stop nine",
          img: "day09-01.jpg",
          pin: "Rebero Genocide Memorial",
          at: [-1.99433, 30.07223],
          lines: ["Stop nine:", "Kigali,", "Rwanda."],
          body: ""
        },
        {
          tag: "30 December",
          img: "day09-02.jpg",
          pin: "National Heroes' Mausoleum",
          at: [-1.95380, 30.11280],
          lines: ["Today is", "December 30th,", "14 days to go."],
          body: "And today is a funny little commemoration."
        },
        {
          tag: "Stand your ground",
          img: "day09-03.jpg",
          pin: "H\u00f4tel des Mille Collines",
          at: [-1.94705, 30.06211],
          lines: ["I picked Kigali", "to celebrate the times", "you put your foot down", "and stand your ground."],
          body: ""
        },
        {
          tag: "70 percent",
          img: "day09-04.jpg",
          pin: "Kigali Genocide Memorial",
          at: [-1.93126, 30.06015],
          lines: ["After the 1994 genocide,", "women made up about", "70 percent of the population", "left in Rwanda."],
          body: "They had to step up, rebuild everything, and basically keep the country standing."
        },
        {
          tag: "64 percent",
          img: "day09-05.jpg",
          pin: "Parliament & Campaign Against Genocide Museum",
          at: [-1.95237, 30.09883],
          lines: ["They stayed in the rooms", "where decisions", "get made, too."],
          body: "Right now, women hold nearly 64 percent of the seats in Rwanda's parliament, the highest in the world."
        },
        {
          tag: "Firm",
          img: "day09-06.jpg",
          pin: "Bisesero Genocide Memorial",
          at: [-2.19343, 29.34150],
          lines: ["I can't lie,", "I like that kind", "of strength."],
          body: "Firm when it matters."
        },
        {
          tag: "Thinks of you",
          img: "day09-07.jpg",
          pin: "Nyamirambo Women's Centre",
          at: [-1.96488, 30.06276],
          lines: ["So yeah, it makes me", "think of you.", "You can be tough", "when you need to be."],
          body: "And well, even though it catches me off guard at times, I respect it."
        },
        {
          tag: "A safe place",
          img: "day09-08.jpg",
          pin: "Amahoro Stadium",
          at: [-1.95502, 30.11442],
          lines: ["It is a safe place", "to be when the person", "you are with has", "a backbone and", "their own mind."],
          body: ""
        },
        {
          tag: "I notice it",
          img: "day09-09.jpg",
          pin: "Gahaya Links",
          at: [-1.97060, 30.10440],
          lines: ["So today is just", "me saying I notice it,", "and I rate it."],
          body: ""
        },
        {
          tag: "Grateful",
          img: "day09-10.jpg",
          pin: "Women's Opportunity Center",
          at: [-1.92068, 30.49515],
          lines: ["The world is net tougher", "because you were born,", "I guess."],
          body: "\ud83d\ude05 All in all, I'm grateful."
        }
      ]
    },

    // ---------- Day 10 — OPEN (portrait card path on the real Honolulu map globe) ----------
    {
      status: "open",
      layout: "map-cards",
      day: 10,
      city: "Honolulu",
      country: "Hawaii",
      lat: 21.3069,
      lon: -157.8583,
      date: "",
      phrase: "Aloha",
      meaning: "love, in Hawaiian",
      note: "Honolulu is one of the last cities in the world to enter the New Year, so it is where the countdown ends. The city sits on the south shore of Oahu, between a crater called Diamond Head and a busy harbor. On New Year's Eve, the first cities to see the new year fill the news. Honolulu waits almost everyone out, then follows. I bring you here to wait with it.",
      // Map frame for the day globe (must match the map textures in assets/textures/).
      map: { lat: 21.3465, lon: -157.7572, half: 0.14, tex: "honolulu" },
      // Opening intro: start on yesterday's map (Day 09, Kigali), zoom out to
      // the home-globe size, fly across to Honolulu, then zoom in to the first stop.
      intro: { from: 9 },
      // Each slide's card photo also fills the screen behind the globe.
      backdrop: true,
      orbit: "Honolulu \u2726 Aloha \u2726 ",
      acts: [
        {
          tag: "Stop ten",
          img: "day10-01.jpg",
          pin: "Diamond Head State Monument",
          at: [21.2610, -157.8050],
          lines: ["Stop ten:", "Honolulu,", "Hawaii."],
          body: ""
        },
        {
          tag: "31 December",
          img: "day10-02.jpg",
          pin: "Aloha Tower",
          at: [21.3096, -157.8646],
          lines: ["Today is", "December 31st,", "13 days to go."],
          body: "Happy New Year's Eve."
        },
        {
          tag: "Last to New Year",
          img: "day10-03.jpg",
          pin: "Magic Island",
          at: [21.2836, -157.8444],
          lines: ["For what it is worth,", "Honolulu is one of the", "last cities to enter", "the New Year,"],
          body: "and that is why we are here today."
        },
        {
          tag: "First city",
          img: "day10-04.jpg",
          pin: "Waikiki Beach",
          at: [21.2766, -157.8270],
          lines: ["Every single year,", "at least since I've come", "to the knowledge of", "celebrating the New Year,"],
          body: "I always see it on the news or social media, people talking about the first city to see the New Year."
        },
        {
          tag: "Unfair",
          img: "day10-05.jpg",
          pin: "Makapuu Point Lighthouse",
          at: [21.3097, -157.6497],
          lines: ["It just felt unfair", "to forget these people.", "They should also", "be spoken about,"],
          body: "even though it's something so little."
        },
        {
          tag: "Look beyond",
          img: "day10-06.jpg",
          pin: "Nuuanu Pali Lookout",
          at: [21.3649, -157.7933],
          lines: ["But I guess relative to you,", "it reminds me to always", "look beyond what's", "directly in front of my face."],
          body: ""
        },
        {
          tag: "Something wonderful",
          img: "day10-07.jpg",
          pin: "Hanauma Bay",
          at: [21.2688, -157.6966],
          lines: ["I've been doing it before,", "and whenever I look", "beyond the surface,", "there's always something", "wonderful about you to see,"],
          body: "which makes me happy by the way."
        },
        {
          tag: "Enigma",
          img: "day10-08.jpg",
          pin: "Byodo-In Temple",
          at: [21.4321, -157.8333],
          lines: ["You are an enigma.", "I'm grateful for that."],
          body: ""
        },
        {
          tag: "Always",
          img: "day10-09.jpg",
          pin: "Iolani Palace",
          at: [21.3069, -157.8583],
          lines: ["Modupe lowo Oluwa", "for you, always.."],
          body: ""
        }
      ]
    },

    // ---------- Day 11 — OPEN (portrait card path on the real Bangkok map globe) ----------
    {
      status: "open",
      layout: "map-cards",
      day: 11,
      city: "Bangkok",
      country: "Thailand",
      lat: 13.7563,
      lon: 100.5018,
      date: "",
      phrase: "Sawasdee",
      meaning: "hello, in Thai",
      note: "Bangkok sits on the Chao Phraya River, and the river is the spine of the city. Temples, palaces and markets line its banks. Thailand celebrates New Year more than once: January 1st, and Songkran in April for the traditional Thai New Year. Starting fresh is part of the culture here. On January 1st, the countdown ends and the new year begins. I bring you here to start this one together.",
      // Map frame for the day globe (must match the map textures in assets/textures/).
      map: { lat: 13.739, lon: 100.515, half: 0.075, tex: "bangkok" },
      // Opening intro: start on yesterday's map (Day 10, Honolulu), zoom out to
      // the home-globe size, fly across to Bangkok, then zoom in to the first stop.
      intro: { from: 10 },
      // Each slide's card photo also fills the screen behind the globe.
      backdrop: true,
      orbit: "Bangkok \u2726 Sawasdee \u2726 ",
      acts: [
        {
          tag: "Stop eleven",
          img: "day11-01.jpg",
          pin: "Wat Arun (Temple of Dawn)",
          at: [13.7437, 100.4889],
          lines: ["Stop eleven:", "Bangkok,", "Thailand."],
          body: ""
        },
        {
          tag: "1 January",
          img: "day11-02.jpg",
          pin: "ICONSIAM, Chao Phraya River",
          at: [13.7275, 100.5097],
          lines: ["Today is", "January 1st, 2027,", "12 days to go."],
          body: "Happy New Year."
        },
        {
          tag: "Proper celebration",
          img: "day11-03.jpg",
          pin: "CentralWorld, Ratchaprasong",
          at: [13.7466, 100.5393],
          lines: ["I picked Bangkok today", "because if any city knows", "how to throw a proper", "New Year celebration,"],
          body: "it's this one."
        },
        {
          tag: "More than once",
          img: "day11-04.jpg",
          pin: "The Grand Palace",
          at: [13.7500, 100.4913],
          lines: ["Thailand actually celebrates", "New Year more than once:"],
          body: "January 1st, plus Songkran in April for the traditional Thai New Year, so starting fresh is kind of their thing."
        },
        {
          tag: "That energy",
          img: "day11-05.jpg",
          pin: "Wat Phra Kaew (Temple of the Emerald Buddha)",
          at: [13.7516, 100.4927],
          lines: ["I like that energy.", "Actually pausing to celebrate", "making it through another year", "and stepping into the next one properly."],
          body: ""
        },
        {
          tag: "Last year",
          img: "day11-06.jpg",
          pin: "Asiatique The Riverfront",
          at: [13.7040, 100.5093],
          lines: ["Last year had plenty going on,", "between the work, the distance,", "and everything else,"],
          body: "so I'm genuinely happy we made it into this one."
        },
        {
          tag: "Here's to 2027",
          img: "day11-07.jpg",
          pin: "Rama VIII Bridge",
          at: [13.7690, 100.4955],
          lines: ["Here's to 2027 bringing", "good health and real progress", "for both of us."],
          body: ""
        },
        {
          tag: "Big things",
          img: "day11-08.jpg",
          pin: "King Power Mahanakhon SkyWalk",
          at: [13.7237, 100.5292],
          lines: ["I want to celebrate the big things", "with you this year,"],
          body: "and even the quiet, random stuff in between."
        },
        {
          tag: "Start it with you",
          img: "day11-09.jpg",
          pin: "Wat Saket (The Golden Mount)",
          at: [13.7539, 100.5064],
          lines: ["Whatever this year throws at us,", "I'm glad I get to start it with you."],
          body: ""
        },
        {
          tag: "Here with me",
          img: "day11-10.jpg",
          pin: "Lumphini Park",
          at: [13.7314, 100.5418],
          lines: ["I love knowing you are here with me."],
          body: ""
        }
      ]
    },

    // ---------- Days 12–22 — LOCKED (hidden) ----------
    // The lat/lon below only move the globe. Swap in the real city when you pick it.
    { status: "locked", lat: 49.2827, lon: -123.1207 }, // Day 12
    { status: "locked", lat: 64.1466, lon: -21.9426 },  // Day 13
    { status: "locked", lat: 51.5074, lon: -0.1278 },   // Day 14
    { status: "locked", lat: 31.6295, lon: -7.9811 },   // Day 15
    { status: "locked", lat: 30.0444, lon: 31.2357 },   // Day 16
    { status: "locked", lat: 41.0082, lon: 28.9784 },   // Day 17
    { status: "locked", lat: 19.0760, lon: 72.8777 },   // Day 18
    { status: "locked", lat: 13.7563, lon: 100.5018 },  // Day 19
    { status: "locked", lat: 37.5665, lon: 126.9780 },  // Day 20
    { status: "locked", lat: -33.8688, lon: 151.2093 }, // Day 21
    { status: "locked", lat: -36.8485, lon: 174.7633 }  // Day 22
  ],

  finale: {
    kicker: "The last stop",
    titleTop: "Happy birthday,",
    titleAccent: "my love.",
    body: "Every city I pick for you is a small excuse to say the same thing: I am so glad you were born. Happy birthday, my love. Here is to a year of new places, together.",
    ribbon: "Happy birthday, my love  ✦  I love you"
  }
};
