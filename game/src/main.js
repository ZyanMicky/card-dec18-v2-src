// main.js — renders the duel table, wires mouse/keyboard and staged shots.
import { SUITS, DUELISTS } from './card-data.js';
import { Duel } from './duel-engine.js';
import { Fx, SoundBox } from './fx-sound.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
let duel = new Duel(seed);
let started = false;
let paused = false;
const fx = new Fx($('fx-canvas'));
const sound = new SoundBox();

function cardEl(card, index = -1, mini = false) {
  const suit = SUITS[card.suit];
  const el = document.createElement('div');
  el.className = 'card' + (mini ? ' mini' : '');
  el.style.setProperty('--suit', suit.color);
  el.style.setProperty('--deep', suit.deep);
  el.style.setProperty('--glow', suit.glow);
  if (index >= 0) el.style.animationDelay = `${index * 70}ms`;
  if (!mini && !duel.canPlay(card)) el.classList.add('unaffordable');
  if (!mini && duel.chainSuit === card.suit && duel.chain >= 1 && duel.canPlay(card)) el.classList.add('chain-next');
  const powerLabel = card.kind === 'guard' ? 'BLOCK' : card.kind === 'strike' ? 'DMG' : 'EFFECT';
  const powerValue = card.kind === 'trick' && !card.power ? '✦' : card.power;
  el.innerHTML = `
    <div class="cost">${card.cost}</div>
    <div class="suit-tag">${suit.shape} ${suit.name}</div>
    <div class="art"><div class="halo"></div><div class="glyph">${suit.icon}</div><div class="shape">${suit.shape}</div></div>
    <div class="name">${card.name}</div>
    <div class="power-row"><div class="power">${powerValue} <small>${powerLabel}</small></div></div>
    <div class="text">${card.text}</div>
    ${index >= 0 ? `<div class="key-hint">${index + 1}</div>` : ''}`;
  if (!mini) {
    el.title = `${card.name} — ${card.text}`;
    el.addEventListener('click', () => playFromHand(card.uid, el));
  }
  return el;
}

function intentText() {
  const move = duel.intent();
  if (move.kind === 'strike') return `⚔ INTENT: Strike for ${move.power} — block it or finish them first!`;
  if (move.kind === 'guard') return `🛡 INTENT: Guard +${move.power} Block — burst through or build your chain!`;
  return `💚 INTENT: Heal ${move.power} HP — race the damage now!`;
}

function renderLadder() {
  $('ladder').innerHTML = DUELISTS.map((d, i) => {
    const cls = i < duel.duelIndex || (duel.over === 'won' && i === duel.duelIndex) ? 'beaten'
      : i === duel.duelIndex ? 'current' : '';
    return `<div class="ladder-step ${cls}">${d.face} ${i + 1}</div>`;
  }).join('');
  const shortNames = ['MIRA', 'BRINE', 'VEX', 'ORION', 'SOVEREIGN'];
  $('title-ladder').innerHTML = DUELISTS.map((d, i) =>
    `<div class="title-foe"><span>${d.face}</span>${i + 1}. ${shortNames[i]}<br>${d.hp} HP</div>`).join('');
}

function render() {
  const foe = duel.enemy;
  $('enemy-face').textContent = foe.face;
  $('enemy-portrait').style.setProperty('--aura', SUITS[foe.suit].color + 'cc');
  $('enemy-name').textContent = foe.name;
  $('enemy-title').textContent = `${foe.title} · Duel ${duel.duelIndex + 1} of 5 · Wins ${duel.wins}/5`;
  $('enemy-hp-fill').style.width = `${(foe.hp / foe.maxHp) * 100}%`;
  $('enemy-hp-text').textContent = `${foe.hp} / ${foe.maxHp}`;
  $('enemy-block').textContent = `◆ BLOCK ${foe.block}`;
  $('intent').textContent = duel.over ? (duel.over === 'won' ? '🏆 Duel won!' : '💀 You have fallen') : intentText();
  $('enemy-hand').innerHTML = Array.from({ length: 4 }, () => '<div class="card-back">✦</div>').join('');
  $('player-hp-fill').style.width = `${(duel.playerHp / duel.playerMax) * 100}%`;
  $('player-hp-text').textContent = `${duel.playerHp} / ${duel.playerMax}`;
  $('player-block').textContent = `◆ BLOCK ${duel.playerBlock}`;
  $('energy-pips').innerHTML = Array.from({ length: duel.energyMax }, (_, i) =>
    `<div class="pip ${i < duel.energy ? 'on' : ''}">⚡</div>`).join('');
  $('turn-label').textContent = `TURN ${duel.turn}`;
  $('deck-count').textContent = `DECK ${duel.deck.length}`;
  $('discard-count').textContent = `DISCARD ${duel.discard.length}`;
  const banner = $('combo-banner');
  banner.classList.toggle('hot', duel.chain >= 2);
  $('combo-title').textContent = duel.chain >= 2
    ? `🔥 RESONANCE ×${duel.chain}  +${duel.resonanceBonus()} POWER`
    : 'RESONANCE ×1';
  $('combo-sub').textContent = duel.chain >= 1
    ? `Chain another ${SUITS[duel.chainSuit].name} ${SUITS[duel.chainSuit].icon} card to grow the combo!`
    : 'Chain the same suit: +3 power per link';
  $('log').innerHTML = duel.log.slice(-4).map((line) => `<div>${line}</div>`).join('');
  const slot = $('played-slot');
  slot.innerHTML = '';
  if (duel.lastPlayed) slot.appendChild(cardEl(duel.lastPlayed, -1, true));
  const hand = $('hand');
  hand.innerHTML = '';
  duel.hand.forEach((card, i) => hand.appendChild(cardEl(card, i)));
  $('end-turn').disabled = !started || paused || Boolean(duel.over);
  renderLadder();
}

