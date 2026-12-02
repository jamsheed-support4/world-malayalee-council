// WMC request of 2 December 2026: the "Honouring Our Legacy" section on the home page and the
// completed Former Leaders lists (Governance → Past leadership), from WMC's official list of
// former Chairpersons, Presidents and General Secretaries. Applied by
// scripts/extract-content.ts in place of the reference's CHAIRS and PRESIDENTS lists.
//
// Decisions confirmed with the project owner, 2 December 2026:
// - Placement: home page, directly below the Global Council photos (the Forum office bearers,
//   Youth Forum last), above the world map.
// - Cards use WMC's card text ("T. N. Seshan", "Dr. D. Babu Paul", "K. P. P. Nambiar"). The lists
//   keep the site's spelling for people already on it ("Dr. T.N. Seshan IAS", "Dr. Babu Paul",
//   "Padmavibhushan Dr. E.C.G. Sudarshan", "Mrs. Lekha Sreenivasan"); new names follow WMC's list
//   with initials written as the site writes them ("V.C. Praveen", "A.S. Jose", "A.V. Anoop").
// - K.P.P. Nambiar: President 1998–2000 as WMC lists it (the reference's "First Global President,
//   1995" is not used here). The About page's "First Global President" is unchanged and the
//   conflict is in docs/follow-ups.md.
// - WMC's list is used as it is: "(late)" and "(Interim)" are dropped, Dr. Ibrahim Haji is
//   "Dr. P.A. Ibrahim Haji" (WMC: "Dr. P. A Ibrahim Haji"), and the Chairperson lines of Gopala
//   Pillai have no place (WMC gives none for that post).
// - Back-to-back terms of the same person in the same post are one line
//   (Gopala Pillai, President 2018–2022). Lines with different holders are not joined.
// - WMC's "2012-214" (Polly Mathew) is read as 2012–2014.
// - Same person, one record: every name below that is already on the site (Andrew Pappachen,
//   Gopala Pillai, Jolly Thadathil, Jacob Mathew, John Mathai, Pinto Kannampally, Christopher
//   Varghese, Dr. Vijayalekshmy and the people above). Alex Koshy and V.C. Praveen are each one
//   new record for both of their posts.

/** One line of a Former Leaders list. `with`: a second holder shown on the same line. */
export type FormerLeaderLine = {
  name: string;
  place: string | null;
  period: string;
  with?: string;
};

/** Person id kept when WMC's spelling of a person on the site differs (see above). */
export const FORMER_LEADER_PERSON_ID: Readonly<Record<string, string>> = {
  "Dr. P.A. Ibrahim Haji": "ibrahim-haji",
};

export const FORMER_LEADERS: ReadonlyArray<{
  /** Role group id (the existing two keep their ids). */
  id: string;
  title: string;
  /** Position stored on each seat. */
  seat: string;
  lines: readonly FormerLeaderLine[];
}> = [
  {
    id: "global-chairpersons",
    title: "Global Chairpersons since 1995",
    seat: "Global Chairperson",
    lines: [
      { name: "Dr. T.N. Seshan IAS", place: "Chennai", period: "1995–1998" },
      { name: "Dr. Babu Paul", place: "Kerala", period: "1998–2000" },
      { name: "Padmavibhushan Dr. E.C.G. Sudarshan", place: "Texas", period: "2000–2002" },
      { name: "Mrs. Lekha Sreenivasan", place: "Trivandrum", period: "2002–2004" },
      { name: "Andrew Pappachen", place: "New Jersey", period: "2004–2008" },
      { name: "Soman Baby", place: "Bahrain", period: "2008–2012" },
      { name: "Jolly Thadathil", place: "Germany", period: "2012–2014" },
      { name: "V.C. Praveen", place: "Chennai", period: "2014–2016" },
      { name: "Dr. P.A. Ibrahim Haji", place: null, period: "2016–2020" },
      {
        name: "Dr. P.A. Ibrahim Haji",
        with: "Dr. Vijayalekshmy",
        place: null,
        period: "2020–2022",
      },
      { name: "Gopala Pillai", place: null, period: "2022–2026" },
    ],
  },
  {
    id: "global-presidents",
    title: "Global Presidents since 1995",
    seat: "Global President",
    lines: [
      { name: "K.P.P. Nambiar", place: "Bangalore", period: "1998–2000" },
      { name: "Andrew Pappachen", place: "New Jersey", period: "2000–2004" },
      { name: "Gopala Pillai", place: "Dallas", period: "2004–2006" },
      { name: "Alex Koshy", place: "New Jersey", period: "2006–2008" },
      { name: "V.C. Praveen", place: "Chennai", period: "2008–2010" },
      { name: "Jolly Thadathil", place: "Germany", period: "2010–2012" },
      { name: "A.S. Jose", place: "Bahrain", period: "2012–2016" },
      { name: "Jacob Mathew", place: "Germany", period: "2016–2018" },
      { name: "Gopala Pillai", place: "Dallas", period: "2018–2022" },
      { name: "John Mathai", place: "Sharjah", period: "2022–2026" },
    ],
  },
  {
    id: "global-general-secretaries",
    title: "Global General Secretaries since 1995",
    seat: "Global General Secretary",
    lines: [
      { name: "Alex Koshy", place: "New Jersey", period: "1995–1998" },
      { name: "Priyan C. Oommen", place: "Trivandrum", period: "1998–2000" },
      { name: "Gopala Pillai", place: "Dallas", period: "2000–2004" },
      { name: "A.V. Anoop", place: "Chennai", period: "2004–2008" },
      { name: "George Kakkanatt", place: "Texas", period: "2008–2012" },
      { name: "Polly Mathew", place: "Germany", period: "2012–2014" },
      { name: "Cyriac Thomas", place: "Bangalore", period: "2014–2016" },
      { name: "Joseph Killian", place: "Germany", period: "2016–2020" },
      { name: "Rona Thomas", place: "Oman", period: "2020–2022" },
      { name: "Pinto Kannampally", place: "New Jersey", period: "2022–2024" },
      { name: "Christopher Varghese", place: "Dubai", period: "2024–2026" },
    ],
  },
];

/** Past-leadership panel of the new list: label and source line, as the other two show them. */
export const GENERAL_SECRETARIES_TERM = {
  groupId: "global-general-secretaries",
  ended: { en: "in the order printed", ml: "അച്ചടിച്ച ക്രമത്തിൽ" },
  source: { en: "WMC records.", ml: "WMC രേഖകൾ." },
} as const;

/** "Honouring Our Legacy" cards (home page), WMC's text. Photos: source-images/leadership/. */
export const LEGACY_CARDS: ReadonlyArray<{
  personId: string;
  name: string;
  position: string;
  period: string;
  photo: string;
}> = [
  {
    personId: "t-n-seshan-ias",
    name: "T. N. Seshan",
    position: "Former Chairman",
    period: "1995–1998",
    photo: "source-images/leadership/t-n-seshan.jpg",
  },
  {
    personId: "babu-paul",
    name: "Dr. D. Babu Paul",
    position: "Former Chairman",
    period: "1998–2000",
    photo: "source-images/leadership/d-babu-paul.jpg",
  },
  {
    personId: "k-p-p-nambiar",
    name: "K. P. P. Nambiar",
    position: "Former President",
    period: "1998–2000",
    photo: "source-images/leadership/k-p-p-nambiar.jpg",
  },
];
