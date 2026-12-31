// Sello de cera: las grietas y los trozos salen del mismo dibujo, por eso la ruptura coincide con lo que se cuarteó.
class WaxSeal {
  constructor(canvas, src) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.image = new Image();
    this.level = 0;      // grietas visibles, de 0 a 1
    this.crumbs = [];
    this.broken = 0;     // segundos desde la ruptura
    this.build();
    this.image.onload = () => this.draw();
    this.image.src = src;
    window.addEventListener("resize", () => this.draw());
  }

  build() {
    let seed = 29;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    this.rnd = rnd;
    const C = [0.05, -0.03];
    this.center = C;
    const angles = [-2.72, -1.78, -1.08, -0.16, 0.62, 1.5, 2.38];
    // Una grieta quebrada, con desvíos grandes y astillado fino.
    const rough = (a, b, bend, depth) => {
      let pts = [a, b];
      for (let k = 0; k < depth; k += 1) {
        const next = [pts[0]];
        for (let i = 1; i < pts.length; i += 1) {
          const [p, q] = [pts[i - 1], pts[i]];
          const dx = q[0] - p[0], dy = q[1] - p[1], o = (rnd() - 0.5) * bend;
          next.push([(p[0] + q[0]) / 2 - dy * o, (p[1] + q[1]) / 2 + dx * o], q);
        }
        pts = next;
      }
      return pts;
    };
    const mids = angles.map((a) => {
      const r = 0.4 + rnd() * 0.2;
      return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r];
    });
    const ends = angles.map((a) => [Math.cos(a) * 1.3, Math.sin(a) * 1.3]);
    const inner = mids.map((m) => rough(C, m, 0.55, 4));
    const outer = mids.map((m, i) => rough(m, ends[i], 0.42, 4));
    const ringOn = [1, 0, 1, 1, 0, 1, 1];
    const rings = mids.map((m, i) => rough(m, mids[(i + 1) % 7], 0.5, 4));
    // Orden de aparición: [inicio, fin] dentro del avance total.
    const when = [[0, .3], [.36, .62], [.06, .33], [.4, .66], [.34, .6], [.02, .32], [.42, .7]];
    this.cracks = [];
    inner.forEach((pts, i) => this.cracks.push({ pts, from: when[i][0], to: when[i][1], width: 1 }));
    outer.forEach((pts, i) => this.cracks.push({ pts, from: when[i][1] + .04, to: Math.min(1, when[i][1] + .34), width: .8 }));
    rings.forEach((pts, i) => ringOn[i] && this.cracks.push({ pts, from: .5 + i * .03, to: .78 + i * .03, width: .65 }));
    const arc = (i) => {
      const a = angles[i], b = angles[(i + 1) % 7] + (i === 6 ? Math.PI * 2 : 0), out = [];
      for (let k = 1; k < 8; k += 1) out.push([Math.cos(a + (b - a) * k / 8) * 1.3, Math.sin(a + (b - a) * k / 8) * 1.3]);
      return out;
    };
    this.shards = [];
    const add = (poly) => {
      const m = poly.reduce((s, p) => { const r = Math.min(1, .95 / (Math.hypot(...p) || 1)); return [s[0] + p[0] * r, s[1] + p[1] * r]; }, [0, 0]).map((v) => v / poly.length);
      const away = Math.atan2(m[1] - C[1], m[0] - C[0]);
      this.shards.push({ poly, m, away, push: .5 + rnd() * .7, lift: .5 + rnd() * .9, spin: (rnd() - .5) * 7, flip: 2 + rnd() * 5, wait: rnd() * .13 });
    };
    for (let i = 0; i < 7; i += 1) {
      const j = (i + 1) % 7, back = (a) => [...a].reverse();
      if (ringOn[i]) {
        add([...inner[i], ...rings[i], ...back(inner[j])]);
        add([...outer[i], ...arc(i), ...back(outer[j]), ...back(rings[i])]);
      } else add([...inner[i], ...outer[i], ...arc(i), ...back(outer[j]), ...back(inner[j])]);
    }
  }

  /** Avanza las grietas hasta `target` en un tirón corto, como cede la cera. */
  crack(target) {
    const from = this.level, start = performance.now(), time = 260;
    this.dust(6 + target * 10);
    const step = (now) => {
      const k = Math.min(1, (now - start) / time);
      this.level = from + (target - from) * (1 - (1 - k) ** 3);
      this.draw();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    this.settle();
  }

  dust(count) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * .5;
      this.crumbs.push({ x: this.center[0] + Math.cos(a) * r, y: this.center[1] + Math.sin(a) * r, vx: Math.cos(a) * (.4 + Math.random()), vy: -.6 - Math.random() * 1.2, s: .012 + Math.random() * .03, a: Math.random() * 6, life: 0 });
    }
  }

  settle() {
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(.04, (now - last) / 1000);
      last = now;
      this.moveCrumbs(dt);
      this.draw();
      if (this.crumbs.length && !this.broken) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  moveCrumbs(dt) {
    this.crumbs.forEach((c) => { c.vy += 9 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += 5 * dt; c.life += dt; });
    this.crumbs = this.crumbs.filter((c) => c.life < 1);
  }

  /** Rompe el sello y termina cuando cayó el último trozo. */
  shatter() {
    this.level = 1;
    this.dust(34);
    this.broken = .0001;
    return new Promise((resolve) => {
      let last = performance.now();
      const step = (now) => {
        const dt = Math.min(.034, (now - last) / 1000);
        last = now;
        this.broken += dt;
        this.moveCrumbs(dt);
        this.draw();
        if (this.broken < 1.9) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  reset() { this.level = 0; this.broken = 0; this.crumbs = []; this.draw(); }

  trace(points) {
    this.ctx.beginPath();
    points.forEach(([x, y], i) => this.ctx[i ? "lineTo" : "moveTo"](x, y));
  }

  drawCracks() {
    const { ctx } = this;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const c of this.cracks) {
      const k = Math.min(1, Math.max(0, (this.level - c.from) / (c.to - c.from)));
      if (!k) continue;
      const n = Math.max(2, Math.round(c.pts.length * k)), pts = c.pts.slice(0, n), open = .012 + this.level * .016;
      const pass = (color, width, dx, dy) => {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.strokeStyle = color;
        // La grieta nace ancha y termina en un hilo.
        for (let i = 1; i < pts.length; i += 1) {
          ctx.lineWidth = width * c.width * (k < 1 ? 1 - .75 * i / pts.length : 1);
          ctx.beginPath(); ctx.moveTo(...pts[i - 1]); ctx.lineTo(...pts[i]); ctx.stroke();
        }
        ctx.restore();
      };
      pass("rgba(255,232,230,.72)", open * 1.15, .011, .013);
      pass("rgba(92,38,46,.5)", open * 1.7, 0, 0);
      pass("#5c2831", open, 0, 0);
    }
  }

  draw() {
    const { canvas, ctx, image } = this;
    const box = canvas.clientWidth;
    if (!box || !image.naturalWidth) return;
    const ratio = Math.min(2.5, window.devicePixelRatio || 1), size = Math.round(box * ratio);
    if (canvas.width !== size) canvas.width = canvas.height = size;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size, size);
    // El lienzo mide 5 veces el sello para que los trozos tengan por dónde caer. Una unidad = radio de la cera.
    const unit = size / 5 / 2.5 * 1.18, half = 1.25;
    ctx.setTransform(unit, 0, 0, unit, size / 2, size / 2);
    const paint = () => ctx.drawImage(image, -half, -half, half * 2, half * 2);
    if (!this.broken) {
      // Las grietas se dibujan sobre la cera en un lienzo aparte, para que nunca se salgan de su borde.
      const off = this.off ||= document.createElement("canvas");
      if (off.width !== size) off.width = off.height = size;
      const o = off.getContext("2d");
      o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, size, size);
      o.setTransform(unit, 0, 0, unit, size / 2, size / 2);
      o.drawImage(image, -half, -half, half * 2, half * 2);
      if (this.level) {
        o.globalCompositeOperation = "source-atop";
        this.ctx = o; this.drawCracks(); this.ctx = ctx;
      }
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.shadowColor = "rgba(84,58,44,.5)"; ctx.shadowBlur = 11 * ratio; ctx.shadowOffsetY = 5 * ratio;
      ctx.drawImage(off, 0, 0);
      ctx.restore();
    } else {
      for (const s of this.shards) {
        const t = Math.max(0, this.broken - s.wait), g = 5.6;
        const x = Math.cos(s.away) * s.push * t, y = (Math.sin(s.away) * .5 * s.push - s.lift * .75) * t + g * t * t / 2;
        const alpha = Math.min(1, Math.max(0, (1.75 - this.broken) / .5));
        if (!alpha) continue;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(s.m[0] + x, s.m[1] + y);
        ctx.rotate(s.spin * t * .6);
        const turn = Math.cos(Math.min(1.35, t * s.flip * .45));
        ctx.scale(1, .28 + .72 * turn);
        ctx.translate(-s.m[0], -s.m[1]);
        // Canto oscuro: da el grueso de la cera.
        ctx.save();
        ctx.translate(.018, .055);
        this.trace(s.poly); ctx.closePath(); ctx.clip();
        paint();
        ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = "rgba(92,40,48,.72)"; ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
        ctx.save();
        this.trace(s.poly); ctx.closePath(); ctx.clip();
        paint();
        ctx.globalCompositeOperation = "source-atop";
        ctx.lineWidth = .035; ctx.strokeStyle = "rgba(255,226,224,.55)"; ctx.stroke();
        ctx.fillStyle = `rgba(80,34,42,${.42 * (1 - turn)})`; ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
        ctx.restore();
      }
    }
    for (const c of this.crumbs) {
      ctx.save();
      ctx.globalAlpha = 1 - c.life;
      ctx.translate(c.x, c.y); ctx.rotate(c.a);
      ctx.fillStyle = "#8a4a53"; ctx.fillRect(-c.s, -c.s * .7 + .008, c.s * 2, c.s * 1.4);
      ctx.fillStyle = "#d39aa0"; ctx.fillRect(-c.s, -c.s * .7, c.s * 2, c.s * 1.1);
      ctx.restore();
    }
  }
}
