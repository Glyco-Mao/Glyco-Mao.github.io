/* Musique de fond, à faible volume. Les navigateurs refusent le son avant un premier geste du visiteur : on essaie tout de suite, sinon elle part au
   premier clic, appui ou touche. Le bouton la coupe, et ce choix est retenu. D'une page à l'autre, elle reprend où elle en était. */
(() => {
  const bouton = document.getElementById("musique"); if (!bouton) return;
  const VOLUME = .14, SEUIL = .01, son = new Audio("musique/enchanted-tiki-86.mp3");
  const lire = (z, k) => { try { return z().getItem(k); } catch { return null; } };
  const noter = (z, k, v) => { try { z().setItem(k, v); } catch { /* navigation privée : le choix ne vaut que pour cette page */ } };
  const garde = () => localStorage, visite = () => sessionStorage, GESTES = ["pointerup", "click", "keydown", "touchend"];
  let voulue = lire(garde, "musique") !== "non", monte = 0, film = false;
  son.loop = true; son.preload = voulue ? "auto" : "none"; son.volume = SEUIL;     // jamais zéro : Firefox laisserait partir un son muet, puis l'arrêterait dès qu'il s'entend
  // sur iPhone, une page ne peut pas baisser le volume d'un son : on le fait passer par un réglage de gain
  const fixe = Math.abs(son.volume - SEUIL) > .005; let gain = null;
  const volume = () => gain ? gain.gain.value : son.volume, regler = (v) => { if (gain) gain.gain.value = v; else son.volume = v; };
  const brancher = () => {
    if (!fixe) return;
    if (!gain) { const c = new (window.AudioContext || window.webkitAudioContext)(); gain = c.createGain(); gain.gain.value = SEUIL; c.createMediaElementSource(son).connect(gain).connect(c.destination); }
    gain.context.resume();
  };
  const ou = parseFloat(lire(visite, "musique-ou")); if (ou > 0) son.addEventListener("loadedmetadata", () => { if (ou < son.duration) son.currentTime = ou; }, { once: true });
  const montrer = () => { const joue = !son.paused; bouton.setAttribute("aria-pressed", joue); bouton.setAttribute("aria-label", joue ? "Couper la musique" : "Lancer la musique"); bouton.title = bouton.getAttribute("aria-label"); };
  const fondu = () => { clearInterval(monte); monte = setInterval(() => { regler(Math.min(VOLUME, volume() + VOLUME / 40)); if (volume() >= VOLUME - .001) clearInterval(monte); }, 50); };
  const jouer = () => { brancher(); return son.play().then(fondu); };
  const geste = (e) => { if (!bouton.contains(e.target) && voulue && !film && !e.target.closest?.("video") && son.paused) jouer().catch(() => {}); };
  son.addEventListener("play", montrer); son.addEventListener("pause", montrer);
  bouton.addEventListener("click", () => {
    voulue = son.paused; noter(garde, "musique", voulue ? "oui" : "non");
    if (voulue) jouer().catch(() => {}); else { clearInterval(monte); son.pause(); regler(SEUIL); }
  });
  // onglet caché : silence ; au retour, elle reprend si elle jouait
  let reprendre = false;
  document.addEventListener("visibilitychange", () => { if (document.hidden) { reprendre = !son.paused; son.pause(); } else if (reprendre && voulue && !film) jouer().catch(() => {}); });
  // bande-annonce : la musique du site se tait pendant la lecture, et revient ensuite si elle jouait
  document.querySelectorAll("video").forEach((v) => {
    let jouait = false;
    v.addEventListener("play", () => { film = true; jouait = !son.paused; clearInterval(monte); son.pause(); regler(SEUIL); });
    v.addEventListener("pause", () => { film = false; if (jouait && voulue && !document.hidden) jouer().catch(() => {}); });
  });
  addEventListener("pagehide", () => noter(visite, "musique-ou", String(son.currentTime)));
  bouton.hidden = false; montrer();
  GESTES.forEach((g) => addEventListener(g, geste, true));
  if (voulue && !fixe) jouer().catch(() => {});
})();
