// WMC leadership — 44 new entries (Nov 2026 update). Term for all: 2026–28.
// Merge these into the site's existing leadership data.
//
// bodies[] follows the categories in the chairman's bylaws note (Art. VII):
//   executive-council → Provincial Presidents (incl. Sussex), Global Women's/Youth Forum President & Secretary
//   cabinet           → none of the new entries (regional VCs/VPs/Asso. roles aren't Cabinet)
//   honorary          → Goodwill Ambassador
// Confirm against the officially approved list before going live.

export type Level = 'global' | 'regional' | 'provincial' | 'council';
export type Body =
  | 'office-bearers'
  | 'executive-council'
  | 'cabinet'
  | 'advisory-board'
  | 'honorary';

export interface Person {
  id: string;
  name: string;
  alias?: string;   // e.g. 'Jiji'
  photo?: string;   // missing → shared placeholder
}

export interface Appointment {
  personId: string;
  designation: string;
  level: Level;
  unit: string;
  parentRegion?: string;
  bodies: Body[];
  order: number;        // display order within its unit
  term?: string;
  votingRights?: boolean; // false → "Without Voting Rights" badge
  note?: string;
}

export const TERM = '2026–28';

// Display order for the Global Office Bearers section
export const GLOBAL_OFFICE_BEARER_ORDER = [
  'Chairman',
  'Vice Chairman',
  'President',
  'Vice President',
  'General Secretary',
  'Associate Secretary',
  'Treasurer',
  'Associate Treasurer',
] as const;

// Within a province/region, roles show in this order
export const UNIT_ROLE_ORDER = [
  'Chairman', 'Vice Chairman', 'President', 'Vice President',
  'Secretary', 'Associate Secretary', 'Treasurer', 'Associate Treasurer',
] as const;

