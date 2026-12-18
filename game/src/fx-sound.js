// fx-sound.js — canvas particle bursts and tiny WebAudio card sounds.
export class Fx {
  constructor(canvas) {
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.raf = null;
  }
  burst(x, y, color, count = 42, speed = 6) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = (0.35 + Math.random()) * speed;
      this.particles.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 2.2,
        life: 1, decay: 0.014 + Math.random() * 0.02, size: 2.5 + Math.random() * 5, color });
    }
    if (!this.raf) this.loop();
  }
  confetti() {
    const colors = ['#ffd76a', '#ff5a2a', '#1e9bff', '#2fd35f', '#b45cff'];
    for (let i = 0; i < 5; i++) this.burst(220 + i * 210, 180, colors[i], 55, 8);
  }
  loop = () => {
    const c = this.ctx;
    c.clearRect(0, 0, 1280, 720);
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.life -= p.decay;
      c.globalAlpha = Math.max(0, p.life);
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.size, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    this.raf = this.particles.length ? requestAnimationFrame(this.loop) : null;
    if (!this.raf) c.clearRect(0, 0, 1280, 720);
  };
}

export class SoundBox {
  constructor() { this.ctx = null; this.muted = false; }
  ensure() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, dur = 0.12, type = 'triangle', gain = 0.08, slide = 0) {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur);
  }
  play(combo = 1) { this.tone(420 + combo * 90, 0.14, 'triangle', 0.09, 260); }
  hit() { this.tone(150, 0.18, 'sawtooth', 0.07, -80); }
  guard() { this.tone(300, 0.16, 'sine', 0.09, 120); }
  heal() { this.tone(620, 0.22, 'sine', 0.08, 340); }
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.24, 'triangle', 0.1), i * 130)); }
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.26, 'sine', 0.09), i * 160)); }
}
