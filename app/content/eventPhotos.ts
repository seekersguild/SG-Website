/* Curated event photos for /impact, newest event first. Files live in
   public/images/events as AVIF + WebP at 480/800/1200px (built by
   scripts/prepare-event-photos.mjs). `position` is the
   object-position that keeps faces in frame at the strip's 3:2 crops. */
export type StoryEvent = {
  short: string;
  date: string;
  dateTime: string;
  label: string;
  name: string;
  line: string;
  photos: { file: string; position: string; alt: string }[];
};

export const storyEvents: StoryEvent[] = [
  {
    short: "Nov 2026", date: "11 November 2026", dateTime: "2026-11-11", label: "Founders Live",
    name: "Founders Live Manila", line: "Five founders. Ninety-nine seconds each. A room leaning in.",
    photos: [
      { file: "flnov-2", position: "50% 50%", alt: "A full room of attendees gathered for a group photo at Founders Live Manila, November 2026." },
      { file: "flnov-3", position: "50% 60%", alt: "Attendees talking over a laptop at a round table during Founders Live Manila." },
      { file: "flnov-6", position: "50% 60%", alt: "Organisers posing on stage in front of the Founders Live screen." },
    ],
  },
  {
    short: "Sep 2026", date: "11 September 2026", dateTime: "2026-09-11", label: "Founders Live",
    name: "Founders Live in Manila", line: "Ninety-nine seconds to make a room believe.",
    photos: [
      { file: "flsep-1", position: "40% 40%", alt: "A speaker holding a microphone addresses the room at Founders Live in Manila, September 2026." },
      { file: "flsep-4", position: "50% 55%", alt: "The audience gathered in front of the stage at Common Ground Rockwell." },
      { file: "flsep-5", position: "50% 50%", alt: "Organisers and founders posing in front of the Founders Live in Manila slide." },
    ],
  },
  {
    short: "Nov 2025", date: "13 November 2025", dateTime: "2025-11-13", label: "Match & Hatch",
    name: "Match & Hatch", line: "Founders came looking for each other.",
    photos: [
      { file: "matchhatch-1", position: "50% 55%", alt: "Attendees seated on sofas in a circle, deep in conversation at Match & Hatch." },
      { file: "matchhatch-2", position: "50% 60%", alt: "Panelists seated on stage during the Match & Hatch panel discussion." },
      { file: "matchhatch-4", position: "50% 55%", alt: "Match & Hatch attendees posing together in front of the projector screen." },
    ],
  },
  {
    short: "Oct 2025", date: "16 October 2025", dateTime: "2025-10-16", label: "Zero to CEO",
    name: "Zero to CEO", line: "Every vision starts at zero.",
    photos: [
      { file: "zerotoceo-3", position: "50% 55%", alt: "Two attendees holding certificates in front of the Zero to CEO screen." },
      { file: "zerotoceo-5", position: "50% 45%", alt: "Attendees laughing around a table of food at Zero to CEO." },
      { file: "zerotoceo-6", position: "60% 40%", alt: "A speaker with a microphone mid-talk at Zero to CEO." },
    ],
  },
  {
    short: "Jun 2025", date: "21 June 2025", dateTime: "2025-06-21", label: "Innoverse",
    name: "Innoverse 2025", line: "Young innovators at the launchpad.",
    photos: [
      { file: "innoverse-5", position: "50% 55%", alt: "A speaker presenting to a seated audience at Innoverse 2025." },
      { file: "innoverse-3", position: "50% 50%", alt: "Innoverse 2025 participants posing for a group photo among the library shelves." },
      { file: "innoverse-1", position: "50% 55%", alt: "The audience watching a presentation on screen at Innoverse 2025." },
    ],
  },
];
