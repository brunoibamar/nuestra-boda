// Movimiento de la invitación: sobre, pétalos, fotos en 3D, títulos, flores que crecen y notas musicales.
// Si la persona pidió menos movimiento en su teléfono, todo aparece sin animarse.
const movimiento = (() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (q, root = document) => root.querySelector(q), $$ = (q, root = document) => [...root.querySelectorAll(q)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const stage = $("#envelope-stage"), body = $(".sobre-cuerpo"), flap = $("#solapa"), slot = $(".sobre-ranura"), card = $("#tarjeta"), text = $("#envelope-inscription"), opening = $("#inicio"), sealButton = $("#wax-seal");
  const seal = new WaxSeal($("canvas", sealButton), "assets/sello-rosa.webp");
  const soft = "cubic-bezier(.22,.8,.2,1)", glide = "cubic-bezier(.62,.02,.18,1)";
  let running = [];
  const play = (element, frames, time, easing = soft, delay = 0) => {
    const a = element.animate(frames, { duration: calm ? 1 : time, delay: calm ? 0 : delay, easing, fill: "both" });
    running.push(a);
    return a.finished.catch(() => {});
  };

  // ---- Sobre ----
  function golpe(n) {
    seal.crack(n === 1 ? .33 : .72);
    if (calm) return;
    sealButton.animate([{ transform: "translate(-50%,-50%) scale(1)" }, { transform: `translate(-50%,-50%) scale(${n === 1 ? .95 : .92}) rotate(${n === 1 ? -1.5 : 2}deg)` }, { transform: "translate(-50%,-50%) scale(1)" }], { duration: 240, easing: "ease-out" });
    body.animate([{ transform: "none" }, { transform: `translateY(${n * 2}px) rotate(${n === 1 ? .25 : -.4}deg)` }, { transform: "none" }], { duration: 260, easing: "ease-out" });
  }

  async function abrirSobre(showInvitation) {
    const wide = body.offsetWidth, high = body.offsetHeight;
    seal.crack(1);
    await wait(calm ? 0 : 260);
    if (!calm) body.animate([{ transform: "none" }, { transform: "translateY(5px) rotate(.5deg)" }, { transform: "none" }], { duration: 320, easing: "ease-out" });
    seal.shatter();
    await wait(calm ? 0 : 620);
    // La solapa se levanta despacio y, al pasar de la mitad, queda detrás de la tarjeta.
    const lift = play(flap, [{ transform: "rotateX(0deg)" }, { transform: "rotateX(180deg)" }], 1700, glide);
    window.setTimeout(() => { flap.style.zIndex = 0; }, calm ? 0 : 820);
    play(body, [{ transform: "translateY(0)" }, { transform: `translateY(${high * .34}px)` }], 1900, glide, 250);
    await lift;
    petals.burst(14);
    // La tarjeta sale del sobre…
    const cardHigh = card.offsetHeight;
    await play(card, [{ transform: "translate(-50%,0)" }, { transform: `translate(-50%,${-cardHigh * .8}px)` }], 1700, "cubic-bezier(.4,.05,.25,1)");
    // …y pasa al frente mientras el sobre se aleja.
    slot.classList.add("is-out");
    const box = card.getBoundingClientRect(), scale = Math.min(window.innerWidth * .8, 380, window.innerHeight * .6 * .8) / box.width;
    const dx = window.innerWidth / 2 - (box.left + box.width / 2), dy = window.innerHeight * .44 - (box.top + box.height / 2);
    $$(".sobre-interior,.sobre-frente,.sobre-solapa", body).forEach((e) => play(e, [{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(7px)" }], 1200, "ease-in-out"));
    play(card, [{ transform: `translate(-50%,${-cardHigh * .8}px) scale(1) rotateY(0deg)` }, { transform: `translate(calc(-50% + ${dx * .5}px),${-cardHigh * .8 + dy * .55}px) scale(${1 + (scale - 1) * .5}) rotateY(-24deg)`, offset: .45 }, { transform: `translate(calc(-50% + ${dx}px),${-cardHigh * .8 + dy}px) scale(${scale}) rotateY(0deg)` }], 1700, "cubic-bezier(.45,.05,.2,1)");
    $$(".tarjeta-flor", card).forEach((f, i) => play(f, [{ opacity: 0, scale: .2, rotate: "-50deg" }, { opacity: 1, scale: 1, rotate: "0deg" }], 1000, "cubic-bezier(.2,1.3,.4,1)", 900 + i * 130));
    await wait(calm ? 0 : 1250);
    text.classList.add("is-visible"); text.setAttribute("aria-hidden", "false");
    play($(".tarjeta-foto img", card), [{ transform: "scale(1.12)" }, { transform: "scale(1)" }], 4200, "cubic-bezier(.2,.6,.3,1)");
    play($(".tarjeta-brillo", card), [{ transform: "translateX(-130%) skewX(-18deg)" }, { transform: "translateX(230%) skewX(-18deg)" }], 1700, "ease-in-out", 700);
    await wait(calm ? 1800 : 3500);
    // Entra a la invitación como si la cámara atravesara la foto.
    showInvitation();
    petals.burst(12);
    const inv = $("#invitacion");
    play(opening, [{ opacity: 1, transform: "scale(1)", filter: "blur(0)" }, { opacity: 0, transform: "scale(1.45)", filter: "blur(9px)" }], 1100, "cubic-bezier(.5,0,.7,.4)");
    inv.animate([{ opacity: 0, scale: .94 }, { opacity: 1, scale: 1 }], { duration: calm ? 1 : 1300, delay: calm ? 0 : 350, easing: soft, fill: "backwards" });
    await wait(calm ? 0 : 1100);
    scan();
  }

  function cerrarSobre() {
    running.forEach((a) => a.cancel());
    running = [];
    flap.style.zIndex = "";
    slot.classList.remove("is-out");
    text.classList.remove("is-visible"); text.setAttribute("aria-hidden", "true");
    seal.reset();
    $$(".sale,.brota,.letras").forEach((e) => e.classList.remove("ya"));
    seen = new WeakSet();
  }

  // ---- Pétalos ----
  const petals = (() => {
    if (calm) return { burst() {} };
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), list = [];
    canvas.className = "petalos"; canvas.setAttribute("aria-hidden", "true"); document.body.append(canvas);
    let W, H, ratio, last = 0, scroll = 0, push = 0;
    const size = () => { ratio = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight; canvas.width = W * ratio; canvas.height = H * ratio; };
    const tones = [["#fffaf4", "#f0d9d3"], ["#fbe3e4", "#e8b4ba"], ["#f6cfcf", "#d99c9f"], ["#c3cf9f", "#93a56c"]];
    const make = (x, y, extra = {}) => ({ x, y, z: .5 + Math.random() * .8, a: Math.random() * 6.3, f: Math.random() * 6.3, va: (Math.random() - .5) * 1.6, vf: .8 + Math.random() * 1.8, vx: (Math.random() - .5) * 14, vy: 16 + Math.random() * 24, w: Math.random() * 6.3, tone: tones[Math.floor(Math.random() * 3.35)], ...extra });
    size(); window.addEventListener("resize", size);
    for (let i = 0; i < 8; i += 1) list.push(make(Math.random() * W, Math.random() * H));
    window.addEventListener("scroll", () => { push += clamp(window.scrollY - scroll, -70, 70) * .9; scroll = window.scrollY; }, { passive: true });
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (document.hidden) return;
      push *= .9;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, W, H);
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.w += dt; p.a += p.va * dt; p.f += p.vf * dt;
        if (p.burst) { p.t = (p.t || 0) + dt; if (p.t > 5) { list.splice(i, 1); continue; } p.vx *= 1 - 1.5 * dt; p.vy += (34 - p.vy) * 1.6 * dt; }
        p.x += (p.vx + Math.sin(p.w * 1.3) * 18) * dt * p.z; p.y += p.vy * dt * p.z - push * p.z * dt * 9;
        if (p.y > H + 20 || p.y < -H * .4) { if (p.burst) { list.splice(i, 1); continue; } p.y = p.y > H ? -20 : H + 15; p.x = Math.random() * W; }
        if (p.x < -20) p.x = W + 15; else if (p.x > W + 20) p.x = -15;
        const s = 8.5 * p.z, turn = Math.cos(p.f);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, .25 + .75 * Math.abs(turn)); ctx.globalAlpha = .82 * (p.burst ? clamp((5 - p.t) / 1.5) : 1);
        const g = ctx.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, p.tone[turn > 0 ? 0 : 1]); g.addColorStop(1, p.tone[1]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.bezierCurveTo(-s * .5, -s * .95, s * .7, -s * .85, s, -s * .08); ctx.bezierCurveTo(s * .85, s * .7, -s * .4, s * .85, -s, 0); ctx.fill();
        ctx.restore();
      }
    };
    requestAnimationFrame(frame);
    return { burst(n) { const b = stage.getBoundingClientRect(), x = W / 2, y = b.height ? clamp(b.top + b.height * .45, 0, H) : H / 2; for (let i = 0; i < n; i += 1) { const a = -Math.PI * Math.random(), v = 120 + Math.random() * 260; list.push(make(x, y, { burst: true, vx: Math.cos(a) * v, vy: Math.sin(a) * v })); } } };
  })();

  // ---- Entradas al recorrer ----
  $$("#invitacion h2").forEach((title) => {
    const words = title.textContent.trim().split(/\s+/);
    title.setAttribute("aria-label", words.join(" ")); title.classList.add("letras"); title.textContent = "";
    let i = 0;
    words.forEach((word, k) => {
      const w = document.createElement("span"); w.className = "palabra"; w.setAttribute("aria-hidden", "true");
      [...word].forEach((letter) => { const l = document.createElement("span"); l.textContent = letter; l.style.setProperty("--i", i); i += 1; w.append(l); });
      title.append(w); if (k < words.length - 1) title.append(" ");
    });
  });
  $$(".detail-card, .rsvp-card, .closing-card, .date-ribbon, .countdown").forEach((c) => c.classList.add("sale", "sale-tarjeta"));
  const groups = ".photo-showcase, .venue-card, .timeline-card, .memory-card, .attire-group, .gift-card, .transfer, .rsvp-card, .closing-card, .invitation-header, .countdown";
  $$(groups).forEach((g) => [...g.children].forEach((e, i) => {
    if (e.matches("h2, .photo-frame, .timeline, .attire-grid, .transfer, .lugar-fotos, dialog, .sale")) return;
    e.classList.add("sale"); e.style.setProperty("--d", `${Math.min(i, 6) * 90}ms`);
  }));
  $$(".color-tags").forEach((g) => [...g.children].forEach((e, i) => { e.classList.add("sale", "sale-tono"); e.style.setProperty("--d", `${i * 70}ms`); }));
  $$(".lugar-fotos > *").forEach((e, i) => e.classList.add("sale", i === 0 ? "sale-izq" : "sale-der"));
  $$(".timeline li").forEach((e, i) => e.classList.add("sale", i % 2 ? "sale-der" : "sale-izq"));

  // Ramos que brotan en las esquinas de cada tarjeta.
  [[".date-ribbon", "tl br"], [".timeline-card", "tr bl"], [".attire-card", "tl tr"], [".gift-card", "tl br"], [".rsvp-card", "tr bl"], [".venue-card", "bl br"], [".closing-card", "bl br"]].forEach(([q, corners]) => $$(q).forEach((c) => corners.split(" ").forEach((k) => {
    const b = document.createElement("span"); b.className = `brota brota-${k}`; b.setAttribute("aria-hidden", "true"); c.append(b);
  })));
  // Separadores que se dibujan solos.
  $$("#invitacion > .detail-card, #invitacion > .rsvp-card, #invitacion > .closing-card").slice(1).forEach((c) => c.insertAdjacentHTML("beforebegin", '<svg class="rama sale" viewBox="0 0 240 44" aria-hidden="true"><path pathLength="1" d="M8 22C44 8 70 34 104 22"/><path pathLength="1" d="M232 22C196 8 170 34 136 22"/><path class="hoja" d="M40 18q7-12 18-10-4 11-18 10ZM66 25q3 12 15 12 1-11-15-12ZM200 18q-7-12-18-10 4 11 18 10ZM174 25q-3 12-15 12-1-11 15-12Z"/><path class="corazon" d="M120 31c-13-8-12-19-5-19 3 0 5 3 5 5 0-2 2-5 5-5 7 0 8 11-5 19Z"/></svg>'));

  let seen = new WeakSet();
  const targets = () => $$(".sale, .brota, .letras");
  const observer = "IntersectionObserver" in window && !calm ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting && !seen.has(e.target)) { seen.add(e.target); e.target.classList.add("ya"); observer.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -7% 0px" }) : null;
  function scan() { targets().forEach((e) => { if (!observer) e.classList.add("ya"); else if (!e.classList.contains("ya")) { observer.unobserve(e); observer.observe(e); } }); }
  if (!observer) scan();

  // ---- Fotos en 3D ligadas al desplazamiento ----
  const frames = $$("#invitacion .photo-frame").filter((f) => !f.closest("dialog")).map((f, i) => {
    const glare = document.createElement("span"); glare.className = "destello"; glare.setAttribute("aria-hidden", "true"); f.append(glare);
    return { f, glare, side: i % 2 ? 1 : -1, now: null, img: $("img", f) };
  });
  const lugar = $$(".lugar-foto img");
  if (!calm) {
    const loop = () => {
      requestAnimationFrame(loop);
      if (document.hidden || $("#invitacion").hidden) return;
      const H = window.innerHeight;
      frames.forEach((o) => {
        const parent = o.f.parentElement.getBoundingClientRect(), y = parent.top + o.f.offsetTop + o.f.offsetHeight / 2;
        if (o.f.offsetParent !== o.f.parentElement) { const r = o.f.getBoundingClientRect(); o.y = r.top + r.height / 2; } else o.y = y;
        const goal = clamp((o.y - H * .5) / (H * .62), -1.25, 1.25);
        if (Math.abs(goal) >= 1.25 && o.now !== null && Math.abs(o.now) >= 1.24) return;
        o.now = o.now === null ? goal : o.now + (goal - o.now) * .11;
        const p = o.now, far = Math.max(0, Math.abs(p) - .22) / 1.03, s = Math.sign(p);
        o.f.style.transform = `perspective(1100px) translate3d(${o.side * far * far * 26}px,0,${-far * 170}px) rotateX(${s * far * 30}deg) rotateY(${o.side * (p * 7 + far * s * 20)}deg)`;
        o.f.style.opacity = clamp(1.25 - far * .9);
        o.glare.style.backgroundPosition = `${50 + p * 75}% 0`;
        if (o.img) o.img.style.transform = `scale(1.1) translateY(${p * -3.2}%)`;
      });
      lugar.forEach((img) => { const r = img.parentElement.getBoundingClientRect(); if (r.bottom < -80 || r.top > H + 80) return; const p = clamp((r.top + r.height / 2 - H * .5) / (H * .6), -1, 1); img.style.transform = `scale(1.07) translateY(${(p * -2.8).toFixed(2)}%)`; });
    };
    requestAnimationFrame(loop);
  }

  // ---- Reloj ----
  function reloj(root, values) {
    Object.entries(values).forEach(([k, v]) => {
      const b = $(`[data-r="${k}"]`, root), t = k === "d" ? String(v) : String(v).padStart(2, "0");
      if (b.textContent === t) return;
      b.textContent = t;
      if (!calm) b.animate([{ transform: "perspective(200px) rotateX(-80deg)", opacity: .2 }, { transform: "perspective(200px) rotateX(0)", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,1.2,.4,1)" });
    });
  }

  // ---- Notas musicales ----
  let noteTimer = null;
  function notas(button, playing) {
    window.clearInterval(noteTimer); noteTimer = null;
    if (!playing || calm) return;
    let n = 0;
    const one = () => {
      if (document.hidden || button.hidden) return;
      const s = document.createElement("span"), side = n % 2 ? 1 : -1; n += 1;
      s.className = "nota"; s.textContent = ["♪", "♫", "♩", "♬"][n % 4]; s.setAttribute("aria-hidden", "true");
      s.style.color = ["#6b7a3f", "#c0737c", "#8a7a4a"][n % 3]; button.append(s);
      s.animate([{ transform: "translate(-50%,0) scale(.3) rotate(0)", opacity: 0 }, { transform: `translate(calc(-50% + ${side * 9}px),-34px) scale(1) rotate(${side * 14}deg)`, opacity: 1, offset: .28 }, { transform: `translate(calc(-50% + ${side * -7 - 8}px),-78px) scale(1.05) rotate(${side * -12}deg)`, opacity: .85, offset: .65 }, { transform: `translate(calc(-50% + ${side * 10 - 14}px),-122px) scale(.8) rotate(${side * 18}deg)`, opacity: 0 }], { duration: 2600, easing: "ease-out" }).finished.then(() => s.remove(), () => s.remove());
    };
    one(); noteTimer = window.setInterval(one, 780);
  }

  return { golpe, abrirSobre, cerrarSobre, reloj, notas };
})();
