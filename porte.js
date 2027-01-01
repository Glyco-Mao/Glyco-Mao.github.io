/* Page Installer : reconnaît l'ordinateur, copie les empreintes, et sème quelques étoiles. Sans ce fichier, tout reste lisible et téléchargeable. */
(() => {
  const $ = (s) => document.querySelectorAll(s), un = (i) => document.getElementById(i), OS = ["windows", "mac", "linux"];
  const choisir = (o) => { un("os-" + o).checked = true; };
  const ua = navigator.userAgent, tactile = /Android|iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
  if (!tactile) choisir(/Mac/.test(ua) ? "mac" : /Linux|X11/.test(ua) ? "linux" : "windows");
  // un ancien lien vers #mac ou #linux ouvre le bon onglet
  const ancre = () => { const o = location.hash.slice(1); if (OS.includes(o)) { choisir(o); un(o).scrollIntoView(); } };
  addEventListener("hashchange", ancre); ancre();

  $(".onglets input").forEach((i) => i.addEventListener("change", () => { un("depart").textContent = ""; }));

  if (tactile) {
    const b = un("partager"), adresse = location.href.split("#")[0]; un("telephone").hidden = false;
    b.addEventListener("click", async () => {
      try { if (navigator.share) await navigator.share({ title: "Installer Astralys", url: adresse }); else { await navigator.clipboard.writeText(adresse); b.textContent = "Adresse copiée"; } } catch { /* le visiteur a refermé le partage */ }
    });
  }
  if (navigator.clipboard) $("[data-copie]").forEach((b) => {
    b.hidden = false;
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(b.previousElementSibling.textContent); b.textContent = "Copié"; } catch { b.textContent = "Copie refusée"; }
      setTimeout(() => { b.textContent = "Copier"; }, 1800);
    });
  });

  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  const etoile = (x, y, dx, dy, t, ms) => {
    const e = document.createElement("i"); e.className = "eclat"; e.style.cssText = `left:${x}px;top:${y}px;width:${t}px;height:${t}px`; document.body.append(e);
    e.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0 }, { transform: `translate(calc(-50% + ${dx * .5}px),calc(-50% + ${dy * .5}px)) scale(1) rotate(45deg)`, opacity: 1, offset: .3 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(0) rotate(90deg)`, opacity: 0 }], { duration: ms, easing: "ease-out" }).onfinish = () => e.remove();
  };
  $(".bouton.grand").forEach((b) => b.addEventListener("click", () => {
    un("depart").textContent = "Le téléchargement commence. En attendant, lisez l'étape 2, juste en dessous.";
    if (calme.matches) return;
    const r = b.getBoundingClientRect();
    for (let k = 0; k < 26; k++) { const a = Math.PI * 2 * k / 26, d = 60 + Math.random() * 110; etoile(r.left + r.width * (.5 + Math.cos(a) * .45), r.top + r.height * (.5 + Math.sin(a) * .45), Math.cos(a) * d, Math.sin(a) * d, 8 + Math.random() * 14, 800 + Math.random() * 700); }
  }));
  // une traînée d'étoiles derrière la souris, dans le ciel du haut seulement
  let dernier = 0;
  document.querySelector(".porte").addEventListener("pointermove", (v) => {
    if (calme.matches || v.pointerType !== "mouse" || v.timeStamp - dernier < 55) return;
    dernier = v.timeStamp; etoile(v.clientX, v.clientY, (Math.random() - .5) * 36, 14 + Math.random() * 30, 6 + Math.random() * 9, 900);
  });
})();
