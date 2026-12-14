// rules-combat.js — the forecast contract and its resolution.
// forecast() is the single source of truth: the card the player reads is
// built from the same numbers resolveAttack() rolls against, line by line
// (base / cover / flank / height / mark / ford exposure), so a miss always
// explains itself and the preview never lies.

import { G, rng, tileAt, terrainAt, unitAt, heroes, say, checkEnd } from './state.js';
import { manhattan } from './rules-pathfinding.js';

export function isFlanked(attacker, defender) {
  // A second ally of the attacker pressed against the defender opens it up.
  return G.units.some((u) => u.hp > 0 && u.side === attacker.side && u.id !== attacker.id
    && manhattan(u.x, u.y, defender.x, defender.y) === 1);
}

export function shieldWallCover(defender) {
  if (defender.side !== 'hero') return 0;
  const guarded = heroes().some((u) => u.kind === 'bulwark' && u.id !== defender.id
    && manhattan(u.x, u.y, defender.x, defender.y) === 1);
  return guarded ? 10 : 0;
}

export function critChance(attacker, defender) {
  let crit = 10;
  if (defender.marked && attacker.side === 'hero') crit = G.relics.has('sigil') ? 40 : 25;
  return crit;
}

// The full breakdown the forecast card prints.
export function forecast(attacker, defender) {
  const lines = [{ label: 'Base aim', value: 85 }];
  const ground = terrainAt(defender.x, defender.y);
  if (ground.cover) lines.push({ label: `${ground.name} cover`, value: -ground.cover });
  if (ground.exposed) lines.push({ label: 'Exposed in the ford', value: ground.exposed });
  const wall = shieldWallCover(defender);
  if (wall) lines.push({ label: 'Shield Wall', value: -wall });
  if (tileAt(attacker.x, attacker.y) === 'H') lines.push({ label: 'High ground', value: 10 });
  if (isFlanked(attacker, defender)) lines.push({ label: 'Flanked', value: 15 });
  if (defender.marked && attacker.side === 'hero') lines.push({ label: 'Marked target', value: 20 });
  const raw = lines.reduce((s, l) => s + l.value, 0);
  const hit = Math.max(35, Math.min(100, raw));
  const crit = critChance(attacker, defender);
  const counter = defender.hp > 0 && defender.rangeMin === 1
    && manhattan(attacker.x, attacker.y, defender.x, defender.y) <= defender.rangeMax
    ? defender.dmg : 0;
  return {
    lines, hit, crit,
    dmgMin: Math.max(1, attacker.dmg - 1), dmgMax: attacker.dmg + 2,
    counter, lethal: attacker.dmg - 1 >= defender.hp,
  };
}

function floatText(x, y, text, color) {
  G.floats.push({ x, y, text, color, born: G.time });
}

export function hurt(unit, amount, why) {
  if (unit.hp <= 0) return;
  unit.hp = Math.max(0, unit.hp - amount);
  unit.flash = 1;
  floatText(unit.x, unit.y, `-${amount}`, unit.side === 'hero' ? '#ff8a80' : '#ffd54f');
  if (unit.hp === 0) {
    say(`${unit.name} ${unit.side === 'hero' ? 'has fallen' : 'dissolves into silt'}${why ? ` — ${why}` : ''}.`);
    unit.marked = false;
    unit.intent = null;
  }
  checkEnd();
}

// Shove / wave / tide-bolt displacement. River and ember punish the landing.
export function pushUnit(unit, dx, dy) {
  if (unit.kind === 'brute' || unit.kind === 'leviathan') {
    say(`${unit.name} is too heavy to move.`);
    return false;
  }
  const nx = unit.x + dx, ny = unit.y + dy;
  const ch = tileAt(nx, ny);
  if (!ch || unitAt(nx, ny)) { say(`${unit.name} is braced against the push.`); return false; }
  if (ch === '~') {
    unit.x = nx; unit.y = ny; unit.drawX = nx; unit.drawY = ny;
    say(`${unit.name} is hurled into the river!`);
    hurt(unit, 8, 'the current takes it');
    if (unit.hp > 0) { // scramble to the nearest bank, half-drowned
      const bank = [[1, 0], [-1, 0], [0, 1], [0, -1]]
        .map(([ox, oy]) => ({ x: nx + ox, y: ny + oy }))
        .find((p) => tileAt(p.x, p.y) && tileAt(p.x, p.y) !== '~' && !unitAt(p.x, p.y));
      if (bank) { unit.x = bank.x; unit.y = bank.y; }
    }
    return true;
  }
  unit.x = nx; unit.y = ny;
  if (ch === 'e' || G.burning.has(`${nx},${ny}`)) {
    say(`${unit.name} lands in the embers!`);
    hurt(unit, 4, 'burned');
  }
  return true;
}

