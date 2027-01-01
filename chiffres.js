/* Les totaux du jeu, lus chez GitHub : le serveur du jeu les y dépose, et cette page ne le contacte jamais. Sans réponse, la partie reste cachée. */
(() => {
  const bloc = document.getElementById("chiffres"); if (!bloc) return;
  const D = "Glyco-Mao/Glyco-Mao.github.io", PERIME = 1500, CLES = ["joueurs", "personnages", "combats", "creatures", "quetes", "donjons"];
  const SOURCES = [[`https://api.github.com/repos/${D}/contents/chiffres.json?ref=chiffres`, { Accept: "application/vnd.github.raw+json" }],   // à la minute ; limité par visiteur
                   [`https://raw.githubusercontent.com/${D}/chiffres/chiffres.json`, {}]];                                                     // à cinq minutes près, sans limite
  const ecrire = (id, t) => { const x = document.getElementById(id); if (x.textContent !== t) x.textContent = t; };
  const lire = async () => {
    for (const [u, headers] of SOURCES) try { const r = await fetch(u, { headers }); if (r.ok) return await r.json(); } catch { /* source suivante */ }
    return null;
  };
  let dernier = null;
  const montrer = () => {
    const d = dernier; if (!d || !CLES.every((c) => Number.isFinite(d[c]))) return;
    const age = Date.now() / 1000 - d.date, frais = age < PERIME, minutes = Math.max(0, Math.round(age / 60));
    for (const c of CLES) ecrire("n-" + c, d[c].toLocaleString("fr-FR"));
    if (!frais || !d.ouvert) ecrire("n-joueurs", "–");
    ecrire("l-joueurs", d.joueurs > 1 ? "joueurs connectés" : "joueur connecté");
    ecrire("chiffres-etat", !frais ? "Le serveur ne donne pas de nouvelles pour l'instant." : !d.ouvert ? "Le jeu est fermé un moment, il revient bientôt." : minutes < 2 ? "Le jeu est ouvert. Relevé à l'instant." : `Le jeu est ouvert. Relevé il y a ${minutes} minutes.`);
    bloc.dataset.etat = frais && d.ouvert ? "ouvert" : "ferme"; bloc.hidden = false;
  };
  const relever = async () => { if (document.hidden) return; dernier = await lire() ?? dernier; montrer(); };
  relever(); setInterval(relever, 90000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && (!dernier || Date.now() / 1000 - dernier.date > 90)) relever(); });
})();
