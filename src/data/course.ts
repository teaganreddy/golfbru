import bellville from './bellville.json';
import bluff from './bluff.json';
import dccChampionship from './dcc-championship.json';
import dccBeachwood from './dcc-beachwood.json';
import deZalze from './de-zalze.json';
import durbanville from './durbanville.json';
import kloof from './kloof.json';
import mountEdgecombeLakes from './mount-edgecombe-lakes.json';
import mountEdgecombeWoods from './mount-edgecombe-woods.json';
import mowbray from './mowbray.json';
import parow from './parow.json';
import reading from './reading.json';
import rondebosch from './rondebosch.json';
import royalDurban from './royal-durban.json';
import royalOak from './royal-oak.json';
import southbroom from './southbroom.json';
import stateMines from './state-mines.json';
import stellenbosch from './stellenbosch.json';
import umkomaas from './umkomaas.json';
import windsorPark from './windsor-park.json';
import zimbali from './zimbali.json';

export type LatLng = [number, number];

export type Hazard = {
  kind: 'bunker' | 'water';
  polygon: LatLng[];
};

export type Hole = {
  number: number;
  par: number;
  strokeIndex: number;
  tee: LatLng;
  green: { middle: LatLng; polygon: LatLng[]; elevation: number };
  hazards: Hazard[];
  path: LatLng[]; // tee to green along the line of play
  teeBoxes: LatLng[][];
  fairways: LatLng[][];
};

/** Rating and slope of one set of tees, for handicap maths. */
export type Tee = { id: string; name: string; colour: string; rating: number; slope: number };

export type Province = 'Western Cape' | 'Gauteng' | 'KwaZulu-Natal';
export const PROVINCES: Province[] = ['Western Cape', 'Gauteng', 'KwaZulu-Natal'];

export type Course = {
  id: string;
  name: string;
  area: string;
  province: Province;
  source: string;
  tees: Tee[];
  defaultTee: string;
  holes: Hole[];
};

type CourseData = Omit<Course, 'id' | 'area' | 'province' | 'tees' | 'defaultTee'>;

// JSON imports are typed loosely (number[] rather than [lat, lon]), so cast once here.
const data = (json: unknown) => json as CourseData;

const COLOURS = {
  Yellow: '#F2C230',
  White: '#FFFFFF',
  Blue: '#2F7DF6',
  Red: '#E5322D',
  Gold: '#C9A227',
  Green: '#12A150',
  Grey: '#9A9AA0',
} as const;

/** A men's tee, or with `ladies` the ladies' rating off the same colour. */
const t = (colour: keyof typeof COLOURS, rating: number, slope: number, ladies = false): Tee => ({
  id: ladies ? `${colour.toLowerCase()}-ladies` : colour.toLowerCase(),
  name: ladies ? `${colour} (ladies)` : colour,
  colour: COLOURS[colour],
  rating,
  slope,
});