export const newPeople: Person[] = [
  { id: 'sunilkumar-sankunny', name: 'Sunilkumar Sankunny', photo: '/images/leadership/sunilkumar-sankunny.webp' },
  { id: 'bindu-sunil', name: 'Bindu Sunil', photo: '/images/leadership/bindu-sunil.webp' },
  { id: 'sumi-raj', name: 'Sumi Raj', photo: '/images/leadership/sumi-raj.webp' },
  { id: 'joys-augustine', name: 'Joys Augustine', photo: '/images/leadership/joys-augustine.webp' },
  { id: 'roy-mathew-perayil', name: 'Roy Mathew Perayil', photo: '/images/leadership/roy-mathew-perayil.webp' },
  { id: 'george-purappanthanam', name: 'George Purappanthanam', photo: '/images/leadership/george-purappanthanam.webp' },
  { id: 'cyril-thengumpallil', name: 'Cyril Thengumpallil', photo: '/images/leadership/cyril-thengumpallil.webp' },
  { id: 'babu-elambasseril', name: 'Babu Elambasseril', photo: '/images/leadership/babu-elambasseril.webp' },
  { id: 'jens-kumpiluvelil', name: 'Jens Kumpiluvelil', photo: '/images/leadership/jens-kumpiluvelil.webp' },
  { id: 'rhythwik-muthachikandy', name: 'Rhythwik Muthachikandy', photo: '/images/leadership/rhythwik-muthachikandy.webp' },
  { id: 'rakesh-d-nair', name: 'Rakesh D Nair', photo: '/images/leadership/rakesh-d-nair.webp' },
  { id: 'jeena-john', name: 'Jeena John', photo: '/images/leadership/jeena-john.webp' },
  { id: 'subin-philip', name: 'Subin Philip', photo: '/images/leadership/subin-philip.webp' },
  { id: 'maria-varghese', name: 'Maria Varghese', photo: '/images/leadership/maria-varghese.webp' },
  { id: 'rajesh-sivathanu-pillai', name: 'Rajesh Sivathanu Pillai', photo: '/images/leadership/rajesh-sivathanu-pillai.webp' },
  { id: 'dhanesh-krishna', name: 'Dhanesh Krishna', photo: '/images/leadership/dhanesh-krishna.webp' },
  { id: 'thomson-kaipada', name: 'Thomson Kaipada', photo: '/images/leadership/thomson-kaipada.webp' },
  { id: 'anson-jose-chakiyath', name: 'Anson Jose Chakiyath', photo: '/images/leadership/anson-jose-chakiyath.webp' },
  { id: 'saibin-palatty', name: 'Saibin Palatty', photo: '/images/leadership/saibin-palatty.webp' },
  { id: 'babu-thottapilly', name: 'Babu Thottapilly', photo: '/images/leadership/babu-thottapilly.webp' },
  { id: 'sruthy-gomez', name: 'Sruthy Gomez', photo: '/images/leadership/sruthy-gomez.webp' },
  { id: 'rahul-manoharan', name: 'Rahul Manoharan', photo: '/images/leadership/rahul-manoharan.webp' },
  { id: 'anil-paul-kunnakattu', name: 'Anil Paul Kunnakattu', photo: '/images/leadership/anil-paul-kunnakattu.webp' },
  { id: 'pradeep-joseph-thodupuzha', name: 'Pradeep Joseph Thodupuzha', photo: '/images/leadership/pradeep-joseph-thodupuzha.webp' },
  { id: 'joby-george', name: 'Joby George', photo: '/images/leadership/joby-george.webp' },
  { id: 'sunny-kattappana', name: 'Sunny Kattappana', photo: '/images/leadership/sunny-kattappana.webp' },
  { id: 'lidheeshraj-p-thomas', name: 'Lidheeshraj P Thomas', photo: '/images/leadership/lidheeshraj-p-thomas.webp' },
  { id: 'sebastian-joseph', name: 'Sebastian Joseph', alias: 'Jiji', photo: '/images/leadership/sebastian-joseph.webp' },
  { id: 'simon-mathew', name: 'Simon Mathew', photo: '/images/leadership/simon-mathew.webp' },
  { id: 'sajith-thomas', name: 'Sajith Thomas', photo: '/images/leadership/sajith-thomas.webp' },
  { id: 'raju-kunnakattu', name: 'Raju Kunnakattu', photo: '/images/leadership/raju-kunnakattu.webp' },
  { id: 'antony-thevarpadam', name: 'Antony Thevarpadam', photo: '/images/leadership/antony-thevarpadam.webp' },
  { id: 'johnson-thengumpallil', name: 'Johnson Thengumpallil', photo: '/images/leadership/johnson-thengumpallil.webp' },
  { id: 'thomas-arambankudy', name: 'Thomas Arambankudy', photo: '/images/leadership/thomas-arambankudy.webp' },
  { id: 'george-kurian-kollamparambil', name: 'George Kurian Kollamparambil', photo: '/images/leadership/george-kurian-kollamparambil.webp' },
  { id: 'deepu-sreedhar', name: 'Deepu Sreedhar', photo: '/images/leadership/deepu-sreedhar.webp' },
  { id: 'jaison-joseph', name: 'Jaison Joseph', photo: '/images/leadership/jaison-joseph.webp' },
  { id: 'james-mathew', name: 'James Mathew', photo: '/images/leadership/james-mathew.webp' },
  { id: 'liya-cherian', name: 'Liya Cherian', photo: '/images/leadership/liya-cherian.webp' },
  { id: 'amaya-sony', name: 'Amaya Sony', photo: '/images/leadership/amaya-sony.webp' },
  { id: 'paul-varghese', name: 'Paul Varghese', photo: '/images/leadership/paul-varghese.webp' },
  { id: 'alrin-regi', name: 'Alrin Regi', photo: '/images/leadership/alrin-regi.webp' },
  { id: 'joseph-mathew', name: 'Joseph Mathew', photo: '/images/leadership/joseph-mathew.webp' },
  { id: 'lissy-biju', name: 'Lissy Biju', photo: '/images/leadership/lissy-biju.webp' },
];

