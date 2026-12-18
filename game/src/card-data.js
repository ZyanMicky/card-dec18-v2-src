// card-data.js — suits, the 24-card deck recipe and the 5-duelist ladder.
export const SUITS = {
  ember: { name: 'EMBER', icon: '🔥', shape: '▲', color: '#ff5a2a', deep: '#7a1e05', glow: '#ffb347' },
  tide:  { name: 'TIDE',  icon: '🌊', shape: '●', color: '#1e9bff', deep: '#063a6e', glow: '#7fe3ff' },
  thorn: { name: 'THORN', icon: '🌿', shape: '◆', color: '#2fd35f', deep: '#0b4d24', glow: '#b6ff8a' },
  star:  { name: 'STAR',  icon: '✦',  shape: '✦', color: '#b45cff', deep: '#3d1166', glow: '#ffd76a' },
};

// kind: strike (damage), guard (block), trick (draw/heal/energy mixes)
export const CARD_LIBRARY = [
  { id: 'ember-jab',    suit: 'ember', name: 'Ember Jab',    cost: 1, kind: 'strike', power: 6,  text: 'Deal 6 damage.' },
  { id: 'ember-lance',  suit: 'ember', name: 'Flame Lance',  cost: 2, kind: 'strike', power: 11, text: 'Deal 11 damage.' },
  { id: 'ember-nova',   suit: 'ember', name: 'Nova Burst',   cost: 3, kind: 'strike', power: 17, text: 'Deal 17 damage.' },
  { id: 'ember-wall',   suit: 'ember', name: 'Cinder Wall',  cost: 1, kind: 'guard',  power: 8,  text: 'Gain 8 Block.' },
  { id: 'ember-spark',  suit: 'ember', name: 'Spark Surge',  cost: 0, kind: 'trick',  power: 3,  text: 'Deal 3. Draw 1.', draw: 1 },
  { id: 'ember-heart',  suit: 'ember', name: 'Phoenix Heart',cost: 2, kind: 'trick',  power: 0,  text: 'Heal 9. Gain 5 Block.', heal: 9, block: 5 },
  { id: 'tide-slap',    suit: 'tide',  name: 'Tide Slap',    cost: 1, kind: 'strike', power: 5,  text: 'Deal 5. Draw 1.', draw: 1 },
  { id: 'tide-spear',   suit: 'tide',  name: 'Riptide Spear',cost: 2, kind: 'strike', power: 10, text: 'Deal 10 damage.' },
  { id: 'tide-mael',    suit: 'tide',  name: 'Maelstrom',    cost: 3, kind: 'strike', power: 14, text: 'Deal 14. Draw 1.', draw: 1 },
  { id: 'tide-shell',   suit: 'tide',  name: 'Shell Guard',  cost: 1, kind: 'guard',  power: 9,  text: 'Gain 9 Block.' },
  { id: 'tide-mist',    suit: 'tide',  name: 'Mist Veil',    cost: 1, kind: 'guard',  power: 6,  text: 'Gain 6 Block. Draw 1.', draw: 1 },
  { id: 'tide-spring',  suit: 'tide',  name: 'Healing Spring',cost: 2, kind: 'trick', power: 0,  text: 'Heal 11.', heal: 11 },
  { id: 'thorn-sting',  suit: 'thorn', name: 'Thorn Sting',  cost: 1, kind: 'strike', power: 6,  text: 'Deal 6 damage.' },
  { id: 'thorn-whip',   suit: 'thorn', name: 'Vine Whip',    cost: 2, kind: 'strike', power: 9,  text: 'Deal 9. Gain 4 Block.', block: 4 },
  { id: 'thorn-ambush', suit: 'thorn', name: 'Ambush Bloom', cost: 3, kind: 'strike', power: 16, text: 'Deal 16 damage.' },
  { id: 'thorn-bark',   suit: 'thorn', name: 'Bark Shield',  cost: 1, kind: 'guard',  power: 8,  text: 'Gain 8 Block.' },
  { id: 'thorn-seed',   suit: 'thorn', name: 'Seed Scatter', cost: 0, kind: 'trick',  power: 0,  text: 'Draw 2 cards.', draw: 2 },
  { id: 'thorn-feast',  suit: 'thorn', name: 'Sun Feast',    cost: 2, kind: 'trick',  power: 4,  text: 'Deal 4. Heal 7.', heal: 7 },
  { id: 'star-bolt',    suit: 'star',  name: 'Star Bolt',    cost: 1, kind: 'strike', power: 7,  text: 'Deal 7 damage.' },
  { id: 'star-comet',   suit: 'star',  name: 'Comet Fall',   cost: 2, kind: 'strike', power: 12, text: 'Deal 12 damage.' },
  { id: 'star-supernova',suit:'star',  name: 'Supernova',    cost: 3, kind: 'strike', power: 19, text: 'Deal 19 damage.' },
  { id: 'star-aegis',   suit: 'star',  name: 'Astral Aegis', cost: 2, kind: 'guard',  power: 13, text: 'Gain 13 Block.' },
  { id: 'star-orbit',   suit: 'star',  name: 'Orbit Shift',  cost: 1, kind: 'trick',  power: 0,  text: 'Draw 1. +1 Energy.', draw: 1, energy: 1 },
  { id: 'star-eclipse', suit: 'star',  name: 'Eclipse',      cost: 2, kind: 'trick',  power: 8,  text: 'Deal 8. Gain 8 Block.', block: 8 },
];

export const DUELISTS = [
  { name: 'MIRA THE EMBERLING', title: 'Keeper of the First Flame', face: '🦊', suit: 'ember', hp: 48,
    moves: [ { kind: 'strike', power: 7 }, { kind: 'strike', power: 9 }, { kind: 'guard', power: 8 }, { kind: 'strike', power: 11 } ] },
  { name: 'CAPTAIN BRINE', title: 'Terror of the Shallow Seas', face: '🐙', suit: 'tide', hp: 58,
    moves: [ { kind: 'strike', power: 9 }, { kind: 'guard', power: 10 }, { kind: 'strike', power: 12 }, { kind: 'heal', power: 8 } ] },
  { name: 'THORNWITCH VEX', title: 'She Who Gardens Graves', face: '🦉', suit: 'thorn', hp: 66,
    moves: [ { kind: 'strike', power: 10 }, { kind: 'strike', power: 13 }, { kind: 'guard', power: 12 }, { kind: 'strike', power: 15 } ] },
  { name: 'ORION THE FALLEN', title: 'A Star That Refused to Die', face: '🐺', suit: 'star', hp: 76,
    moves: [ { kind: 'strike', power: 12 }, { kind: 'guard', power: 14 }, { kind: 'strike', power: 16 }, { kind: 'heal', power: 10 } ] },
  { name: 'THE ASTRAL SOVEREIGN', title: 'Champion of the Four Skies', face: '👑', suit: 'star', hp: 92,
    moves: [ { kind: 'strike', power: 14 }, { kind: 'strike', power: 17 }, { kind: 'guard', power: 16 }, { kind: 'strike', power: 20 }, { kind: 'heal', power: 12 } ] },
];

export function buildDeck() {
  return CARD_LIBRARY.map((card, i) => ({ ...card, uid: `${card.id}-${i}` }));
}