// Courses added 9 Nov 2026 (OpenStreetMap survey). Ratings are from Hole19's course pages
// (the same figures we have for Mowbray) and still need checking against each club's card.
const more: Course[] = [
  {
    ...data(rondebosch),
    id: 'rondebosch',
    area: 'Rondebosch, CT',
    province: 'Western Cape',
    tees: [t('Yellow', 72.0, 128), t('White', 69.8, 124), t('Red', 73.5, 123, true)],
    defaultTee: 'white',
  },
  {
    ...data(bellville),
    id: 'bellville',
    area: 'Bellville, CT',
    province: 'Western Cape',
    tees: [t('White', 71.4, 135), t('Blue', 69.3, 127), t('Red', 66.4, 120), t('Red', 71.1, 125, true)],
    defaultTee: 'white',
  },
  {
    ...data(parow),
    id: 'parow',
    area: 'Parow, CT',
    province: 'Western Cape',
    tees: [t('White', 71.8, 126), t('Blue', 69.8, 121), t('Red', 67.9, 111), t('Red', 73.2, 123, true)],
    defaultTee: 'white',
  },
  {
    ...data(stellenbosch),
    id: 'stellenbosch',
    area: 'Stellenbosch',
    province: 'Western Cape',
    tees: [t('Yellow', 73.4, 129), t('White', 71.8, 124), t('Blue', 68.8, 116), t('Red', 66.5, 112), t('Red', 72.2, 117, true)],
    defaultTee: 'white',
  },
  {
    ...data(deZalze),
    id: 'de-zalze',
    area: 'Stellenbosch',
    province: 'Western Cape',
    tees: [
      t('Gold', 73.7, 138),
      t('White', 71.4, 137),
      t('Blue', 68.8, 126),
      t('Red', 66.7, 115),
      t('Green', 64.3, 104),
      t('Red', 72.1, 128, true),
    ],
    defaultTee: 'white',
  },
  {
    ...data(reading),
    id: 'reading',
    area: 'Alberton',
    province: 'Gauteng',
    tees: [t('White', 72.4, 132), t('Red', 71.7, 136, true)],
    defaultTee: 'white',
  },
  {
    ...data(royalOak),
    id: 'royal-oak',
    area: 'Brakpan',
    province: 'Gauteng',
    tees: [t('Yellow', 73.6, 130), t('White', 71.7, 126), t('Blue', 68.7, 121), t('Red', 72.2, 131, true)],
    defaultTee: 'white',
  },
  {
    ...data(stateMines),
    id: 'state-mines',
    area: 'Brakpan',
    province: 'Gauteng',
    tees: [t('Yellow', 73.6, 132), t('White', 73.1, 129), t('Blue', 71.3, 126), t('Red', 67.5, 118), t('Red', 73.5, 137, true)],
    defaultTee: 'white',
  },
  {
    ...data(royalDurban),
    id: 'royal-durban',
    area: 'Durban',
    province: 'KwaZulu-Natal',
    tees: [t('Yellow', 72.7, 124), t('White', 71.6, 119), t('Blue', 68.7, 116), t('Red', 72.7, 123, true)],
    defaultTee: 'white',
  },
  {
    ...data(dccBeachwood),
    id: 'dcc-beachwood',
    area: 'Durban',
    province: 'KwaZulu-Natal',
    tees: [t('Yellow', 72.0, 136), t('White', 71.2, 134), t('Blue', 68.8, 124), t('Red', 68.0, 121), t('Red', 73.9, 135, true)],
    defaultTee: 'white',
  },
  {
    ...data(mountEdgecombeLakes),
    id: 'mount-edgecombe-lakes',
    area: 'Mount Edgecombe',
    province: 'KwaZulu-Natal',
    // From the club's official scorecard (Teagan's PDF, 3 Dec 2026).
    tees: [t('Yellow', 72.6, 128), t('White', 70.4, 121), t('Blue', 68.5, 115), t('Red', 66.5, 110), t('Red', 71.5, 117, true)],
    defaultTee: 'white',
  },
  {
    ...data(umkomaas),
    id: 'umkomaas',
    area: 'Umkomaas',
    province: 'KwaZulu-Natal',
    tees: [t('Yellow', 69.8, 125), t('White', 69.0, 124), t('Red', 72.2, 128, true)],
    defaultTee: 'white',
  },
];

