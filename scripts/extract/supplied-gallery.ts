// Gallery albums supplied after the reference was built. Applied by extractGallery
// (scripts/extract/resources.ts) after the reference's albums, so `pnpm extract` stays the only
// way src/content/ is made.
//
// - Kottayam Press Conference (project owner, 9 December 2026): one photo, the original at
//   reference/assets/press/p14.jpg. A standalone album (no region/province group), India, 2026,
//   shown after the Dallas 2026 albums. The photo is not a press clipping: its row in the
//   reference's PRESS_PRINT is left out (PRINT_LEFT_OUT in scripts/extract/records.ts). No place
//   or date was given. Credit and rights as the reference's other WMC albums ("WMC · Credit only").
// - Inauguration of WMC Kottarakkara Provincial Unit (project owner, 9 December 2026): 25 September
//   2025, Kottarakkara, Kerala, India; India, standalone, after the Kottayam album (newest first).
//   Three photos (a fourth was mentioned but not supplied), used from public/images/Inauguration/
//   as they are; the image script writes their variants to public/images/gallery/inauguration/.
//   Captions describe what each photo shows; no names were given. Credit as above.
//
// Photos added to existing albums (SUPPLIED_PHOTOS), after the album's own photos:
// - Pinarayi Vijayan's message (project owner, 10 December 2026), No. 515/Press/CMO/24, 20 June
//   2024, for the 14th Biennial Global Conference: in tvm2024 (the reference has no separate 2024
//   messages album). Original: public/images/gallery/2024/pin-vij.jpeg.
// - Joe Biden's letter (project owner, 10 December 2026) to the members of WMC America Region on
//   25 years of their formation and service: in r-america. Undated; signed as President (so 2021 to
//   January 2025), not a greeting to the 15th conference (wishes2026), whose Souvenir pages also
//   look different. Original: public/images/gallery/2026/joe-biden.jpeg. The "America Region · "
//   caption lead follows the region albums' captions (the cards show the text after it).

/** An album in the reference's own ALBUMS form, and the album it follows. */
export const SUPPLIED_ALBUMS = [
  {
    after: "dallas2026",
    album: {
      id: "kottayam-press-conference",
      event: "Kottayam Press Conference",
      region: "India",
      year: "2026",
      list: [
        [
          "assets/press/p14.jpg",
          "World Malayalee Council representatives at the press conference, Kottayam Press Club",
          "WMC · Credit only",
        ],
      ] as [string, string, string][],
    },
  },
  {
    after: "kottayam-press-conference",
    album: {
      id: "kottarakkara-unit-inauguration",
      event: "Inauguration of WMC Kottarakkara Provincial Unit",
      region: "India",
      year: "2025",
      place: "Kottarakkara, Kerala, India · 25 September 2025",
      list: [
        [
          "/images/Inauguration/kottarakkara-inauguration-01.jpg",
          "Members gather around the nilavilakku at the inauguration of the Kottarakkara Provincial Unit",
          "WMC · Credit only",
        ],
        [
          "/images/Inauguration/kottarakkara-inauguration-02.jpg",
          "Members with the World Malayalee Council Kottarakkara Unit banner",
          "WMC · Credit only",
        ],
        [
          "/images/Inauguration/kottarakkara-inauguration-03.jpg",
          "Members attending the inauguration meeting",
          "WMC · Credit only",
        ],
      ] as [string, string, string][],
    },
  },
];

/** A photo (in the reference's own [src, caption, credit] form) added to the end of an album. */
export const SUPPLIED_PHOTOS: { albumId: string; photo: [string, string, string] }[] = [
  {
    albumId: "tvm2024",
    photo: [
      "/images/gallery/2024/pin-vij.jpeg",
      "Message from Chief Minister Pinarayi Vijayan for the 14th Biennial Global Conference, 20 June 2024",
      "WMC · Credit only",
    ],
  },
  {
    albumId: "r-america",
    photo: [
      "/images/gallery/2026/joe-biden.jpeg",
      "America Region · Message from President Joe Biden congratulating the America Region on 25 years of formation and service to the community",
      "WMC · Credit only",
    ],
  },
];
