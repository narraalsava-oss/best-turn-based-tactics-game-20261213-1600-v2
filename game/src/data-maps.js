// data-maps.js — the three mission maps and what every terrain tile does.
// Terrain is a rule, not a colour: cover, height, ford exposure and ember
// all feed the damage forecast, so the painted board is the tactics.

export const BOARD_W = 11;
export const BOARD_H = 8;

// move: movement points to enter (Infinity = impassable).
// cover: hit-chance penalty for shooting a unit standing here.
// exposed: hit-chance bonus against a unit standing here (the ford).
export const TERRAIN = {
  '.': { name: 'Meadow',        move: 1,        cover: 0,  note: 'Open ground.' },
  'p': { name: 'Dirt path',     move: 1,        cover: 0,  note: 'The old coast road.' },
  's': { name: 'Shingle bank',  move: 1,        cover: 0,  note: 'Wet stones by the water.' },
  'T': { name: 'Pinewood',      move: 2,        cover: 20, note: 'Cover -20 to be hit. Flammable.' },
  'H': { name: 'High ground',   move: 2,        cover: 0,  note: '+10 to hit and +1 range from above.' },
  'R': { name: 'Ruined wall',   move: 2,        cover: 20, note: 'Cover -20 to be hit. Blocks the tide.' },
  '~': { name: 'River',         move: Infinity, cover: 0,  note: 'Impassable. Pushed in: 8 damage.' },
  '=': { name: 'Bridge',        move: 1,        cover: 0,  note: 'The only dry crossing — hold it.' },
  'f': { name: 'Shallow ford',  move: 2,        cover: 0,  exposed: 10, note: 'Slow going, and exposed: +10 to be hit.' },
  'e': { name: 'Ember bed',     move: 1,        cover: 0,  note: 'Burns for 4 at turn start. Push foes in.' },
  'B': { name: 'Tide-beacon',   move: 1,        cover: 0,  note: 'Defend the lantern. If it falls, all falls.' },
};

export const MISSIONS = [
  {
    id: 0,
    name: 'Mission 1 · Beacon Ford',
    short: 'Beacon Ford',
    objective: 'Defend the beacon — rout the wraiths',
    intro: 'Wraiths cross at the bridge and the shallow ford. Red arrows show exactly where they will strike.',
    rows: [
      '.T..H.~.T..',
      '...T.s~s..H',
      '.pp..s~TR..',
      'pppppp=pp.T',
      '..B.Ts~s...',
      '.....s~.T.H',
      '.T.ppsfs...',
      '....Hs~s.T.',
    ],
    heroes: [
      ['bulwark', 4, 3], ['lancer', 3, 5], ['ranger', 4, 2],
      ['tidecaller', 1, 4], ['emberwright', 3, 6],
    ],
    foes: [
      ['husk', 7, 3], ['spitter', 7, 2], ['husk', 8, 4],
      ['brute', 9, 2], ['wraith', 9, 5], ['husk', 10, 6],
    ],
    beaconHp: 30,
  },
  {
    id: 1,
    name: 'Mission 2 · Emberwood',
    short: 'Emberwood',
    objective: 'Burn the wraiths out of the pinewood',
    intro: 'Dry pines, ember beds and a marked brute. The Emberwright turns the forest itself into a weapon.',
    rows: [
      '.TT..H.TT..',
      '.T..TT..T.H',
      '..T.ee.T.R.',
      'pp..T..TT..',
      '..B.Tee.T..',
      '.T...T..TT.',
      '..TT.e.T..H',
      '.T..H.TT...',
    ],
    heroes: [
      ['bulwark', 3, 3], ['lancer', 3, 5], ['ranger', 2, 2],
      ['tidecaller', 1, 4], ['emberwright', 4, 4],
    ],
    foes: [
      ['husk', 7, 3], ['husk', 8, 4], ['spitter', 9, 2], ['brute', 8, 5],
      ['wraith', 10, 3], ['spitter', 9, 6], ['husk', 6, 2],
    ],
    beaconHp: 30,
  },
  {
    id: 2,
    name: "Mission 3 · Leviathan's Hollow",
    short: "Leviathan's Hollow",
    objective: 'Slay the Silt Leviathan — mind the slam',
    intro: 'Something vast nests in the river. Its slam is telegraphed three tiles wide: be somewhere else.',
    rows: [
      '..T.H.~~.T.',
      '.R...s~~...',
      '.pp.pp==R..',
      '..T..s~~.H.',
      '..B.Ts~~...',
      '.T...s~~.T.',
      '..p.psff...',
      '....Hs~~.T.',
    ],
    heroes: [
      ['bulwark', 4, 4], ['lancer', 4, 3], ['ranger', 3, 2],
      ['tidecaller', 2, 5], ['emberwright', 3, 6],
    ],
    foes: [
      ['leviathan', 7, 3], ['husk', 9, 2], ['spitter', 9, 5],
      ['wraith', 10, 3], ['brute', 9, 4],
    ],
    beaconHp: 36,
  },
];
