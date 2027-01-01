/* Particules du site : la poussière dorée de Port-Aurore et l'air de chaque monde. Rien ne tourne hors de l'écran, ni si le visiteur a demandé moins d'animations. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const R = Math.random, T = Math.PI * 2;
  // teintes, nombre, vitesses (x, y) en points par seconde, taille, scintillement
  const AIRS = {
    aurore: { c: ["255,227,168", "255,244,214", "143,214,255"], n: 70, vx: 5, vy: -13, t: 1.7, s: 1 },
    verdelune: { c: ["190,255,170", "255,240,150", "150,240,255"], n: 60, vx: 8, vy: -9, t: 2.1, s: 1 },
    cendrelle: { c: ["255,150,60", "255,200,90", "255,90,40"], n: 70, vx: 10, vy: -38, t: 1.7, s: .7 },
    ambrecote: { c: ["255,226,150", "255,196,92"], n: 80, vx: 62, vy: 5, t: 1.3, s: .5 },
    obole: { c: ["255,130,110", "170,220,255"], n: 34, vx: -6, vy: -4, t: 1.6, s: 1 },
    givrombre: { c: ["255,255,255", "214,238,255"], n: 95, vx: -11, vy: 34, t: 1.9, s: .2 },
    ysmere: { c: ["255,176,220", "255,214,238", "214,150,255"], n: 46, vx: 20, vy: 20, t: 3, s: .2, petale: 1 },
    seuil: { c: ["199,146,255", "255,236,190", "150,130,255"], n: 70, vx: 0, vy: -20, t: 1.8, s: 1 },
  };
  const lancer = (toile) => {
    const a = AIRS[toile.dataset.air], x = toile.getContext("2d"), hero = toile.dataset.air === "aurore" && !toile.closest(".vue");
    if (!a || !x) return;
    let w = 0, h = 0, P = [], avant = 0, vu = false, id = 0, filante = null, prochaine = 2.5;
    const mesurer = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5); w = toile.clientWidth; h = toile.clientHeight;
      toile.width = w * d; toile.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round(a.n * Math.min(1.4, Math.max(.4, w / 900)));
      P = Array.from({ length: n }, () => ({ x: R() * w, y: R() * h, k: .45 + R(), r: (.6 + R() * a.t) * (hero ? 1 : 1.35), c: a.c[Math.floor(R() * a.c.length)], f: R() * T, v: 1 + R() * 2 }));
    };
    const image = (t) => {
      id = 0; if (!vu || !w) return;
      if (t - avant < 30) { id = requestAnimationFrame(image); return; }                 // trente images par seconde suffisent
      const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t; x.clearRect(0, 0, w, h); x.globalCompositeOperation = a.petale ? "source-over" : "lighter";
      for (const p of P) {
        p.f += dt * p.v; p.x += (a.vx * p.k + Math.sin(p.f) * 7) * dt; p.y += a.vy * p.k * dt;
        if (p.x > w + 9) p.x = -9; if (p.x < -9) p.x = w + 9; if (p.y > h + 9) p.y = -9; if (p.y < -9) p.y = h + 9;
        const bord = Math.min(1, p.y / 70, (h - p.y) / 70), o = Math.max(0, bord) * (1 - a.s * .5 + a.s * .5 * Math.sin(p.f * 2));
        if (a.petale) { x.save(); x.translate(p.x, p.y); x.rotate(p.f); x.fillStyle = `rgba(${p.c},${o * .85})`; x.beginPath(); x.ellipse(0, 0, p.r * 1.7, p.r * .8, 0, 0, T); x.fill(); x.restore(); continue; }
        x.fillStyle = `rgba(${p.c},${o * .2})`; x.beginPath(); x.arc(p.x, p.y, p.r * 3.8, 0, T); x.fill();
        x.fillStyle = `rgba(${p.c},${o})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, T); x.fill();
      }
      if (hero) {
        prochaine -= dt;
        if (prochaine < 0 && !filante) filante = { x: w * (.02 + R() * .3), y: h * (.03 + R() * .12), t: 0 };
        if (filante) {
          const f = filante; f.t += dt / .9; const X = f.x + f.t * w * .22, Y = f.y + f.t * w * .07, o = Math.sin(Math.min(1, f.t) * Math.PI);
          const g = x.createLinearGradient(X, Y, X - w * .09, Y - w * .029); g.addColorStop(0, `rgba(255,248,226,${o})`); g.addColorStop(1, "rgba(255,227,168,0)");
          x.strokeStyle = g; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - w * .09, Y - w * .029); x.stroke();
          if (f.t >= 1) { filante = null; prochaine = 6 + R() * 8; }
        }
      }
      id = requestAnimationFrame(image);
    };
    new ResizeObserver(mesurer).observe(toile);
    new IntersectionObserver((e) => { vu = e[e.length - 1].isIntersecting; if (vu && !id) { avant = performance.now(); id = requestAnimationFrame(image); } }).observe(toile);
  };
  document.querySelectorAll("canvas[data-air]").forEach(lancer);
})();