export const newAppointments: Appointment[] = [
  { personId: 'sunilkumar-sankunny', designation: 'Chairman', level: 'provincial', unit: 'Brampton Province', parentRegion: 'America', bodies: [], order: 1, term: TERM },
  { personId: 'bindu-sunil', designation: 'President', level: 'provincial', unit: 'Brampton Province', parentRegion: 'America', bodies: ['executive-council'], order: 2, term: TERM },
  { personId: 'sumi-raj', designation: 'Secretary', level: 'provincial', unit: 'Brampton Province', parentRegion: 'America', bodies: [], order: 3, term: TERM },
  { personId: 'joys-augustine', designation: 'Treasurer', level: 'provincial', unit: 'Brampton Province', parentRegion: 'America', bodies: [], order: 4, term: TERM },
  { personId: 'roy-mathew-perayil', designation: 'Chairman', level: 'provincial', unit: 'Ireland Province', parentRegion: 'Europe', bodies: [], order: 1, term: TERM },
  { personId: 'george-purappanthanam', designation: 'Secretary', level: 'provincial', unit: 'Ireland Province', parentRegion: 'Europe', bodies: [], order: 2, term: TERM },
  { personId: 'cyril-thengumpallil', designation: 'Treasurer', level: 'provincial', unit: 'Ireland Province', parentRegion: 'Europe', bodies: [], order: 3, term: TERM },
  { personId: 'babu-elambasseril', designation: 'Chairman', level: 'provincial', unit: 'German Province', parentRegion: 'Europe', bodies: [], order: 1, term: TERM },
  { personId: 'jens-kumpiluvelil', designation: 'Secretary', level: 'provincial', unit: 'German Province', parentRegion: 'Europe', bodies: [], order: 2, term: TERM },
  { personId: 'rhythwik-muthachikandy', designation: 'Treasurer', level: 'provincial', unit: 'German Province', parentRegion: 'Europe', bodies: [], order: 3, term: TERM },
  { personId: 'rakesh-d-nair', designation: 'Chairman', level: 'provincial', unit: 'Sussex Province', parentRegion: 'Europe', bodies: [], order: 1, term: TERM },
  { personId: 'jeena-john', designation: 'President', level: 'provincial', unit: 'Sussex Province', parentRegion: 'Europe', bodies: ['executive-council'], order: 2, term: TERM },
  { personId: 'subin-philip', designation: 'Secretary', level: 'provincial', unit: 'Sussex Province', parentRegion: 'Europe', bodies: [], order: 3, term: TERM },
  { personId: 'maria-varghese', designation: 'Treasurer', level: 'provincial', unit: 'Sussex Province', parentRegion: 'Europe', bodies: [], order: 4, term: TERM },
  { personId: 'rajesh-sivathanu-pillai', designation: 'Chairman', level: 'provincial', unit: 'Baden-Württemberg Province', parentRegion: 'Europe', bodies: [], order: 1, term: TERM },
  { personId: 'dhanesh-krishna', designation: 'President', level: 'provincial', unit: 'Baden-Württemberg Province', parentRegion: 'Europe', bodies: ['executive-council'], order: 2, term: TERM },
  { personId: 'thomson-kaipada', designation: 'Secretary', level: 'provincial', unit: 'Baden-Württemberg Province', parentRegion: 'Europe', bodies: [], order: 3, term: TERM },
  { personId: 'anson-jose-chakiyath', designation: 'Treasurer', level: 'provincial', unit: 'Baden-Württemberg Province', parentRegion: 'Europe', bodies: [], order: 4, term: TERM },
  { personId: 'saibin-palatty', designation: 'Chairman', level: 'provincial', unit: 'UK Province', parentRegion: 'Europe', bodies: [], order: 1, term: TERM },
  { personId: 'babu-thottapilly', designation: 'President', level: 'provincial', unit: 'UK Province', parentRegion: 'Europe', bodies: ['executive-council'], order: 2, term: TERM },
  { personId: 'sruthy-gomez', designation: 'Secretary', level: 'provincial', unit: 'UK Province', parentRegion: 'Europe', bodies: [], order: 3, term: TERM },
  { personId: 'rahul-manoharan', designation: 'Treasurer', level: 'provincial', unit: 'UK Province', parentRegion: 'Europe', bodies: [], order: 4, term: TERM },
  { personId: 'anil-paul-kunnakattu', designation: 'Chairman', level: 'provincial', unit: 'Belfast Province', parentRegion: 'Europe', bodies: [], order: 1, term: TERM },
  { personId: 'pradeep-joseph-thodupuzha', designation: 'President', level: 'provincial', unit: 'Belfast Province', parentRegion: 'Europe', bodies: ['executive-council'], order: 2, term: TERM },
  { personId: 'joby-george', designation: 'Secretary', level: 'provincial', unit: 'Belfast Province', parentRegion: 'Europe', bodies: [], order: 3, term: TERM },
  { personId: 'sunny-kattappana', designation: 'Treasurer', level: 'provincial', unit: 'Belfast Province', parentRegion: 'Europe', bodies: [], order: 4, term: TERM },
  { personId: 'lidheeshraj-p-thomas', designation: 'Chairman', level: 'provincial', unit: 'UK North West Province', parentRegion: 'Europe', bodies: [], order: 1, term: TERM, note: 'Founder Member' },
  { personId: 'sebastian-joseph', designation: 'President', level: 'provincial', unit: 'UK North West Province', parentRegion: 'Europe', bodies: ['executive-council'], order: 2, term: TERM },
  { personId: 'simon-mathew', designation: 'Secretary', level: 'provincial', unit: 'UK North West Province', parentRegion: 'Europe', bodies: [], order: 3, term: TERM },
  { personId: 'sajith-thomas', designation: 'Treasurer', level: 'provincial', unit: 'UK North West Province', parentRegion: 'Europe', bodies: [], order: 4, term: TERM },
  { personId: 'raju-kunnakattu', designation: 'Vice Chairman', level: 'regional', unit: 'Europe Region', bodies: [], order: 1, term: TERM },
  { personId: 'antony-thevarpadam', designation: 'Vice Chairman', level: 'regional', unit: 'Europe Region', bodies: [], order: 2, term: TERM },
  { personId: 'johnson-thengumpallil', designation: 'Vice Chairman', level: 'regional', unit: 'Europe Region', bodies: [], order: 3, term: TERM },
  { personId: 'thomas-arambankudy', designation: 'Vice President', level: 'regional', unit: 'Europe Region', bodies: [], order: 4, term: TERM },
  { personId: 'george-kurian-kollamparambil', designation: 'Vice President', level: 'regional', unit: 'Europe Region', bodies: [], order: 5, term: TERM },
  { personId: 'deepu-sreedhar', designation: 'Vice President', level: 'regional', unit: 'Europe Region', bodies: [], order: 6, term: TERM },
  { personId: 'jaison-joseph', designation: 'Associate Secretary', level: 'regional', unit: 'Europe Region', bodies: [], order: 7, term: TERM },
  { personId: 'james-mathew', designation: 'Associate Treasurer', level: 'regional', unit: 'Europe Region', bodies: [], order: 8, term: TERM },
  { personId: 'liya-cherian', designation: 'President', level: 'global', unit: 'Global Women\'s Forum', bodies: ['executive-council'], order: 1, term: TERM },
  { personId: 'amaya-sony', designation: 'Secretary', level: 'global', unit: 'Global Women\'s Forum', bodies: ['executive-council'], order: 2, term: TERM },
  { personId: 'paul-varghese', designation: 'President', level: 'global', unit: 'Global Youth Forum', bodies: ['executive-council'], order: 1, term: TERM },
  { personId: 'alrin-regi', designation: 'Secretary', level: 'global', unit: 'Global Youth Forum', bodies: ['executive-council'], order: 2, term: TERM },
  { personId: 'joseph-mathew', designation: 'Goodwill Ambassador', level: 'global', unit: 'Global', bodies: ['honorary'], order: 1, term: TERM },
  { personId: 'lissy-biju', designation: 'Treasurer', level: 'council', unit: 'Kerala Council', bodies: [], order: 1, term: TERM },
];