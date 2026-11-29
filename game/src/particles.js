// Ember Clash — particles: impact sparks, dust, block arcs' glints and
// floating damage numbers. Staged screenshots call update() by hand so
// the burst has spread before the shot is taken.
export class Particles {
  constructor(random) {
    this.random = random;
    this.list = [];
  }

  hitBurst(x, y, color, n = 12) {
    for (let i = 0; i < n; i++) {
      const a = this.random.range(0, Math.PI * 2);
      const sp = this.random.range(120, 520);
      this.list.push({
        kind: 'spark', x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        life: 0, maxLife: this.random.range(0.18, 0.4),
        size: this.random.range(2, 5), color,
      });
    }
  }

  blockSpark(x, y) {
    for (let i = 0; i < 8; i++) {
      const a = this.random.range(-Math.PI / 2, Math.PI / 2);
      const sp = this.random.range(80, 260);
      this.list.push({
        kind: 'spark', x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0, maxLife: this.random.range(0.12, 0.25),
        size: this.random.range(2, 4), color: '#bfe8ff',
      });
    }
  }

  dust(x, y, n = 6, color = '#c9a37e') {
    for (let i = 0; i < n; i++) {
      this.list.push({
        kind: 'dust', x: x + this.random.range(-26, 26), y: y - this.random.range(0, 8),
        vx: this.random.range(-70, 70), vy: this.random.range(-70, -10),
        life: 0, maxLife: this.random.range(0.3, 0.6),
        size: this.random.range(5, 11), color,
      });
    }
  }

  damageNumber(x, y, text, color, size = 24) {
    this.list.push({
      kind: 'text', x, y, vx: 0, vy: -90,
      life: 0, maxLife: 0.8, size, color, text,
    });
  }

  koBurst(x, y) {
    this.hitBurst(x, y - 120, '#ffd27a', 26);
    this.hitBurst(x, y - 60, '#ff7a3c', 18);
    this.dust(x, y, 12);
  }

  update(dt) {
    for (const p of this.list) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'spark') p.vy += 900 * dt;
      if (p.kind === 'dust') { p.vx *= 0.94; p.vy *= 0.94; }
    }
    this.list = this.list.filter((p) => p.life < p.maxLife);
  }

  render(ctx) {
    for (const p of this.list) {
      const t = 1 - p.life / p.maxLife;
      if (p.kind === 'spark') {
        ctx.globalAlpha = t;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.6;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();
      } else if (p.kind === 'dust') {
        ctx.globalAlpha = t * 0.5;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + p.life), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'text') {
        ctx.globalAlpha = Math.min(1, t * 1.6);
        ctx.font = `900 ${p.size}px "Trebuchet MS", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(40,10,0,0.85)';
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      }
    }
    ctx.globalAlpha = 1;
  }
}