export function resolveAttack(attacker, defender) {
  const f = forecast(attacker, defender);
  const roll = Math.floor(rng() * 100);
  if (roll >= f.hit) {
    const worst = f.lines.filter((l) => l.value < 0).sort((a, b) => a.value - b.value)[0];
    floatText(defender.x, defender.y, 'MISS', '#eceff1');
    say(`${attacker.name} misses ${defender.name}${worst ? ` — ${worst.label.toLowerCase()} saved it` : ''} (${f.hit}% to hit).`);
    return { hit: false, f };
  }
  const crit = rng() * 100 < f.crit;
  let dmg = f.dmgMin + Math.floor(rng() * (f.dmgMax - f.dmgMin + 1));
  if (crit) dmg = Math.round(dmg * 1.5);
  say(`${attacker.name} ${crit ? 'CRITS' : 'hits'} ${defender.name} for ${dmg}.`);
  if (crit) floatText(defender.x, defender.y - 0.4, 'CRIT!', '#ff5252');
  hurt(defender, dmg);
  // Tide bolt carries the current with it.
  if (attacker.kind === 'tidecaller' && defender.hp > 0) {
    const dx = Math.sign(defender.x - attacker.x), dy = Math.sign(defender.y - attacker.y);
    if (Math.abs(defender.x - attacker.x) >= Math.abs(defender.y - attacker.y)) pushUnit(defender, dx, 0);
    else pushUnit(defender, 0, dy);
  }
  if (f.counter && defender.hp > 0 && attacker.hp > 0) {
    say(`${defender.name} counters for ${f.counter}.`);
    hurt(attacker, f.counter);
  }
  return { hit: true, crit, dmg, f };
}

// Area damage (ember flask cross, ignite 3x3, leviathan slam). Deterministic
// amount, exactly as telegraphed — area fire does not roll to hit.
export function areaDamage(cx, cy, radius, dmg, sourceName, ignites = false) {
  let struck = 0;
  for (const u of [...G.units]) {
    if (u.hp <= 0) continue;
    if (Math.max(Math.abs(u.x - cx), Math.abs(u.y - cy)) <= radius) {
      hurt(u, dmg, sourceName);
      struck++;
    }
  }
  if (ignites) {
    for (let y = cy - radius; y <= cy + radius; y++) {
      for (let x = cx - radius; x <= cx + radius; x++) {
        if (tileAt(x, y) === 'T') G.burning.add(`${x},${y}`);
      }
    }
  }
  return struck;
}

// Start-of-turn terrain: ember beds and burning pinewood bite; aura mends.
export function applyTurnStartEffects() {
  for (const u of [...G.units]) {
    if (u.hp <= 0) continue;
    if (tileAt(u.x, u.y) === 'e' || G.burning.has(`${u.x},${u.y}`)) {
      say(`${u.name} burns where it stands.`);
      hurt(u, 4, 'the fire');
    }
  }
  if (G.relics.has('tideheart')) {
    const caller = heroes().find((u) => u.kind === 'tidecaller');
    if (caller) {
      for (const u of heroes()) {
        if (u.id !== caller.id && manhattan(u.x, u.y, caller.x, caller.y) === 1 && u.hp < u.maxHp) {
          u.hp = Math.min(u.maxHp, u.hp + 3);
          floatText(u.x, u.y, '+3', '#81d4fa');
        }
      }
    }
  }
}
