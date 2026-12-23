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

    // ---------- Days 03–05 — SOFT (a slight glimpse) ----------
    {
      status: "soft",
      day: 3,
      city: "Cape Town",
      country: "South Africa",
      lat: -33.9249,
      lon: 18.4241,
      date: "",
      phrase: "Sawubona",
      meaning: "hello, I see you — in Zulu",
      note: "Here two oceans meet and mountains fall into the sea. “Sawubona” is a Zulu greeting that means “I see you.” I hope you always feel seen — today most of all."
    },
    {
      status: "soft",
      day: 4,
      city: "Lagos",
      country: "Nigeria",
      lat: 6.5244,
      lon: 3.3792,
      date: "",
      phrase: "Ẹ káàbọ̀",
      meaning: "welcome, in Yoruba",
      note: "Welcome to Lagos, where the music never stops and every street finds a reason to celebrate. I built you this one because you are the kind of home I always want to come back to."
    },
    {
      status: "soft",
      day: 5,
      city: "Kyoto",
      country: "Japan",
      lat: 35.0116,
      lon: 135.7681,
      date: "",
      phrase: "ありがとう",
      meaning: "thank you, in Japanese",
      note: "Kyoto moves slowly: stone gardens, paper lanterns, plum blossoms in the quiet. Thank you for every ordinary day you turn into something gentle."
    },

    // ---------- Days 06–22 — LOCKED (hidden) ----------
    // The lat/lon below only move the globe. Swap in the real city when you pick it.
    { status: "locked", lat: 48.8566, lon: 2.3522 },    // Day 06
    { status: "locked", lat: 40.7128, lon: -74.0060 },  // Day 07
    { status: "locked", lat: -22.9068, lon: -43.1729 }, // Day 08
    { status: "locked", lat: -34.6037, lon: -58.3816 }, // Day 09
    { status: "locked", lat: 19.4326, lon: -99.1332 },  // Day 10
    { status: "locked", lat: 34.0522, lon: -118.2437 }, // Day 11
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
