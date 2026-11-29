// Ember Clash — all drawing: sunset arena, stylized fighters, HUD and
// every screen. Canvas 1280x720. Fighters are drawn from simple shapes:
// a shadow, legs, torso, head with a band, and arms that extend for
// punches and kicks. A horizontal limb is drawn by rotating -PI/2.
import { CANVAS_W, CANVAS_H, GROUND_Y, FIGHTERS, ROUND_TIME } from './config.js';

const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

export class Renderer {
  constructor(world) {
    this.world = world;
  }

  render(ctx, time) {
    const s = this.world.state;
    ctx.save();
    if (this.world.shake > 0.3) {
      const m = this.world.shake;
      ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2);
    }
    this.drawArena(ctx, time);
    if (s.screen === 'title') this.drawTitle(ctx, time);
    else if (s.screen === 'select') this.drawSelect(ctx, time);
    else if (s.screen === 'fight' || s.screen === 'roundEnd') this.drawFight(ctx, time);
    else if (s.screen === 'matchEnd') this.drawMatchEnd(ctx, time);
    ctx.restore();
    if (this.world.paused) {
      ctx.fillStyle = 'rgba(10,5,25,0.55)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      this.text(ctx, 'PAUSED', CANVAS_W / 2, 330, 64, '#ffd27a', 'center');
      this.text(ctx, 'Press P to resume', CANVAS_W / 2, 390, 22, '#ffffff', 'center');
    }
  }

  text(ctx, str, x, y, size, color, align = 'center', weight = 900) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, size / 9);
    ctx.strokeStyle = 'rgba(30,8,0,0.75)';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  drawArena(ctx, time) {
    // Sunset sky.
    const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    sky.addColorStop(0, '#2c1650');
    sky.addColorStop(0.45, '#7a2d63');
    sky.addColorStop(0.75, '#e85d3d');
    sky.addColorStop(1, '#ff9a3c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    // Sun with glow.
    const glow = ctx.createRadialGradient(880, 165, 10, 880, 165, 190);
    glow.addColorStop(0, 'rgba(255,214,122,0.9)');
    glow.addColorStop(1, 'rgba(255,214,122,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(660, -45, 440, 420);
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.arc(880, 165, 62, 0, Math.PI * 2);
    ctx.fill();
    // Far mountains, near hills.
    ctx.fillStyle = '#4a2a6e';
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let x = 0; x <= CANVAS_W; x += 160) ctx.lineTo(x, 430 + ((x * 7) % 90));
    ctx.lineTo(CANVAS_W, 520);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#33204f';
    ctx.beginPath();
    ctx.moveTo(0, 560);
    for (let x = 0; x <= CANVAS_W; x += 130) ctx.lineTo(x, 500 + ((x * 13) % 70));
    ctx.lineTo(CANVAS_W, 560);
    ctx.closePath();
    ctx.fill();
    // Drifting embers.
    ctx.fillStyle = 'rgba(255,180,90,0.7)';
    for (let i = 0; i < 14; i++) {
      const ex = (i * 173 + time * 12) % CANVAS_W;
      const ey = 420 - ((i * 97 + time * 30) % 380);
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Wooden platform.
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(0, GROUND_Y, CANVAS_W, 10);
    ctx.strokeStyle = 'rgba(40,20,5,0.55)';
    ctx.lineWidth = 2;
    for (let x = 0; x < CANVAS_W; x += 106) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 10);
      ctx.lineTo(x, CANVAS_H);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,200,120,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 46);
    ctx.lineTo(CANVAS_W, GROUND_Y + 46);
    ctx.stroke();
    // Lantern posts at both ends.
    this.drawLantern(ctx, 84, time);
    this.drawLantern(ctx, 1196, time);
  }

  drawLantern(ctx, x, time) {
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(x - 5, GROUND_Y - 150, 10, 150);
    ctx.fillStyle = '#ff8a3c';
    const flicker = 0.75 + Math.sin(time * 5 + x) * 0.15;
    const glow = ctx.createRadialGradient(x, GROUND_Y - 138, 4, x, GROUND_Y - 138, 70);
    glow.addColorStop(0, `rgba(255,170,80,${0.5 * flicker})`);
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 70, GROUND_Y - 208, 140, 140);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.roundRect(x - 16, GROUND_Y - 158, 32, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#c33d1e';
    ctx.fillRect(x - 16, GROUND_Y - 148, 32, 6);
    ctx.fillRect(x - 16, GROUND_Y - 128, 32, 6);
  }

  // One limb: a rounded bar from a joint, rotated to `angle` (radians,
  // 0 = straight down). A horizontal limb uses -PI/2, never +PI/2.
  drawLimb(ctx, x, y, angle, len, w, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-w / 2, 0, w, len, w / 2);
    ctx.fill();
    ctx.restore();
  }

  drawFighter(ctx, f, time) {
    const d = f.def;
    const dir = f.facing;
    const bob = f.state === 'idle' ? Math.sin(time * 3 + f.index * 2) * 3 : 0;
    const flash = f.flashT > 0;
    ctx.save();
    // Ground shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(f.x, GROUND_Y + 8, f.width * 0.42, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.state === 'down' || f.state === 'ko') {
      // Lying flat: whole body rotated onto the platform.
      ctx.translate(f.x, GROUND_Y - 18);
      ctx.rotate(dir * -Math.PI / 2 * 0.94);
      // Shift the body along its own length so its centre sits over f.x.
      ctx.translate(0, f.height / 2);
      this.drawBody(ctx, f, time, 0, true);
      ctx.restore();
      return;
    }

    ctx.translate(f.x, f.y - bob * 0.4);
    if (flash) ctx.filter = 'brightness(2.2) saturate(0.4)';
    // Special aura.
    if (f.state === 'special') {
      const aura = ctx.createRadialGradient(0, -110, 10, 0, -110, 130);
      aura.addColorStop(0, 'rgba(255,220,120,0.55)');
      aura.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = aura;
      ctx.fillRect(-130, -240, 260, 260);
    }
    this.drawBody(ctx, f, time, bob, false);
    ctx.restore();
  }

  // Body drawn with feet at (0,0), facing `dir`. `lying` skips the legs'
  // ground stance (the whole figure is already rotated flat).
  drawBody(ctx, f, time, bob, lying) {
    const d = f.def;
    const dir = f.facing;
    const skin = '#f2c89b';
    const hipY = -96;
    const shoulderY = -168;
    const headY = -192;
    const attacking = f.state === 'punch' || f.state === 'kick' || f.state === 'special';
    const kickPose = f.state === 'kick';

    // --- legs ---
    if (!lying) {
      if (kickPose) {
        // Back leg planted, front leg extended: foot block in trim colour
        // at the leg's end. No standing leg is drawn after this branch.
        this.drawLimb(ctx, -dir * 8, hipY, dir * 0.12, 92, 20, d.dark);
        const extAngle = dir * -Math.PI / 2 + dir * 0.1;
        this.drawLimb(ctx, dir * 6, hipY, extAngle, 96, 20, d.color);
        ctx.save();
        ctx.translate(dir * 6, hipY);
        ctx.rotate(extAngle);
        ctx.fillStyle = d.trim;
        ctx.beginPath();
        ctx.roundRect(-11, 88, 22, 26, 6);
        ctx.fill();
        ctx.restore();
      } else {
        const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 0.5
          : f.state === 'jump' ? 0.55 : 0.08;
        this.drawLimb(ctx, -dir * 10, hipY, -swing, 94, 20, d.dark);
        this.drawLimb(ctx, dir * 10, hipY, swing, 94, 20, d.color);
        // Feet.
        ctx.fillStyle = d.dark;
        ctx.beginPath();
        ctx.roundRect(-dir * 10 - 26, -8, 34, 12, 5);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(dir * 10 - 8, -8, 34, 12, 5);
        ctx.fill();
      }
    } else {
      // Lying: both legs together along the body.
      this.drawLimb(ctx, -8, hipY, 0.06, 92, 20, d.dark);
      this.drawLimb(ctx, 10, hipY, -0.06, 92, 20, d.color);
    }

    // --- torso ---
    const lean = f.state === 'hit' ? -dir * 0.22 : attacking ? dir * 0.14 : 0;
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(lean);
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.roundRect(-30, shoulderY - hipY, 60, hipY - shoulderY + 16, 14);
    ctx.fill();
    // Belt in trim colour.
    ctx.fillStyle = d.trim;
    ctx.fillRect(-30, -8, 60, 10);
    // Chest emblem.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(0, shoulderY - hipY + 34, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- head ---
    const hx = dir * 4;
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(hx, headY, 21, 0, Math.PI * 2);
    ctx.fill();
    // Hair / band.
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(hx, headY - 5, 21, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.fillRect(hx - 21, headY - 8, 42, 7);
    // Eye.
    ctx.fillStyle = '#221100';
    ctx.beginPath();
    ctx.arc(hx + dir * 9, headY - 1, 3.4, 0, Math.PI * 2);
    ctx.fill();
    if (f.state === 'down' || f.state === 'ko') {
      ctx.strokeStyle = '#221100';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(hx + dir * 4, headY - 6);
      ctx.lineTo(hx + dir * 14, headY + 4);
      ctx.moveTo(hx + dir * 14, headY - 6);
      ctx.lineTo(hx + dir * 4, headY + 4);
      ctx.stroke();
    }

    // --- arms ---
    const shX = dir * 26;
    const shY = shoulderY + 8;
    if (f.state === 'punch') {
      // Rear arm tucked, front arm extended horizontally (-PI/2).
      this.drawLimb(ctx, -dir * 18, shY, dir * 0.7, 52, 15, d.dark);
      this.drawLimb(ctx, shX, shY, dir * -Math.PI / 2, 78, 15, d.color);
      ctx.save();
      ctx.translate(shX, shY);
      ctx.rotate(dir * -Math.PI / 2);
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(0, 82, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (f.state === 'special') {
      this.drawLimb(ctx, shX, shY, dir * -Math.PI / 2, 84, 15, d.color);
      ctx.save();
      ctx.translate(shX, shY);
      ctx.rotate(dir * -Math.PI / 2);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(0, 88, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = d.trim;
      ctx.beginPath();
      ctx.arc(0, 88, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      this.drawLimb(ctx, -dir * 18, shY, dir * 0.9, 52, 15, d.dark);
    } else if (f.state === 'block') {
      this.drawLimb(ctx, shX, shY, dir * -0.9, 56, 15, d.color);
      this.drawLimb(ctx, -dir * 14, shY, dir * -0.5, 52, 15, d.dark);
      // Block arc: a bright shield in front of the guard.
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = '#bfe8ff';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(dir * 62, -120, 52, dir > 0 ? -Math.PI / 2.4 : Math.PI - Math.PI / 2.4, dir > 0 ? Math.PI / 2.4 : Math.PI + Math.PI / 2.4);
      ctx.stroke();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#bfe8ff';
      ctx.beginPath();
      ctx.arc(dir * 62, -120, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (f.state === 'win') {
      this.drawLimb(ctx, shX, shY, Math.PI, 62, 15, d.color);
      this.drawLimb(ctx, -dir * 18, shY, dir * 0.6, 52, 15, d.dark);
    } else if (f.state === 'hit') {
      this.drawLimb(ctx, shX, shY, dir * 0.5, 54, 15, d.color);
      this.drawLimb(ctx, -dir * 18, shY, -dir * 0.4, 50, 15, d.dark);
    } else {
      const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 0.45 : 0.1;
      this.drawLimb(ctx, shX, shY, dir * swing + 0.12, 56, 15, d.color);
      this.drawLimb(ctx, -dir * 18, shY, -dir * swing - 0.08, 54, 15, d.dark);
    }
  }

  drawFight(ctx, time) {
    const s = this.world.state;
    const [f1, f2] = s.fighters;
    // Draw the defender first: an attacker's extended punch or kick then
    // renders on top of the defender's body instead of hiding behind it.
    const f1Attacking = f1 && ['punch', 'kick', 'special'].includes(f1.state);
    const f2Attacking = f2 && ['punch', 'kick', 'special'].includes(f2.state);
    if (f1Attacking && !f2Attacking) {
      if (f2) this.drawFighter(ctx, f2, time);
      if (f1) this.drawFighter(ctx, f1, time);
    } else if (f2Attacking && !f1Attacking) {
      if (f1) this.drawFighter(ctx, f1, time);
      if (f2) this.drawFighter(ctx, f2, time);
    } else {
      if (f1) this.drawFighter(ctx, f1, time);
      if (f2) this.drawFighter(ctx, f2, time);
    }
    this.world.particles.render(ctx);
    this.drawHud(ctx);
    if (s.screen === 'fight' && s.bannerTime > 0) {
      ctx.fillStyle = 'rgba(10,5,25,0.35)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      this.text(ctx, s.banner, CANVAS_W / 2, 300, 84, '#ffd27a');
      this.text(ctx, `${f1 ? f1.name : ''}  vs  ${f2 ? f2.name : ''}`, CANVAS_W / 2, 380, 26, '#ffffff');
    }
    if (s.screen === 'roundEnd') {
      ctx.fillStyle = 'rgba(10,5,25,0.4)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      this.text(ctx, s.banner, CANVAS_W / 2, 300, 96, s.banner === 'K.O.!' ? '#ff5340' : '#ffd27a');
      const wName = this.world.roundEndReason === 'draw' ? 'No one takes the round'
        : `${s.wins[0] > s.wins[1] ? (f1 ? f1.name : 'P1') : (f2 ? f2.name : 'P2')} takes the round`;
      this.text(ctx, wName, CANVAS_W / 2, 385, 26, '#ffffff');
    }
  }

  drawHud(ctx) {
    const s = this.world.state;
    const [f1, f2] = s.fighters;
    if (!f1 || !f2) return;
    this.healthBar(ctx, 40, 24, 460, f1, false);
    this.healthBar(ctx, CANVAS_W - 40 - 460, 24, 460, f2, true);
    // Round pips.
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(56 + i * 26, 84, 8, 0, Math.PI * 2);
      ctx.fillStyle = s.wins[0] > i ? '#ffd27a' : 'rgba(255,255,255,0.25)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(CANVAS_W - 56 - i * 26, 84, 8, 0, Math.PI * 2);
      ctx.fillStyle = s.wins[1] > i ? '#ffd27a' : 'rgba(255,255,255,0.25)';
      ctx.fill();
    }
    // Timer circle.
    ctx.fillStyle = '#1d0f33';
    ctx.beginPath();
    ctx.arc(CANVAS_W / 2, 44, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 3;
    ctx.stroke();
    this.text(ctx, String(Math.max(0, Math.ceil(s.timer))), CANVAS_W / 2, 46, 30, '#ffffff');
    // Round label under the timer.
    this.text(ctx, `ROUND ${s.round}`, CANVAS_W / 2, 96, 16, '#ffd27a');
    // Meter bars + special labels.
    this.meterBar(ctx, 40, 100, 460, f1, 'R', false);
    this.meterBar(ctx, CANVAS_W - 40 - 460, 100, 460, f2, ';', true);
  }

  healthBar(ctx, x, y, w, f, flip) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.roundRect(x - 3, y - 3, w + 6, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#5a1020';
    ctx.fillRect(x, y, w, 26);
    const frac = Math.max(0, f.health / f.maxHealth);
    const fillW = w * frac;
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#ffe14d');
    grad.addColorStop(1, '#7ddc4f');
    ctx.fillStyle = grad;
    if (flip) ctx.fillRect(x + w - fillW, y, fillW, 26);
    else ctx.fillRect(x, y, fillW, 26);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, 26);
    this.text(ctx, f.name, flip ? x + w : x, y + 40, 17, '#ffffff', flip ? 'right' : 'left');
  }

  meterBar(ctx, x, y, w, f, key, flip) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x, y, w, 10);
    const frac = f.meter / 100;
    ctx.fillStyle = f.meter >= 100 ? '#ffd27a' : '#37c8e8';
    if (flip) ctx.fillRect(x + w - w * frac, y, w * frac, 10);
    else ctx.fillRect(x, y, w * frac, 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, 10);
    const label = `SPECIAL — ${key}`;
    this.text(ctx, label, flip ? x + w : x, y + 24, 13, f.meter >= 100 ? '#ffd27a' : '#cfe8ff', flip ? 'right' : 'left');
  }

  drawTitle(ctx, time) {
    const [t1, t2] = this.world.titleFighters;
    this.drawFighter(ctx, t1, time);
    this.drawFighter(ctx, t2, time);
    this.text(ctx, 'EMBER CLASH', CANVAS_W / 2, 150, 92, '#ffd27a');
    this.text(ctx, 'A TWO-PLAYER FIGHTING GAME', CANVAS_W / 2, 208, 24, '#ffffff');
    const blink = Math.sin(time * 4) > -0.2;
    if (blink) this.text(ctx, 'PRESS ENTER', CANVAS_W / 2, 470, 30, '#ffffff');
    this.text(ctx, 'P1: A/D move · W jump · S block · F punch · G kick · R special', CANVAS_W / 2, 540, 18, '#ffe9c9');
    this.text(ctx, 'P2: ←/→ move · ↑ jump · ↓ block · K punch · L kick · ; special', CANVAS_W / 2, 568, 18, '#ffe9c9');
    this.text(ctx, 'P pause · C toggles a CPU opponent for P2 · Best of 3 · 60 seconds', CANVAS_W / 2, 596, 18, '#ffe9c9');
  }

  drawSelect(ctx, time) {
    const s = this.world.state;
    this.text(ctx, 'CHOOSE YOUR FIGHTER', CANVAS_W / 2, 62, 44, '#ffd27a');
    const cardW = 268;
    const cardH = 470;
    const gap = 24;
    const totalW = cardW * 4 + gap * 3;
    const startX = (CANVAS_W - totalW) / 2;
    const cardY = 104;
    FIGHTERS.forEach((d, i) => {
      const x = startX + i * (cardW + gap);
      const p1Here = s.picks[0] === i;
      const p2Here = s.picks[1] === i;
      ctx.fillStyle = 'rgba(12,6,30,0.82)';
      ctx.beginPath();
      ctx.roundRect(x, cardY, cardW, cardH, 16);
      ctx.fill();
      ctx.strokeStyle = p1Here || p2Here ? '#ffd27a' : 'rgba(255,255,255,0.35)';
      ctx.lineWidth = p1Here || p2Here ? 4 : 2;
      ctx.stroke();
      // Fighter portrait: a scaled-down idle pose on a tinted disc.
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + cardW / 2, cardY + 150, 92, 0, Math.PI * 2);
      ctx.fillStyle = d.dark;
      ctx.fill();
      ctx.clip();
      ctx.translate(x + cardW / 2, cardY + 210);
      ctx.scale(0.72, 0.72);
      const pose = {
        def: d, facing: 1, state: 'idle', stateT: 0, walkPhase: time * 2,
        flashT: 0, index: i, x: 0, y: 0,
      };
      this.drawBody(ctx, pose, time, Math.sin(time * 3 + i) * 3, false);
      ctx.restore();
      this.text(ctx, d.name, x + cardW / 2, cardY + 268, 34, d.trim);
      this.text(ctx, d.title, x + cardW / 2, cardY + 300, 15, '#ffe9c9');
      // Stat bars.
      const stats = [['SPD', d.stats.spd], ['POW', d.stats.pow], ['HP', d.stats.hp]];
      stats.forEach(([label, val], j) => {
        const by = cardY + 336 + j * 26;
        this.text(ctx, label, x + 24, by, 14, '#ffffff', 'left');
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(x + 72, by - 6, 150, 12);
        ctx.fillStyle = d.trim;
        ctx.fillRect(x + 72, by - 6, 150 * (val / 5), 12);
      });
      // Player markers, kept inside the card bounds.
      if (p1Here) {
        ctx.fillStyle = '#e8442e';
        ctx.beginPath();
        ctx.roundRect(x + 14, cardY + 14, 46, 30, 8);
        ctx.fill();
        this.text(ctx, 'P1', x + 37, cardY + 30, 18, '#ffffff');
        if (s.confirmed[0]) {
          ctx.fillStyle = '#7ddc4f';
          ctx.beginPath();
          ctx.arc(x + cardW - 30, cardY + 30, 13, 0, Math.PI * 2);
          ctx.fill();
          this.text(ctx, '✓', x + cardW - 30, cardY + 31, 16, '#12330a');
        }
      }
      if (p2Here) {
        ctx.fillStyle = '#2f7fe8';
        ctx.beginPath();
        ctx.roundRect(x + cardW - 60, cardY + 14, 46, 30, 8);
        ctx.fill();
        this.text(ctx, 'P2', x + cardW - 37, cardY + 30, 18, '#ffffff');
        if (s.confirmed[1]) {
          ctx.fillStyle = '#7ddc4f';
          ctx.beginPath();
          ctx.arc(x + cardW - 30, cardY + 56, 13, 0, Math.PI * 2);
          ctx.fill();
          this.text(ctx, '✓', x + cardW - 30, cardY + 57, 16, '#12330a');
        }
      }
    });
    const hint = s.cpuP2
      ? 'P1: A/D move · F confirm      P2: CPU OPPONENT (press C to switch off)'
      : 'P1: A/D move · F confirm      P2: ←/→ move · K confirm      C: CPU P2';
    this.text(ctx, hint, CANVAS_W / 2, 622, 18, '#ffe9c9');
    this.text(ctx, 'No mirror matches — pick different fighters.', CANVAS_W / 2, 652, 15, '#cfe8ff');
  }

  drawMatchEnd(ctx, time) {
    const s = this.world.state;
    const [f1, f2] = s.fighters;
    if (f1) this.drawFighter(ctx, f1, time);
    if (f2) this.drawFighter(ctx, f2, time);
    this.world.particles.render(ctx);
    ctx.fillStyle = 'rgba(10,5,25,0.45)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    this.text(ctx, `${s.winnerName} WINS`, CANVAS_W / 2, 250, 84, '#ffd27a');
    this.text(ctx, `${s.wins[0]} – ${s.wins[1]}`, CANVAS_W / 2, 340, 44, '#ffffff');
    this.text(ctx, 'Best of 3 · Ember Clash', CANVAS_W / 2, 400, 20, '#ffe9c9');
    if (Math.sin(time * 4) > -0.2) this.text(ctx, 'PRESS ENTER FOR TITLE', CANVAS_W / 2, 470, 24, '#ffffff');
    if (f1 && f2) {
      this.text(ctx, `${f1.name}  ${f1.health} HP`, 340, 560, 20, '#ffffff');
      this.text(ctx, `${f2.name}  ${f2.health} HP`, 940, 560, 20, '#ffffff');
    }
  }
}