function damagePop(text, x, y, cls = '') {
  const el = document.createElement('div');
  el.className = `damage-pop ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  $('damage-layer').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function showEvents(events, suitColor) {
  for (const ev of events) {
    if (ev.type === 'hit-enemy') {
      $('enemy-portrait').classList.remove('hurt');
      void $('enemy-portrait').offsetWidth;
      $('enemy-portrait').classList.add('hurt');
      damagePop(`-${ev.amount}`, 210, 120);
      fx.burst(300, 170, suitColor || '#ffb347', 46, 7);
      sound.hit();
    } else if (ev.type === 'hit-player') {
      damagePop(`-${ev.amount}`, 150, 430, 'hurt');
      fx.burst(220, 500, '#ff3b30', 40, 6);
      sound.hit();
    } else if (ev.type === 'block' || ev.type === 'enemy-block') {
      damagePop(`🛡 +${ev.amount}`, ev.type === 'block' ? 150 : 230, ev.type === 'block' ? 430 : 120, 'heal');
      sound.guard();
    } else if (ev.type === 'heal' || ev.type === 'enemy-heal') {
      damagePop(`+${ev.amount} HP`, ev.type === 'heal' ? 150 : 230, ev.type === 'heal' ? 430 : 120, 'heal');
      sound.heal();
    }
  }
}

function showEnd() {
  const won = duel.over === 'won';
  const champion = won && duel.duelIndex === DUELISTS.length - 1;
  $('end-screen').classList.remove('hidden');
  $('end-screen').classList.toggle('lost', !won);
  $('end-kicker').textContent = champion ? 'ALL 5 DUELISTS DEFEATED' : won ? `DUEL ${duel.duelIndex + 1} OF 5 WON` : `FELL IN DUEL ${duel.duelIndex + 1} OF 5`;
  $('end-title').textContent = champion ? '👑 CHAMPION!' : won ? '🏆 VICTORY!' : '💀 DEFEAT';
  $('end-stats').innerHTML =
    `Wins ${duel.wins}/5 · Best Resonance ×${Math.max(1, duel.bestCombo)}<br>` +
    `Cards played ${duel.cardsPlayed} · Damage dealt ${duel.damageDealt} · HP left ${duel.playerHp}/${duel.playerMax}`;
  $('next-btn').style.display = won && !champion ? '' : 'none';
  $('next-btn').textContent = won && !champion ? `▶ NEXT: ${DUELISTS[duel.duelIndex + 1].name}` : '';
  $('rematch-btn').textContent = champion ? '↻ PLAY AGAIN' : '↻ REMATCH THIS DUEL';
  if (won) { fx.confetti(); sound.win(); } else sound.lose();
}

function playFromHand(uid, el) {
  if (!started || paused || duel.over) return;
  const card = duel.hand.find((c) => c.uid === uid);
  if (!card || !duel.canPlay(card)) { damagePop('⚡ NOT ENOUGH ENERGY', 760, 330, 'hurt'); return; }
  const rect = el.getBoundingClientRect();
  const stage = $('stage').getBoundingClientRect();
  const fly = el.cloneNode(true);
  fly.classList.add('fly-card');
  fly.style.left = `${rect.left - stage.left}px`;
  fly.style.top = `${rect.top - stage.top}px`;
  fly.style.width = `${rect.width}px`;
  fly.style.height = `${rect.height}px`;
  $('stage').appendChild(fly);
  requestAnimationFrame(() => {
    fly.style.left = '560px'; fly.style.top = '300px';
    fly.style.transform = 'scale(.72) rotate(-4deg)'; fly.style.opacity = '.25';
  });
  setTimeout(() => fly.remove(), 460);
  const result = duel.playCard(uid);
  sound.play(duel.chain);
  render();
  if (result) showEvents(result.events, SUITS[result.card.suit].glow);
  if (duel.over) setTimeout(showEnd, 650);
}

function endTurn() {
  if (!started || paused || duel.over) return;
  const events = duel.endTurn();
  render();
  showEvents(events, '#ff3b30');
  if (duel.over) setTimeout(showEnd, 650);
}

function startGame() {
  started = true;
  paused = false;
  $('title-screen').classList.add('hidden');
  $('end-screen').classList.add('hidden');
  $('pause-screen').classList.add('hidden');
  render();
}

$('start-btn').addEventListener('click', startGame);
$('end-turn').addEventListener('click', endTurn);
$('help-btn').addEventListener('click', () => $('help-screen').classList.remove('hidden'));
$('help-close').addEventListener('click', () => $('help-screen').classList.add('hidden'));
$('pause-btn').addEventListener('click', () => { if (started) { paused = true; $('pause-screen').classList.remove('hidden'); render(); } });
$('resume-btn').addEventListener('click', () => { paused = false; $('pause-screen').classList.add('hidden'); render(); });
$('restart-btn').addEventListener('click', () => { duel = new Duel(seed); startGame(); });
$('sound-btn').addEventListener('click', (e) => { sound.muted = !sound.muted; e.target.textContent = sound.muted ? '✕ MUTED' : '♪ SOUND'; });
$('next-btn').addEventListener('click', () => { duel.nextDuel(); $('end-screen').classList.add('hidden'); render(); });
$('rematch-btn').addEventListener('click', () => {
  if (duel.over === 'won' && duel.duelIndex === DUELISTS.length - 1) duel = new Duel(seed);
  else duel.rematch();
  $('end-screen').classList.add('hidden');
  render();
});

window.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '7') {
    const card = duel.hand[Number(e.key) - 1];
    const el = $('hand').children[Number(e.key) - 1];
    if (card && el) playFromHand(card.uid, el);
  } else if (e.code === 'Space') { e.preventDefault(); started ? endTurn() : startGame(); }
  else if (e.key === 'Enter' && !started) startGame();
  else if (e.key.toLowerCase() === 'h') $('help-screen').classList.toggle('hidden');
  else if (e.key.toLowerCase() === 'p' && started) {
    paused = !paused;
    $('pause-screen').classList.toggle('hidden', !paused);
    render();
  } else if (e.key.toLowerCase() === 'r' && duel.over) $('rematch-btn').click();
});

// Deterministic staged states for screenshots: real game state, real renders.
function stageShot(name) {
  if (name === 'title') { render(); return; }
  started = true;
  $('title-screen').classList.add('hidden');
  if (name === 'cover' || name === 'combo') {
    // Mid-duel vs duelist 3: chain two EMBER cards for a hot resonance banner.
    duel.duelIndex = 2;
    duel.startDuel(2, true);
    duel.playerHp = 47; duel.enemy.hp = 31; duel.enemy.block = 0; duel.turn = 4; duel.wins = 2;
    duel.energyMax = 5; duel.energy = 5; duel.playerBlock = 8;
    const picks = ['ember-jab-0', 'ember-lance-1', 'ember-nova-2', 'star-comet-19', 'tide-shell-9', 'thorn-seed-16', 'star-aegis-21'];
    const byUid = new Map([...duel.deck, ...duel.hand].map((c) => [c.uid, c]));
    duel.hand = picks.map((uid) => byUid.get(uid));
    duel.deck = duel.deck.filter((c) => !picks.includes(c.uid));
    duel.playCard('ember-jab-0');
    duel.playCard('ember-lance-1');
    duel.energy = 4;
    duel.log.push('RESONANCE ×2 — one more EMBER card makes ×3!');
    render();
    damagePop('-14', 210, 120);
    fx.burst(300, 170, '#ffb347', 60, 8);
  } else if (name === 'win') {
    duel.duelIndex = 4;
    duel.startDuel(4, true);
    duel.playerHp = 38; duel.enemy.hp = 0; duel.over = 'won'; duel.wins = 5;
    duel.bestCombo = 4; duel.cardsPlayed = 41; duel.damageDealt = 312;
    duel.log.push('The Astral Sovereign bows. The Four Skies are yours!');
    render();
    showEnd();
  } else if (name === 'lose') {
    duel.duelIndex = 3;
    duel.startDuel(3, true);
    duel.playerHp = 0; duel.enemy.hp = 29; duel.over = 'lost'; duel.wins = 3;
    duel.bestCombo = 3; duel.cardsPlayed = 27; duel.damageDealt = 188;
    duel.log.push('Orion the Fallen howls over the darkened table.');
    render();
    showEnd();
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot); else render();
window.__astral = { get duel() { return duel; }, startGame, endTurn };
