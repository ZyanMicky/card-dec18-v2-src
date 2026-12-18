// duel-engine.js — seeded RNG, duel state, resonance rules and enemy AI.
import { buildDeck, DUELISTS } from './card-data.js';

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(cards, rng) {
  const out = [...cards];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export class Duel {
  constructor(seed = 20261218) {
    this.rng = makeRng(seed);
    this.seed = seed;
    this.duelIndex = 0;
    this.playerHp = 60;
    this.playerMax = 60;
    this.wins = 0;
    this.bestCombo = 0;
    this.cardsPlayed = 0;
    this.damageDealt = 0;
    this.startDuel(0, true);
  }

  startDuel(index, fresh = false) {
    this.duelIndex = index;
    const foe = DUELISTS[index];
    this.enemy = { ...foe, maxHp: foe.hp, hp: foe.hp, block: 0, moveIndex: 0 };
    if (!fresh) this.playerHp = Math.min(this.playerMax, this.playerHp + 14);
    this.playerBlock = 0;
    this.turn = 1;
    this.energyMax = 3;
    this.energy = 3;
    this.deck = shuffled(buildDeck(), this.rng);
    this.hand = [];
    this.discard = [];
    this.chainSuit = null;
    this.chain = 0;
    this.lastPlayed = null;
    this.over = null;
    this.log = [`Duel ${index + 1}: ${foe.name} steps onto the table!`];
    this.drawCards(5);
  }

  intent() {
    return this.enemy.moves[this.enemy.moveIndex % this.enemy.moves.length];
  }

  drawCards(n) {
    for (let i = 0; i < n; i++) {
      if (this.hand.length >= 7) return;
      if (!this.deck.length) {
        this.deck = shuffled(this.discard, this.rng);
        this.discard = [];
        if (!this.deck.length) return;
        this.log.push('Discard reshuffled into a fresh deck.');
      }
      this.hand.push(this.deck.pop());
    }
  }

  resonanceBonus() {
    return this.chain > 1 ? (this.chain - 1) * 3 : 0;
  }

  canPlay(card) {
    return !this.over && card.cost <= this.energy;
  }

  playCard(uid) {
    const at = this.hand.findIndex((c) => c.uid === uid);
    if (at < 0) return null;
    const card = this.hand[at];
    if (!this.canPlay(card)) return null;
    this.hand.splice(at, 1);
    this.energy -= card.cost;
    this.cardsPlayed++;
    if (this.chainSuit === card.suit) this.chain++;
    else { this.chainSuit = card.suit; this.chain = 1; }
    this.bestCombo = Math.max(this.bestCombo, this.chain);
    const bonus = this.resonanceBonus();
    const events = [];
    let damage = 0;
    if (card.kind === 'strike' || (card.kind === 'trick' && card.power > 0)) {
      damage = card.power + bonus;
      const absorbed = Math.min(this.enemy.block, damage);
      this.enemy.block -= absorbed;
      const dealt = damage - absorbed;
      this.enemy.hp = Math.max(0, this.enemy.hp - dealt);
      this.damageDealt += dealt;
      events.push({ type: 'hit-enemy', amount: dealt, blocked: absorbed, combo: this.chain });
    }
    if (card.kind === 'guard') {
      const gained = card.power + bonus;
      this.playerBlock += gained;
      events.push({ type: 'block', amount: gained, combo: this.chain });
    }
    if (card.block) { this.playerBlock += card.block; events.push({ type: 'block', amount: card.block, combo: this.chain }); }
    if (card.heal) {
      const healed = Math.min(this.playerMax - this.playerHp, card.heal);
      this.playerHp += healed;
      events.push({ type: 'heal', amount: healed, combo: this.chain });
    }
    if (card.energy) { this.energy += card.energy; events.push({ type: 'energy', amount: card.energy, combo: this.chain }); }
    if (card.draw) this.drawCards(card.draw);
    this.discard.push(card);
    this.lastPlayed = card;
    const comboText = this.chain > 1 ? ` RESONANCE ×${this.chain} (+${bonus})!` : '';
    this.log.push(`You played ${card.name}.${damage ? ` ${damage} damage.` : ''}${comboText}`);
    if (this.enemy.hp <= 0) {
      this.over = 'won';
      this.wins++;
      this.log.push(`${this.enemy.name} is defeated!`);
    }
    return { card, events, damage };
  }

  endTurn() {
    if (this.over) return [];
    this.discard.push(...this.hand);
    this.hand = [];
    this.chain = 0;
    this.chainSuit = null;
    const move = this.intent();
    this.enemy.moveIndex++;
    const events = [];
    this.enemy.block = 0;
    if (move.kind === 'strike') {
      const absorbed = Math.min(this.playerBlock, move.power);
      this.playerBlock -= absorbed;
      const dealt = move.power - absorbed;
      this.playerHp = Math.max(0, this.playerHp - dealt);
      events.push({ type: 'hit-player', amount: dealt, blocked: absorbed });
      this.log.push(`${this.enemy.name} strikes for ${move.power}${absorbed ? ` (${absorbed} blocked)` : ''}.`);
    } else if (move.kind === 'guard') {
      this.enemy.block = move.power;
      events.push({ type: 'enemy-block', amount: move.power });
      this.log.push(`${this.enemy.name} raises ${move.power} Block.`);
    } else if (move.kind === 'heal') {
      const healed = Math.min(this.enemy.maxHp - this.enemy.hp, move.power);
      this.enemy.hp += healed;
      events.push({ type: 'enemy-heal', amount: healed });
      this.log.push(`${this.enemy.name} heals ${healed} HP.`);
    }
    if (this.playerHp <= 0) {
      this.over = 'lost';
      this.log.push('You fall. The table goes dark.');
      return events;
    }
    this.turn++;
    this.energyMax = Math.min(5, 2 + this.turn);
    this.energy = this.energyMax;
    this.playerBlock = 0;
    this.drawCards(5);
    return events;
  }

  nextDuel() {
    if (this.duelIndex + 1 < DUELISTS.length) this.startDuel(this.duelIndex + 1);
  }

  rematch() {
    const keepWins = this.over === 'won' ? this.wins - 1 : this.wins;
    this.wins = Math.max(0, keepWins);
    this.playerHp = this.playerMax;
    this.startDuel(this.duelIndex, true);
    this.playerHp = this.playerMax;
  }
}