// KZN courses added 3 Dec 2026. Zimbali ratings are from the club's official scorecard; the
// others are from GolfRSA's course rating sheet (Jan 2021). Bluff has no Yellow rating there.
const kzn: Course[] = [
  {
    ...data(zimbali),
    id: 'zimbali',
    area: 'Ballito',
    province: 'KwaZulu-Natal',
    tees: [t('Yellow', 75.0, 130), t('White', 72.2, 129), t('Blue', 69.4, 129), t('Red', 67.5, 117), t('Red', 73.4, 127, true)],
    defaultTee: 'white',
  },
  {
    ...data(dccChampionship),
    id: 'dcc-championship',
    area: 'Durban',
    province: 'KwaZulu-Natal',
    tees: [t('Yellow', 73.4, 138), t('White', 72.0, 134), t('Blue', 69.7, 127), t('Red', 68.2, 123), t('Red', 74.1, 134, true)],
    defaultTee: 'white',
  },
  {
    ...data(windsorPark),
    id: 'windsor-park',
    area: 'Durban',
    province: 'KwaZulu-Natal',
    tees: [t('Yellow', 71.9, 130), t('White', 70.5, 127), t('Red', 68.0, 121), t('Red', 74.1, 130, true)],
    defaultTee: 'white',
  },
  {
    ...data(bluff),
    id: 'bluff',
    area: 'Bluff, Durban',
    province: 'KwaZulu-Natal',
    tees: [t('White', 72.1, 137), t('Blue', 68.8, 127), t('Red', 65.6, 119), t('Red', 70.8, 131, true)],
    defaultTee: 'white',
  },
  {
    ...data(kloof),
    id: 'kloof',
    area: 'Kloof',
    province: 'KwaZulu-Natal',
    // GolfRSA sheet, matched to the club card by tee name. The card's Green tee has no rating there.
    tees: [t('Yellow', 71.0, 130), t('White', 70.0, 129), t('Red', 66.5, 119), t('Red', 72.7, 131, true)],
    defaultTee: 'white',
  },
  {
    ...data(mountEdgecombeWoods),
    id: 'mount-edgecombe-woods',
    area: 'Mount Edgecombe',
    province: 'KwaZulu-Natal',
    // From the club's official scorecard (Teagan's PDF, 3 Dec 2026).
    tees: [t('Yellow', 71.8, 125), t('White', 70.1, 123), t('Blue', 67.7, 121), t('Red', 66.2, 117), t('Red', 72.0, 124, true)],
    defaultTee: 'white',
  },
  {
    ...data(southbroom),
    id: 'southbroom',
    area: 'Southbroom',
    province: 'KwaZulu-Natal',
    // Tees and slopes from the club's website (4 Dec 2026), ratings from GolfRSA's sheet, which
    // names the ladies' Red tee "Yellow(w)" and the ladies' Grey tee "Red(w)" (slopes match).
    tees: [t('White', 70.0, 129), t('Blue', 67.8, 126), t('Red', 72.1, 132, true), t('Grey', 69.7, 127, true)],
    defaultTee: 'white',
  },
];

export const courses: Course[] = [
  {
    ...data(mowbray),
    id: 'mowbray',
    area: 'Mowbray, CT',
    province: 'Western Cape',
    // "Re-Rate 1" figures from golfhandicapcalculator.co (Oct 2026); not yet checked against the club card.
    tees: [
      { id: 'yellow', name: 'Yellow', colour: '#F2C230', rating: 71.7, slope: 124 },
      { id: 'white', name: 'White', colour: '#FFFFFF', rating: 70.0, slope: 121 },
      { id: 'red', name: 'Red', colour: '#E5322D', rating: 67.3, slope: 116 },
      { id: 'red-ladies', name: 'Red (ladies)', colour: '#E5322D', rating: 73.1, slope: 124 },
    ],
    defaultTee: 'white',
  },
  {
    ...data(durbanville),
    id: 'durbanville',
    area: 'Durbanville, CT',
    province: 'Western Cape',
    // From 18birdies.com (Nov 2026), the only full set found; not yet checked against the club card.
    tees: [
      { id: 'white', name: 'White', colour: '#FFFFFF', rating: 73.1, slope: 123 },
      { id: 'blue', name: 'Blue', colour: '#2F7DF6', rating: 69.4, slope: 128 },
      { id: 'red', name: 'Red', colour: '#E5322D', rating: 66.6, slope: 117 },
      { id: 'red-ladies', name: 'Red (ladies)', colour: '#E5322D', rating: 72.1, slope: 120 },
    ],
    defaultTee: 'blue',
  },
  ...more,
  ...kzn,
];

export const getTee = (c: Course, id: string | undefined) =>
  c.tees.find((t) => t.id === id) ?? c.tees.find((t) => t.id === c.defaultTee) ?? c.tees[0];

export const getCourse = (id: string) => courses.find((c) => c.id === id) ?? courses[0];

/** Hole indexes in the order they're played, e.g. 10–18 then 1–9 for a back-nine start. */
export const playOrder = (c: Course, startIndex: number) =>
  c.holes.map((_, i) => (startIndex + i) % c.holes.length);

/** Handicap strokes received on a hole, from its stroke index. */
export const strokesReceived = (handicap: number | null, strokeIndex: number, holes = 18) => {
  if (!handicap || handicap <= 0) return 0;
  return Math.floor(handicap / holes) + (strokeIndex <= handicap % holes ? 1 : 0);
};
