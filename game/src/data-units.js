// data-units.js — five warden classes, four wraith kinds, the Leviathan,
// and the three relics. Silhouette, colour and role are one decision each:
// a class you cannot tell apart at thumbnail size is a class that fails.

export const CLASSES = {
  bulwark: {
    name: 'Bulwark', role: 'Shield wall · shove', hp: 34, move: 4,
    weapon: 'Mace', dmg: 9, rangeMin: 1, rangeMax: 1, color: '#e8b34b', dark: '#8a5a1d',
    ability: { name: 'Shove', cd: 2, desc: 'Push a foe 1 tile, 4 dmg. Rivers and embers finish the job.' },
    blurb: 'Tower shield. Adjacent allies gain cover; shoves wraiths into the river.',
  },
  lancer: {
    name: 'Lancer', role: 'Reach spear · pierce', hp: 26, move: 5,
    weapon: 'Tide-lance', dmg: 8, rangeMin: 1, rangeMax: 2, color: '#4fc3d9', dark: '#1d6a7d',
    ability: { name: 'Pierce', cd: 3, desc: 'Spear through two tiles in a line, 7 dmg to each foe.' },
    blurb: 'Strikes over the Bulwark\u2019s shoulder. Pierce skewers a whole rank.',
  },
  ranger: {
    name: 'Ranger', role: 'Longbow · mark', hp: 22, move: 5,
    weapon: 'Longbow', dmg: 8, rangeMin: 2, rangeMax: 4, color: '#7ec850', dark: '#3d6b22',
    ability: { name: 'Mark', cd: 2, desc: 'Mark a foe: allies +20 to hit it, crits bite deeper.' },
    blurb: 'Marks the target, then the whole squad cashes the bonus in.',
  },
  tidecaller: {
    name: 'Tidecaller', role: 'Heal · wave-push', hp: 22, move: 4,
    weapon: 'Tide bolt', dmg: 6, rangeMin: 1, rangeMax: 3, color: '#5b8def', dark: '#2c4a8f',
    ability: { name: 'Mend', cd: 2, desc: 'Restore 12 HP to an ally in range 3. Bolt pushes foes 1 tile.' },
    blurb: 'Mends wounds; her bolt shoves wraiths off bridges and into embers.',
  },
  emberwright: {
    name: 'Emberwright', role: 'Flask AoE · ignite', hp: 20, move: 4,
    weapon: 'Ember flask', dmg: 7, rangeMin: 2, rangeMax: 3, color: '#f0733a', dark: '#93350f',
    ability: { name: 'Ignite', cd: 3, desc: 'Lob fire 3x3: 6 dmg and pinewood catches and burns.' },
    blurb: 'Area fire. A flask into dry pinewood rewrites the whole flank.',
  },
};

export const FOES = {
  husk: {
    name: 'Silt Husk', hp: 18, move: 4, dmg: 7, rangeMin: 1, rangeMax: 1,
    color: '#9aa5b1', dark: '#4c565f', blurb: 'Drowned thrall. Claws whatever tile it telegraphed.',
  },
  spitter: {
    name: 'Brine Spitter', hp: 14, move: 3, dmg: 6, rangeMin: 2, rangeMax: 3,
    color: '#b8c94e', dark: '#5f6d1f', blurb: 'Lobs brine from the treeline. Fragile up close.',
  },
  brute: {
    name: 'Silt Brute', hp: 40, move: 3, dmg: 11, rangeMin: 1, rangeMax: 1,
    color: '#8d6e63', dark: '#4e342e', blurb: 'Too heavy to shove. Its telegraphed blow is 11 damage.',
  },
  wraith: {
    name: 'Mist Wraith', hp: 16, move: 6, dmg: 8, rangeMin: 1, rangeMax: 1,
    color: '#b39ddb', dark: '#5e35b1', blurb: 'Phases over river and wall alike. Hunts your back line.',
  },
  leviathan: {
    name: 'Silt Leviathan', hp: 90, move: 0, dmg: 14, rangeMin: 1, rangeMax: 2,
    color: '#2e7d6b', dark: '#123f36', blurb: 'Boss. Telegraphed 3x3 slam for 14 — or a bite for 12.',
  },
};

// Relics: pick 1 of 3 after a mission. Each one changes real numbers.
export const RELICS = [
  { id: 'swift', name: 'Swift Lanterns', icon: 'move',
    desc: '+1 Move for every warden, every mission.' },
  { id: 'sigil', name: 'Ember Sigil', icon: 'crit',
    desc: 'Crit chance vs Marked foes rises to 40%.' },
  { id: 'tideheart', name: 'Tideheart Aura', icon: 'heal',
    desc: 'Allies beside the Tidecaller heal 3 each turn.' },
];
