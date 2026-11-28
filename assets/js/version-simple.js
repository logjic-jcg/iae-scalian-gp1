// ---------------------------------------------------------------------------
// v81 (Bento HRBP : « À propos ») · v80 (texte de la bulle de note, attestation) · v79 (Pascal : temps gagné selon la réponse apportée) · v78.1 (attestation employeur : 5 étoiles de démo) · v78 (note en étoiles : Décider et fiche irritant) · v77 (Bento : « Autre service ») · v76 (Bento : ressources du pitch) · v75 (Décider : aides (i) ciblées) · v74 (Décider focalisé depuis Repérer / fiche) · v73 (semaines du calendrier) · v72 (Pascal : « Pilotage et temps gagné » en panneau) · v68.4 (Bento : vidéo de présentation) · v68.3 (mention « Brouillon à relire avant import » masquée) · v68.2 (« Autre » hors des listes : mêmes totaux partout) · v68.1 (« Voir la spécification » → Décider) · v68 (Décider en 4 étapes, fiche en familles, accords singulier/pluriel) · v67.15 (Repérer : pictos des 3 indicateurs, réponse retenue sous « Validé ») · v67.14 (Pascal : PDF / mail au titre, 3 liens en panneau latéral) · v67.13 (header « RH · Assistant irritants » en version simple) · v67.12 (Repérer : Actualiser à gauche des icônes d'export) · v67.11 (Bento + boucle de l'assistant ; onglet Réglages seulement depuis le Bento) · v67.10 (Bento : Liens + Affichage ; fiche sans « Voir la spécification » ; « Améliorer dans la durée ») · v67.9.1 (correctif : Décider bloqué par un état mémorisé ancien) · v67.9 (contradicteur replié, Suivre → Revue des agents IA en panneau) · v67.8 (Décider : filtre Essentiel/Tous, allègements, bouton skill aligné) · v67.7 (panneau latéral Tendances / Tableau de bord) · v67.6 (Repérer : colonne Confiance, colonnes resserrées) · v67.5 (Repérer : filtre Essentiel/Tous, PDF et mail ; interrupteur seulement dans le Bento) · v67.4 (Bento allégé, simple par défaut) · v67.3 (relecture Oui/Non) · v67.2 (réponse au mail dans Décider) · v67.1 : interrupteur « Version simple / Version complète » (Julien et Direction)
// ---------------------------------------------------------------------------
// Version complète = le site exactement comme avant (choix par défaut).
// Version simple = un « sous-site » reprenant la maquette « ACIA simplifié » :
//   Julien : Repérer (qu'est-ce qui revient ?) · Décider (que fait-on ?) ·
//            Suivre (= Revue mensuelle) · Réglages (= Types d'irritants)
//   Direction : Vue d'ensemble seule, détails repliés, 3 points pour le comité,
//            accès à « Pilotage et ROI » et « Pour en parler avec l'équipe ».
// Repérer et Décider sont de NOUVEAUX écrans qui lisent les mêmes calculs que
// le Tableau de bord (donneesTdb, tdbAExaminer, tdbEffet) et enregistrent la
// décision avec la fonction existante enregistrerDecision (mêmes règles).
// Aucun écran existant n'est modifié ; rien ne change dans Make ni dans la base.
// Retrait complet : enlever la ligne <script src="assets/js/version-simple.js">.
// ---------------------------------------------------------------------------
(function () {
  const CLE = "acia.version";
  const SIMPLE = {
    hrbp: [["s_reperer", "Repérer", "Qu'est-ce qui revient ?"], ["s_decider", "Décider", "Que fait-on ?"], ["b_revue", "Suivre", "Est-ce que ça marche ?"]],
    dir: [["ensemble", "Vue d’ensemble", "Où en est-on ?"]],
  };
  const NOUVEAUX = ["s_reperer", "s_decider"];

  // v67.4 : version simple par défaut ; la version complète seulement si elle a été choisie dans ce navigateur.
  function lire() { try { return localStorage.getItem(CLE) !== "complete"; } catch (e) { return true; } }
  function ecrire(v) { try { localStorage.setItem(CLE, v ? "simple" : "complete"); } catch (e) { /* stockage bloqué */ } }
  let simple = lire();
  function concerne() { return !!SIMPLE[state.role]; }
  function actif() { return simple && concerne(); }
  function idsSimples() { return (SIMPLE[state.role] || []).map(function (t) { return t[0]; }); }

  state.vs = state.vs || { sel: "", tout: false, rep: {}, stat: {}, sem: {}, comm: {} };
  // v67.9.1 : l'état mémorisé de l'onglet (etat.js) est rechargé APRÈS ce fichier et peut venir
  // d'une version précédente : chaque champ est recréé s'il manque, avant chaque dessin.
  function etatVs() {
    if (!state.vs || typeof state.vs !== "object") state.vs = {};
    ["rep", "stat", "sem", "comm", "avdVu"].forEach(function (k) { if (!state.vs[k] || typeof state.vs[k] !== "object") state.vs[k] = {}; });
    return state.vs;
  }
  etatVs();
  const ouverts = {};

  // ----------------------------------------------------------------- styles
  const css = document.createElement("style");
  css.textContent = [
    ".vs-switch{margin-left:auto;align-self:center;display:inline-flex;border:1px solid rgba(255,255,255,.35);border-radius:999px;overflow:hidden}",
    ".vs-switch button{border:0;background:transparent;color:rgba(255,255,255,.78);font:inherit;font-size:12px;font-weight:600;padding:4px 12px;cursor:pointer}",
    ".vs-switch button[aria-pressed=true]{background:#fff;color:var(--dark)}",
    ".vs-switch button:focus-visible{outline:2px solid #fff;outline-offset:-2px}",
    "body.acia-simple .fi-btns [onclick^='ficheVoirSpec']{display:none}",
    ".vs-bento{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--line);font-size:12px;font-weight:600;color:var(--muted)}",
    ".exp-ic .vs-act-date{align-self:center;font-size:12px;font-weight:500;color:#6b6280;margin-right:2px;white-space:nowrap;letter-spacing:0;text-transform:none}",
    ".exp-ic button:disabled{opacity:.4;cursor:not-allowed;background:transparent;border-color:transparent}",
    ".bento-grid a[hidden],.bento > [hidden]{display:none !important}",
    ".vs-switch.clair{margin-left:0;border-color:var(--line)}",
    ".vs-switch.clair button{color:var(--ink)}",
    ".vs-switch.clair button[aria-pressed=true]{background:var(--dark);color:#fff}",
    ".vs-switch.clair button:focus-visible{outline-color:var(--accent)}",
    ".vs-tbl .vs-c{width:1%;white-space:nowrap}",
    ".vs-tbl .vs-irr{width:34%;min-width:200px;padding-right:40px}",
    ".vs-tbl .vs-act{width:auto;text-align:right;white-space:nowrap}",
    ".vs-tbl th.vs-c,.vs-tbl td.vs-c{padding-left:16px;padding-right:16px}",
    ".vs-tbl th.vs-c.vs-n,.vs-tbl td.vs-c.vs-n{text-align:center !important}",
    "#vs-voile{position:fixed;inset:0;background:rgba(20,8,50,.38);z-index:60;opacity:0;pointer-events:none;transition:opacity .2s}",
    "#vs-voile.ouvert{opacity:1;pointer-events:auto}",
    "#vs-panneau{position:fixed;top:0;right:0;bottom:0;width:min(1080px,94vw);background:var(--bg);z-index:61;box-shadow:-12px 0 32px rgba(20,8,50,.25);transform:translateX(102%);transition:transform .25s ease;display:flex;flex-direction:column}",
    "#vs-panneau.ouvert{transform:none}",
    ".vs-pan-tete{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 20px;background:var(--dark);color:#fff}",
    ".vs-pan-tete b{font-size:16px}.vs-pan-tete small{display:block;font-size:12px;opacity:.75;font-weight:400}",
    ".vs-pan-ferme{border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;border-radius:8px;padding:6px 12px;font:inherit;font-weight:600;cursor:pointer}",
    ".vs-pan-ferme:focus-visible{outline:2px solid #fff;outline-offset:2px}",
    ".vs-pan-corps{flex:1;overflow:auto;padding:20px}",
    "#vs-panneau .exp-ic{display:none}",
    "body.vs-pan-ouvert{overflow:hidden}",
    "body.vs-pan-ouvert .btn-haut{display:none}",
    "@media (prefers-reduced-motion:reduce){#vs-panneau,#vs-voile{transition:none}}",
    "@media (max-width:760px){#vs-panneau{width:100vw}.vs-pan-corps{padding:14px}}",
    "@media print{#vs-panneau,#vs-voile{display:none !important}}",
    ".vs-conf{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;font-size:13px;font-variant-numeric:tabular-nums}",
    ".vs-conf-b{display:inline-flex;width:34px;height:6px;border-radius:3px;overflow:hidden;background:#f1edf6}",
    ".vs-conf-v{display:inline-grid;place-items:center;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:#fef3c7;color:#b45309;border:1px solid #fde68a;font-size:10.5px;font-weight:700}",
    ".tab .vs-q{display:block;font-size:11px;font-weight:400;opacity:.8;line-height:1.2}",
    ".tab .vs-num{display:inline-block;min-width:18px;padding:0 6px;margin-left:6px;border-radius:999px;background:#e11d48;color:#fff;font-size:11px;font-weight:700;line-height:18px;text-align:center}",
    ".tab.vs-gear{margin-left:8px}",
    "body.acia-simple #main > p.note ~ p.note{display:none}",
    ".vs-lead{color:var(--muted);margin:-4px 0 14px;font-size:14px}",
    ".vs-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}",
    ".vs-tile{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px}",
    ".vs-tile b{display:block;font-size:28px;line-height:1.2;font-variant-numeric:tabular-nums}",
    ".vs-etape{padding:0;overflow:hidden}",
    ".vs-et-h{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line);background:#faf8fd}",
    ".vs-et-n{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:#4b2882;color:#fff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}",
    ".vs-et-t{font-weight:700;color:#2b1452;font-size:15px}.vs-et-t small{font-weight:500;color:var(--muted);font-size:12px;margin-left:4px}",
    ".vs-et-s{margin-left:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;text-align:right}",
    ".vs-et-rep{font-size:12px;color:var(--muted)}",
    ".vs-et-b{padding:14px 16px}",
    ".vs-et-b .vs-plat .rv-top{margin:0}",
    ".vs-et-note{font-size:13px;margin:8px 0 0;color:#3b3355}",
    ".vs-et-b > .card{border:0;padding:0;margin:0 0 12px;box-shadow:none;background:transparent}",
    ".vs-et-b > .card .kpi-h{margin-bottom:4px}",
    ".vs-fam{border:1px solid var(--line);border-radius:10px;margin:0 0 8px;background:#fff}",
    ".vs-fam summary{display:flex;align-items:baseline;gap:8px;padding:10px 12px;cursor:pointer;list-style:none}",
    ".vs-fam summary::-webkit-details-marker{display:none}",
    ".vs-fam summary::before{content:'▸';color:#4b2882;font-size:12px}.vs-fam[open] summary::before{content:'▾'}",
    ".vs-fam summary b{color:#2b1452}.vs-fam summary small{color:var(--muted);font-size:12px}",
    ".vs-fam-c{margin-left:auto;font-size:12px;font-weight:600;color:#047857;background:#ecfdf5;border-radius:999px;padding:1px 8px}.vs-fam-c.manque{color:#b45309;background:#fffbeb}",
    ".vs-fam-t{width:100%;font-size:13px;border-collapse:collapse;margin:0 0 6px}",
    ".vs-fam-t th{width:34%;text-align:left;font-weight:500;color:#64748b;vertical-align:top;padding:6px 10px 6px 12px}",
    ".vs-fam-t td{padding:6px 12px 6px 0;vertical-align:top}",
    ".vs-fam-t tr+tr th,.vs-fam-t tr+tr td{border-top:1px solid var(--line)}",
    "@media (max-width:760px){.vs-et-h{flex-wrap:wrap}.vs-et-s{margin-left:32px;justify-content:flex-start}.vs-fam-t th{width:40%}}",
    ".vs-tile-h{display:flex;align-items:center;gap:10px;margin-bottom:2px}",
    ".vs-tile .tend-ic{display:inline-flex;width:34px;height:34px}",
    ".vs-rep{display:block;font-size:12px;color:var(--muted);margin-top:4px;line-height:1.3}",
    ".vs-tile span{display:block;font-weight:600}.vs-tile small{display:block;color:var(--muted);font-size:13px}",
    ".vs-tbl{width:100%;border-collapse:collapse}",
    ".vs-tbl th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);padding:10px 12px;border-bottom:1px solid var(--line);background:var(--lav)}",
    ".vs-tbl td{padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:middle}",
    ".vs-tbl tr:last-child td{border-bottom:0}",
    ".vs-tbl .vs-n{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}",
    ".vs-src{display:block;font-size:12px;color:var(--faint)}",
    ".vs-nom{font-weight:700;color:var(--ink);text-decoration:none}.vs-nom:hover{text-decoration:underline}",
    ".vs-go{border:1px solid var(--accent);background:#fff;color:var(--accent);border-radius:8px;padding:5px 11px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}",
    ".vs-go.p{background:var(--accent);color:#fff}",
    "details.vs-repli{background:#fff;border:1px solid var(--line);border-radius:14px;margin:12px 0}",
    "details.vs-repli > summary{cursor:pointer;padding:11px 16px;font-weight:600;color:var(--accent)}",
    "details.vs-repli > summary span{font-weight:400;color:var(--muted);font-size:13px;margin-left:6px}",
    "details.vs-repli[open] > summary{border-bottom:1px solid var(--line)}",
    "details.vs-repli > .vs-in{padding:12px 16px}",
    ".vs-dec{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:16px;align-items:start}",
    ".vs-list{display:grid;gap:6px}",
    ".vs-it{display:flex;justify-content:space-between;gap:8px;align-items:center;text-align:left;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;color:var(--ink);cursor:pointer}",
    ".vs-it[aria-current=true]{border-color:var(--accent);box-shadow:inset 3px 0 0 var(--accent)}",
    ".vs-it .t{font-weight:700;font-size:14px;display:block;margin-bottom:3px}",
    ".vs-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}",
    ".vs-ch{border:1px solid var(--line);background:#fff;border-radius:12px;padding:12px;text-align:left;font:inherit;color:var(--ink);cursor:pointer}",
    ".vs-ch b{display:block}.vs-ch small{display:block;color:var(--muted);font-size:13px;margin-top:2px}",
    ".vs-ch[aria-pressed=true]{border-color:var(--accent);background:var(--lav)}",
    ".vs-reco{display:block;font-size:11px;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:.05em}",
    ".vs-seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}",
    ".vs-seg button{border:0;background:#fff;padding:8px 14px;font:inherit;font-weight:600;color:var(--ink);cursor:pointer}",
    ".vs-seg button[aria-pressed=true]{background:var(--accent);color:#fff}",
    ".vs-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}",
    ".vs-row .btn{width:auto;margin-top:0}",
    ".vs-opts{margin-top:10px}.vs-opts summary{cursor:pointer;font-size:13px;color:var(--accent);font-weight:600}",
    ".vs-opts label{display:block;font-size:13px;font-weight:600;margin-top:8px}",
    ".vs-opts input{display:block;width:100%;margin-top:4px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font:inherit}",
    ".vs-stack > * + *{margin-top:16px}",
    ".vs-etape:has(.vs-i-bulle){overflow:visible}",
    ".vs-reco{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}",
    ".vs-reco .st{font-size:20px;letter-spacing:1px;line-height:1}.vs-reco .on{color:#f5b301}.vs-reco .off{color:#ddd6e8}",
    ".vs-reco .lib{text-transform:none;letter-spacing:0;font-size:12px;font-weight:700;color:#8a5a00;background:#fff3cf;border:1px solid #f0d27a;border-radius:5px;padding:2px 7px}",
    ".vs-i-bulle.d{left:auto;right:-8px}.vs-i-bulle.d:before{left:auto;right:14px}.vs-i-bulle ul{margin:6px 0 0;padding:0;list-style:none}.vs-i-bulle li{margin:3px 0}",
    ".b-orange{background:#ffedd5;color:#9a3412;border-color:#fdba74}",
    ".vs-tl{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}",
    ".fi-head .vs-tl .fi-title{margin:0}",
    ".vs-i-w{position:relative;display:inline-block;vertical-align:middle;margin-left:6px}",
    ".vs-i{width:20px;height:20px;border-radius:50%;border:1px solid #b9a8d6;background:#fff;color:#4b2882;font:italic 700 12px/18px Georgia,serif;padding:0;cursor:pointer}",
    ".vs-i[aria-expanded=true]{background:#4b2882;color:#fff;border-color:#4b2882}",
    ".vs-i-bulle{position:absolute;left:-8px;top:28px;z-index:30;width:300px;max-width:78vw;background:#2a1450;color:#fff;font-size:13px;line-height:1.45;font-weight:400!important;font-style:normal;text-transform:none;letter-spacing:0;padding:10px 12px;border-radius:8px;box-shadow:0 6px 18px rgba(26,16,48,.25);white-space:normal;text-align:left}",
    ".vs-i-bulle:before{content:'';position:absolute;top:-6px;left:14px;border:6px solid transparent;border-top:0;border-bottom-color:#2a1450}",
    ".vs-liens{display:grid;gap:8px;margin-top:12px}",
    ".vs-lien{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 16px;font:inherit;font-weight:600;color:var(--accent);cursor:pointer;text-align:left}",
    ".vs-lien small{font-weight:400;color:var(--muted)}",
    "@media (max-width:760px){.vs-tiles,.vs-choices,.vs-dec{grid-template-columns:minmax(0,1fr)}.vs-hide-sm{display:none}.vs-switch{margin-left:0}}",
  ].join("");
  document.head.appendChild(css);

  // ------------------------------------------------------------- utilitaires
  function lignes() {
    const D = donneesTdb();
    if (D.erreur) return { erreur: D.erreur };
    const L = D.types.map(function (t) {
      const p = D.parCode[t.code] || { total: 0, parSem: {}, semMax: 0 };
      const d = D.decision(t.code);
      return { code: t.code, label: t.label, p: p, d: d, ex: tdbAExaminer(p), effet: d && d.statut !== "ECARTE" ? tdbEffet(p, Number(d.semaine_effet) || 0) : null };
    });
    return { L: L, semMax: Math.max.apply(null, [0].concat(L.map(function (l) { return l.p.semMax || 0; }))) };
  }
  function attente(l) { return !l.d && l.ex; }
  function rang(l) { return (attente(l) ? 0 : !l.d ? 1 : 2); }
  function trier(L) { return L.slice().sort(function (a, b) { return (rang(a) - rang(b)) || (b.p.total - a.p.total); }); }
  function etiquette(l) {
    if (attente(l)) return badge("b-rose", "À examiner");
    if (!l.d) return badge("b-sky", "Sans décision");
    const s = libStatut(l.d.statut);
    return badge(s.cls, s.label);
  }
  // v67.15 : colonne État de Repérer : pour un irritant validé, la réponse retenue sous le badge.
  function etatTableau(l) {
    return etiquette(l) + (l.d && l.d.statut === "VALIDE" && l.d.reponse ? '<span class="vs-rep">' + esc(libReponse(l.d.reponse)) + "</span>" : "");
  }
  // v68 : accords singulier / pluriel (0 et 1 au singulier).
  function nb(n, sing, plur) { return n + " " + (Math.abs(Number(n)) >= 2 ? plur : sing); }
  function sig(n) { return nb(n, "signal", "signaux"); }
  // v68 : bloc d'étape de l'écran Décider (même en-tête pour chaque bloc : numéro, picto, titre, état à droite).
  function etape(n, ic, titre, statut, corps, extra) {
    return '<section class="card vs-etape"' + (extra || "") + '><div class="vs-et-h"><span class="vs-et-n">' + n + "</span>" + (typeof tendIcone === "function" ? tendIcone(ic) : "") +
      '<div class="vs-et-t">' + titre + '</div><div class="vs-et-s">' + (statut || "") + '</div></div><div class="vs-et-b">' + corps + "</div></section>";
  }
  function source(code) { return code === CODE_CR ? "Comptes rendus" : "Boîte RH"; }
  function spark(p, semMax) {
    const sem = []; for (let s = Math.max(1, semMax - 5); s <= semMax; s++) sem.push(s);
    const max = Math.max(2, Math.max.apply(null, sem.map(function (s) { return p.parSem[s] || 0; })));
    const h = 24, bw = 11, g = 3;
    const barres = sem.map(function (s, k) {
      const v = p.parSem[s] || 0, bh = v ? Math.max(3, Math.round(v / max * (h - 2))) : 2;
      return '<rect x="' + (k * (bw + g)) + '" y="' + (h - bh) + '" width="' + bw + '" height="' + bh + '" rx="2" fill="' + (k >= sem.length - 2 ? "#4b2882" : "#bfb3d2") + '"><title>' + semLib(s) + " : " + v + "</title></rect>";
    }).join("");
    return '<svg width="' + (sem.length * (bw + g)) + '" height="' + h + '" role="img" aria-label="Signaux des semaines ' + semLib(sem[0]) + " à " + semLib(semMax) + '">' + barres + "</svg>";
  }
  // v67.15 : picto (mêmes icônes que la Vue d'ensemble de Pascal) devant la valeur.
  function tuile(v, l, s, ic) { return '<div class="vs-tile"><div class="vs-tile-h">' + (ic && typeof tendIcone === "function" ? tendIcone(ic) : "") + "<b>" + esc(v) + "</b></div><span>" + esc(l) + "</span><small>" + esc(s) + "</small></div>"; }
  function sansBase(titre, msg) { return "<h2>" + titre + '</h2><div class="card"><p class="note" style="margin:0">' + esc(msg) + '</p><p class="note">Aucun chiffre n\'est affiché sans la base.</p></div>'; }

  // ---------------------------------------------------------------- Repérer
  function vsReperer() {
    if (state.ficheCode) return viewFicheIrritant();
    const R = lignes();
    if (R.erreur) return sansBase("Ce qui revient", R.erreur);
    const signales = R.L.filter(function (l) { return l.p.total > 0 && l.code !== "AUTRE"; });
    const nAtt = signales.filter(attente).length, nSD = signales.filter(function (l) { return !l.d; }).length;
    const enPlace = R.L.filter(function (l) { return l.effet && l.d.statut === "VALIDE"; });
    const baisse = enPlace.filter(function (l) { return l.effet.verdict === "BAISSE"; });
    // v67.5 : « Essentiel » = à examiner, sans décision à 3 signaux ou plus, validés ; « Tous » = tout irritant signalé ou décidé.
    const tous = trier(R.L.filter(function (l) { return l.code !== "AUTRE" && (l.p.total > 0 || l.d); }));
    const essentiels = tous.filter(essentiel);
    const autre = R.L.find(function (l) { return l.code === "AUTRE"; }), autreN = autre ? autre.p.total : 0;
    const visibles = state.vs.tousIrr ? tous : essentiels;
    const caches = R.L.filter(function (l) { return l.code !== "AUTRE"; }).length - tous.length;
    const masques = tous.length - essentiels.length;
    const filtre = '<div class="vs-row" style="margin:0 0 10px"><div class="vs-seg vs-filtre" role="group" aria-label="Irritants affichés">' +
      '<button aria-pressed="' + !state.vs.tousIrr + '" onclick="vsTousIrr(false)" title="À examiner, sans décision à 3 signaux ou plus, validés">Essentiel (' + essentiels.length + ")</button>" +
      '<button aria-pressed="' + !!state.vs.tousIrr + '" onclick="vsTousIrr(true)" title="Tous les irritants signalés ou décidés">Tous les irritants (' + tous.length + ")</button></div>" +
      (!state.vs.tousIrr && masques ? '<span class="note" style="margin:0">' + nb(masques, "irritant masqué", "irritants masqués") + " : sans décision à moins de 3 signaux, à surveiller ou écartés.</span>" : "") + "</div>";
    const C = confiances();
    const rows = visibles.map(function (l) {
      return '<tr><td class="vs-irr">' + lienNom(l) + '<span class="vs-src">' + source(l.code) + '</span></td><td class="vs-hide-sm vs-c">' + spark(l.p, R.semMax) + '</td><td class="vs-c vs-n">' + l.p.total + '</td><td class="vs-c">' + confCellule(C[l.code]) + '</td><td class="vs-c">' + etatTableau(l) + "</td>" +
        '<td class="vs-act"><button class="vs-go' + (l.d ? "" : " p") + '" onclick="vsAllerDecider(\'' + l.code + '\')">' + (l.d ? "Voir →" : "Décider →") + "</button></td></tr>";
    }).join("") || '<tr><td colspan="5" class="note">Aucun irritant dans cette sélection.</td></tr>';
    return relanceSimple(expAjouterSimple("<h2>Ce qui revient</h2>")) +
      '<p class="vs-lead">Boîte RH partagée et comptes rendus de réunion</p>' +
      '<div class="vs-tiles">' +
        tuile(nAtt, nAtt >= 2 ? "irritants à examiner" : "irritant à examiner", "3 signaux ou plus sur les 2 dernières semaines, sans décision", "loupe") +
        tuile(nSD + " / " + signales.length, "sans décision", "Irritants signalés que le HRBP n'a pas encore tranchés", "drapeau") +
        tuile(enPlace.length ? baisse.length + " sur " + enPlace.length : "—", enPlace.length >= 2 ? "réponses en place avec un effet visible" : "réponse en place avec un effet visible", "Au moins 20 % de signaux en moins par semaine", "courbe") +
      "</div>" +
      filtre + '<div class="tw"><table class="vs-tbl"><thead><tr><th class="vs-irr">Irritant</th><th class="vs-hide-sm vs-c" title="Signaux par semaine, 6 dernières semaines (les 2 dernières en foncé)">6 semaines</th><th class="vs-c vs-n">Signaux</th><th class="vs-c" title="Confiance de l\'IA au classement : signaux en confiance haute / total">Confiance</th><th class="vs-c">État</th><th class="vs-act"></th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<p class="note" style="margin-top:8px">Un signal = un mail classé dans ce type, ou une action de réunion reportée ou sans responsable. « À examiner » = 3 signaux ou plus sur les 2 dernières semaines observées. Confiance = auto-évaluation de l\'IA au classement, pas une probabilité mesurée : barre <b style="color:#4b2882">haute</b> · <b style="color:#8b6fc2">moyenne</b> · <b style="color:#d97706">basse</b> · non évaluée, chiffre = signaux en confiance haute / total, pastille orange = signaux en confiance basse, à vérifier.' +
      (autreN ? " " + sig(autreN) + " classé" + (autreN >= 2 ? "s" : "") + " « Autre » ne " + (autreN >= 2 ? "sont" : "est") + " pas dans ce tableau : à relire, puis créer un type dans Réglages si un motif revient." : "") +
      (caches ? " " + (caches >= 2 ? caches + " types sans aucun signal ne sont pas affichés." : caches + " type sans aucun signal n'est pas affiché.") : "") + "</p>" +
      '<div class="vs-liens">' +
        lien("tendances", "Détail semaine par semaine, période, comptes rendus, qualité du classement", "écran Tendances") +
        lien("b_pilotage", "Tableau de bord complet et indicateurs détaillés", "écran Tableau de bord") +
      "</div>";
  }
  // v67.12 : « Actualiser » à gauche des icônes d'export, même apparence qu'elles.
  // Mêmes règles que le bouton de Tendances : visible seulement si parametres/ihm.refresh_ihm vaut 1,
  // une relance toutes les 10 minutes au plus ; Make revérifie lui-même. Même fonction relancerTraitement().
  const SVG_ACT = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>';
  function relanceSimple(h) {
    if (typeof parametresIhm !== "function" || typeof relancerTraitement !== "function") return h;
    const p = parametresIhm();
    if (!p || Number(p.refresh_ihm) !== 1 || h.indexOf('<span class="exp-ic">') < 0) return h;
    const delai = typeof RELANCE_DELAI_MIN === "number" ? RELANCE_DELAI_MIN : 10;
    const der = p.derniere_relance && p.derniere_relance.toDate ? p.derniere_relance.toDate() : null;
    const prochaine = der ? new Date(der.getTime() + delai * 60000) : null;
    const attente = prochaine && prochaine > new Date();
    const heure = function (d) { return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); };
    if (attente && !window.__vsRelanceTimer) {
      window.__vsRelanceTimer = setTimeout(function () { window.__vsRelanceTimer = null; if (state.tab === "s_reperer") render(); }, prochaine - new Date() + 1000);
    }
    const texte = state.msgRelance ? (state.msgRelance.indexOf("impossible") >= 0 ? "Relance impossible" : "Relance envoyée")
      : der ? "Actualisé le " + der.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) + " à " + heure(der) : "Jamais actualisé à la main";
    const titre = state.msgRelance || (attente ? "Prochaine relance possible à " + heure(prochaine) : "Relance la lecture de la boîte RH et des comptes rendus (une fois toutes les " + delai + " minutes au plus)");
    const bloc = '<span class="vs-act-date" title="' + esc(titre) + '">' + esc(texte) + "</span>" +
      '<button type="button" ' + (attente ? "disabled " : "") + 'onclick="vsRelancer()" title="' + esc(titre) + '" aria-label="Actualiser">' + SVG_ACT + "</button>";
    return h.replace('<span class="exp-ic">', '<span class="exp-ic">' + bloc);
  }
  window.vsRelancer = function () {
    relancerTraitement();
    setTimeout(function () { if (state.tab === "s_reperer") render(); }, 61000);
  };
  function essentiel(l) { return attente(l) || (!l.d && l.p.total >= 3) || (l.d && l.d.statut === "VALIDE"); }
  function expAjouterSimple(h) { return typeof expAjouter === "function" ? expAjouter(h) : h; }
  window.vsTousIrr = function (v) { state.vs.tousIrr = !!v; render(); };
  // Export PDF / partage par mail de « Repérer » (mêmes fonctions que la Revue mensuelle).
  if (typeof EXP_PAGES === "object") EXP_PAGES.s_reperer = "Repérer · ce qui revient";
  if (typeof expResume === "function") {
    const expResumeOrigine = expResume;
    expResume = function (c) {
      if (c && c.cle === "ensemble") {
        const R = lignes();
        if (R.erreur) return ["Données de la base indisponibles au moment du partage."];
        const signales = R.L.filter(function (l) { return l.p.total > 0 && l.code !== "AUTRE"; });
        const top = trier(R.L.filter(attente));
        const L = [nb(signales.length, "irritant signalé", "irritants signalés") + ", " + top.length + " à examiner sans décision, " + signales.filter(function (l) { return l.d && l.d.statut === "VALIDE"; }).length + " avec une réponse validée.", ""];
        if (top.length) { L.push("Points pour le comité :"); top.slice(0, 3).forEach(function (l) { L.push("- " + l.label + " : " + sig(l.p.total) + ", réponse proposée : " + libReponse(confDe(l.code).reco)); }); }
        return L;
      }
      if (!c || c.cle !== "s_reperer") return expResumeOrigine(c);
      const R = lignes();
      if (R.erreur) return ["Données de la base indisponibles au moment du partage."];
      const tous = trier(R.L.filter(function (l) { return l.code !== "AUTRE" && (l.p.total > 0 || l.d); }));
      const vis = state.vs.tousIrr ? tous : tous.filter(essentiel);
      const signales = R.L.filter(function (l) { return l.p.total > 0 && l.code !== "AUTRE"; });
      const L = [nb(signales.filter(attente).length, "irritant", "irritants") + " à examiner sans décision, " + signales.filter(function (l) { return !l.d; }).length + " sans décision sur " + nb(signales.length, "signalé", "signalés") + ".", "",
        (state.vs.tousIrr ? "Tous les irritants :" : "Irritants essentiels (à examiner, sans décision à 3 signaux ou plus, validés) :")];
      vis.forEach(function (l) {
        const et = attente(l) ? "à examiner" : !l.d ? "sans décision" : libStatut(l.d.statut).label.toLowerCase() + ", " + libReponse(l.d.reponse);
        L.push("- " + l.label + " : " + sig(l.p.total) + ", " + et);
      });
      return L;
    };
  }
  // Confiance par irritant : comptes haute / moyenne / basse / non évaluée, mêmes règles de comptage que les signaux.
  function confiances() {
    const R = {}, ajoute = function (c, n) { c = String(c || "").trim(); if (!c) return; const r = R[c] = R[c] || { HAUTE: 0, MOYENNE: 0, BASSE: 0, NE: 0, total: 0 }; r[n] += 1; r.total += 1; };
    const niv = function (v) { v = String(v || "").toUpperCase(); return v === "HAUTE" || v === "MOYENNE" || v === "BASSE" ? v : "NE"; };
    const fm = window.ACIA_FB.classement_mails;
    if (fm && fm.statut === "ok") fm.docs.forEach(function (d) {
      if (d.type === "ECARTE") return;
      const n = niv(d.confiance);
      ajoute(d.type, n);
      if (d.type_secondaire && String(d.type_secondaire).trim() !== String(d.type).trim()) ajoute(d.type_secondaire, n);
    });
    const fc = window.ACIA_FB.comptes_rendus;
    if (fc && fc.statut === "ok" && typeof lireAnalyseCR === "function") {
      const vus = {};
      fc.docs.filter(function (d) { return d.statut === "ANALYSE"; }).sort(function (a, b) { return (Number(a.jour_reunion) || 0) - (Number(b.jour_reunion) || 0); })
        .forEach(function (cr) {
          const a = lireAnalyseCR(cr.analyse), n = niv(a.confiance);
          a.actions.forEach(function (x) {
            let st = x.statut; if (st === "NOUVELLE" && vus[x.libelle]) st = "REPORTEE"; vus[x.libelle] = true;
            if (st === "REPORTEE" || (st !== "FERMEE" && !x.resp)) ajoute(CODE_CR, n);
          });
        });
    }
    return R;
  }
  // Cellule compacte : barre empilée (haute · moyenne · basse · non évaluée) + « haute / total », point orange si basse.
  function confCellule(r) {
    if (!r || !r.total) return '<span class="note">—</span>';
    const titre = "Confiance de l'IA : haute " + r.HAUTE + " · moyenne " + r.MOYENNE + " · basse " + r.BASSE + (r.NE ? " · non évaluée " + r.NE : "") + " (sur " + r.total + " signaux)";
    const seg = function (n, coul) { return n ? '<span style="display:block;height:100%;width:' + (100 * n / r.total).toFixed(1) + "%;background:" + coul + '"></span>' : ""; };
    return '<span class="vs-conf" title="' + esc(titre) + '" aria-label="' + esc(titre) + '">' +
      '<span class="vs-conf-b">' + seg(r.HAUTE, "#4b2882") + seg(r.MOYENNE, "#a48bcf") + seg(r.BASSE, "#f59e0b") + seg(r.NE, "#e3dcee") + "</span>" +
      "<span>" + r.HAUTE + "/" + r.total + "</span>" + (r.BASSE ? '<span class="vs-conf-v">' + r.BASSE + "</span>" : "") + "</span>";
  }
  function lienNom(l) { return '<a href="#" class="vs-nom" onclick="ouvrirFiche(\'' + l.code + '\', false);return false">' + esc(l.label) + "</a>"; }
  const PANNEAUX = { tendances: ["Tendances", "Détail semaine par semaine, période, comptes rendus, qualité du classement"], b_pilotage: ["Tableau de bord", "Pilotage des irritants et indicateurs détaillés"], b_agents: ["Revue des agents IA", "Agents en place : signaux mesurés, appréciation du HRBP, règles"],
    d_repart: ["Répartition et irritants à suivre", "Répartition par source et tableau complet des irritants"], dir_roi: ["Pilotage et temps gagné", "Temps rendu au HRBP, délai de prise en charge, euros en option"], dir_equipe: ["Pour en parler avec l’équipe", "Conseils de l'IA pour la discussion"] };
  function lien(tab, texte, cible) { return '<button class="vs-lien" onclick="' + (PANNEAUX[tab] ? "vsPanneau(\'" + tab + "\')" : "setTab(\'" + tab + "\')") + '"><span>' + esc(texte) + "</span><small>" + esc(cible) + " →</small></button>"; }

  // ---------------------------------------------------------------- Décider
  // v78 : note en étoiles (1 à 5) = dernière « Satisfaction de la RH » saisie dans la Revue des agents IA
  // (collection revues_agents, lecture seule). Pas de revue saisie : étoiles grises « Pas encore noté ».
  const NOTE_LIB = ["Pas encore noté", "À désactiver", "À corriger", "À examiner", "À surveiller", "Conforme aux attentes"];
  function noteCalc(code) {
    const fb = window.ACIA_FB && window.ACIA_FB.revues_agents;
    const L = fb && fb.statut === "ok" ? fb.docs.filter(function (r) { return r.code === code && typeof r.satisfaction === "number"; }) : [];
    if (!L.length) return { n: 0, v: null, mois: "" };
    const der = L.reduce(function (a, r) { return !a || String(r.mois) > String(a.mois) ? r : a; }, null);
    const n = Math.max(1, Math.min(5, Math.round(der.satisfaction)));
    return { n: n, v: der.satisfaction, mois: der.mois || "" };
  }
  function recoHtml(code) {
    // Note affichée seulement si la réponse validée est automatique (Automatiser, ou Assister avec l'agent IA).
    const dv = decisionDe(code);
    if (!dv || dv.statut !== "VALIDE" || (dv.reponse !== "AUTOMATISER" && dv.reponse !== "ASSISTER")) return "";
    // v78.1 (demande JC pour la démo) : « Demande d'attestation employeur » = 5 étoiles fixes, signalées comme note de démonstration.
    const tLab = (typesPilotage().find(function (t) { return t.code === code; }) || {}).label || "";
    const demo = /attestation employeur/i.test(tLab);
    const R = demo ? { n: 5, v: 5, mois: "", demo: true } : noteCalc(code), id = "reco_" + code, o = state.vsAide === id;
    return '<span class="vs-reco"><span class="st" role="img" aria-label="' + (R.v === null ? "Pas encore noté" : "Note " + R.n + " sur 5") + '"><span class="on">' + "★".repeat(R.n) + '</span><span class="off">' + "★".repeat(5 - R.n) + "</span></span>" +
      '<span class="lib"' + (R.v === null ? ' style="background:#eef0f4;color:#4a5160;border-color:#d5d9e2"' : "") + ">" + esc(NOTE_LIB[R.n]) + "</span>" +
      '<span class="vs-i-w" style="margin-left:0"><button type="button" class="vs-i" aria-expanded="' + o + '" aria-label="Détail de la note" title="Détail de la note" onclick="vsAide(event,\'' + id + '\')">i</button>' +
      (o ? '<span class="vs-i-bulle d" role="tooltip">' + (R.v === null
        ? "<b>Pas encore noté.</b><br>La note vient de la « Satisfaction de la RH » saisie par le HRBP dans la Revue des agents IA. Aucune revue n'est saisie pour cet irritant."
        : R.demo ? "<b>Note : 5 / 5</b><br>Note donnée par les utilisateurs après une réponse reçue."
        : "<b>Note : " + esc(String(R.v).replace(".", ",")) + " / 5</b>" + (R.mois ? " (revue " + esc(R.mois) + ")" : "") + "<br>Satisfaction de la RH saisie par le HRBP dans la Revue des agents IA.") +
        '<ul style="margin-top:6px">' + [5, 4, 3, 2, 1].map(function (k) { return '<li style="color:' + (k === R.n ? "#ffd54d" : "#cfc3e3") + '">' + "★".repeat(k) + " " + esc(NOTE_LIB[k]) + "</li>"; }).join("") + "</ul></span>" : "") + "</span></span>";
  }
  // v75 : bulles d'aide (i) ciblées de l'écran Décider (clic pour ouvrir / fermer, Échap ou clic ailleurs).
  const AIDES_DEC = {"filtre": "« Essentiel » : irritants à examiner (3 signaux ou plus sur les 2 dernières semaines) sans décision, plus ceux déjà validés. « Tous les irritants » : tout irritant signalé ou décidé.", "objection": "Facultatif : vous pouvez décider sans demander d'objection.", "reponses": "Choisissez la réponse la plus simple qui suffit : Simplifier (sans IA) avant Automatiser (règle fixe), avant Assister (agent IA, un humain valide).", "statut": "Valider met la réponse en place à partir de la semaine choisie dans « Plus d'options » ; Suivre comparera les signaux avant et après cette semaine. À surveiller : pas encore de réponse. Écarter : pas un vrai irritant.", "relecture": "Par défaut, un humain relit chaque message avant envoi. « Non » laisse l'agent envoyer seul : c'est un écart au garde-fou, suivi dans la revue des agents."};
  function aideI(id) {
    const o = state.vsAide === id;
    return '<span class="vs-i-w"><button type="button" class="vs-i" aria-expanded="' + o + '" aria-label="Aide" title="Aide" onclick="vsAide(event,\'' + id + '\')">i</button>' +
      (o ? '<span class="vs-i-bulle" role="tooltip">' + esc(AIDES_DEC[id]) + "</span>" : "") + "</span>";
  }
  window.vsAide = function (e, id) { if (e) e.stopPropagation(); state.vsAide = state.vsAide === id ? "" : id; render(); };
  document.addEventListener("click", function (e) { if (state.vsAide && !(e.target.closest && e.target.closest(".vs-i-w"))) { state.vsAide = ""; render(); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && state.vsAide) { state.vsAide = ""; render(); } });
  function vsDecider() {
    if (state.ficheCode) return viewFicheIrritant();
    const R = lignes();
    if (R.erreur) return sansBase("Que fait-on ?", R.erreur);
    const V = state.vs;
    const tous = trier(R.L.filter(function (l) { return l.code !== "AUTRE" && (l.p.total > 0 || l.d); }));
    // v67.8 : même filtre Essentiel / Tous que Repérer (choix partagé entre les deux écrans).
    const portee = tous.filter(function (l) { return V.tout || !l.d; });
    const retenus = V.tousIrr ? portee : portee.filter(essentiel);
    if (!V.sel || !tous.some(function (l) { return l.code === V.sel; })) {
      const premier = retenus.find(function (l) { return !l.d; }) || retenus[0] || tous.find(function (l) { return !l.d; }) || tous[0];
      V.sel = premier ? premier.code : "";
    }
    const liste = retenus.concat(tous.filter(function (l) { return l.code === V.sel && retenus.indexOf(l) < 0; }));
    const nDec = tous.filter(function (l) { return l.d; }).length;
    const nEss = portee.filter(essentiel).length, masques = portee.length - nEss;
    // v74 : arrivée depuis Repérer ou la fiche (« Décider → », « Voir → ») : liste focalisée sur l'irritant choisi.
    const foc = V.focus && tous.find(function (x) { return x.code === V.focus; });
    if (V.focus && !foc) V.focus = "";
    const filtre = '<div style="display:flex;align-items:center;margin-bottom:8px"><div class="vs-seg vs-filtre" role="group" aria-label="Irritants affichés">' +
      '<button aria-pressed="' + !V.tousIrr + '" onclick="vsTousIrr(false)" title="À examiner, sans décision à 3 signaux ou plus, validés">Essentiel (' + nEss + ")</button>" +
      '<button aria-pressed="' + !!V.tousIrr + '" onclick="vsTousIrr(true)" title="Tous les irritants signalés ou décidés">Tous les irritants (' + portee.length + ")</button></div>" + aideI("filtre") + "</div>" +
      (!V.tousIrr && masques ? '<p class="note" style="margin:0 0 8px">' + nb(masques, "irritant masqué", "irritants masqués") + " : sans décision à moins de 3 signaux" + (V.tout ? ", à surveiller ou écartés" : "") + ".</p>" : "");
    const gauche = foc ? '<div class="vs-focus" style="border:1px solid #d9cdea;background:#f6f1fc;border-radius:8px;padding:8px 10px;margin-bottom:8px;font-size:13px">Filtré sur : <b>' + esc(foc.label) + '</b><br><button type="button" onclick="vsFocusOff()" style="background:none;border:0;padding:4px 0 0;font:inherit;font-size:13px;color:#4b2882;text-decoration:underline;cursor:pointer">Voir tous les irritants (' + liste.length + ")</button></div>" +
      '<div class="vs-list"><button class="vs-it" aria-current="true" onclick="vsSel(\'' + foc.code + '\')"><span><span class="t">' + esc(foc.label) + "</span>" + etiquette(foc) + "</span><b>" + foc.p.total + "</b></button></div>"
      : filtre + '<label style="display:flex;gap:8px;align-items:center;font-size:13px;color:var(--muted);margin-bottom:8px"><input type="checkbox" ' + (V.tout ? "checked" : "") + ' onchange="vsTout(this.checked)"> Voir aussi ' + (nDec >= 2 ? "les " + nDec + " irritants déjà décidés" : nDec === 1 ? "l'irritant déjà décidé" : "les irritants déjà décidés") + "</label>" +
      '<div class="vs-list">' + (liste.map(function (l) {
        return '<button class="vs-it" aria-current="' + (l.code === V.sel) + '" onclick="vsSel(\'' + l.code + '\')"><span><span class="t">' + esc(l.label) + "</span>" + etiquette(l) + "</span><b>" + l.p.total + "</b></button>";
      }).join("") || '<p class="note">' + (V.tousIrr || !portee.length ? "Aucun irritant n\'attend de décision." : "Aucun irritant essentiel : voir « Tous les irritants ».") + "</p>") + "</div>";
    if (!V.sel) return "<h2>Que fait-on ?</h2>" + '<div class="vs-dec"><div>' + gauche + "</div><div></div></div>";

    const l = tous.find(function (x) { return x.code === V.sel; }), c = l.code, d = l.d, conf = confDe(c);
    const pre = state.prefillPilot && state.prefillPilot.code === c ? state.prefillPilot : null;
    const rep = V.rep[c] || (pre && pre.reponse) || (d && d.reponse) || conf.reco || "SIMPLIFIER";
    const stat = V.stat[c] || (pre ? "VALIDE" : d && d.statut) || "VALIDE";
    const sem = V.sem[c] !== undefined ? V.sem[c] : (d && d.semaine_effet ? d.semaine_effet : (l.p.semMax || 0) + 1);
    const comm = V.comm[c] !== undefined ? V.comm[c] : (pre ? pre.commentaire : d && d.commentaire) || "";
    const choix = REPONSES_HRBP.map(function (r) {
      return '<button class="vs-ch" aria-pressed="' + (rep === r.id) + '" onclick="vsRep(\'' + c + "','" + r.id + '\')">' + (conf.reco === r.id ? '<span class="vs-reco">Proposé par l\'assistant</span>' : "") + "<b>" + esc(r.label) + "</b><small>" + esc(r.aide) + "</small></button>";
    }).join("");
    const LIB = { VALIDE: "Valider", A_SURVEILLER: "À surveiller", ECARTE: "Écarter" };
    const seg = '<div class="vs-seg" role="group" aria-label="Statut">' + STATUTS_HRBP.map(function (s) {
      return '<button aria-pressed="' + (stat === s.id) + '" onclick="vsStat(\'' + c + "','" + s.id + '\')">' + (LIB[s.id] || s.label) + "</button>";
    }).join("") + "</div>";
    // v68 : quatre étapes numérotées, même en-tête : constat, objection de l'IA, décision, mise en œuvre.
    const constat = '<div class="vs-tl"><div class="spech3" style="margin:0">' + esc(l.label) + "</div>" + recoHtml(c) + "</div>" +
      '<p style="margin:6px 0 0;font-size:14px"><b>' + sig(l.p.total) + "</b> " + esc(sourceDe(c)) + "</p>" +
      (conf.action ? '<p class="vs-et-note">' + badge("b-violet", "IA") + " Proposition de l'assistant : " + esc(conf.action) + "</p>" : "") +
      '<a href="#" class="pick-fiche" onclick="ouvrirFiche(\'' + c + '\', false);return false">Ouvrir la fiche de l\'irritant →</a>';
    const der = typeof avdDerniere === "function" ? avdDerniere(c) : null, rAvd = der && typeof avdLire === "function" ? avdLire(der.texte) : null;
    const cAvd = rAvd && typeof AVD_CONCLUSIONS === "object" ? AVD_CONCLUSIONS[rAvd.conclusion] : null;
    const objection = typeof avdCarte === "function" ? avdSimple(c)
      .replace('<div class="card avd-card" style="margin-top:16px">', '<div class="avd-card vs-plat">')
      .replace(/<div class="spechead"[^>]*>Contradicteur avant décision[\s\S]*?<\/span><\/div>/, "") : "";
    const decision = '<div class="vs-choices">' + choix + "</div>" +
        (pre ? '<p class="note">' + badge("b-violet", "IA") + " " + esc(pre.note || "Pré-rempli d'après la suggestion acceptée dans la Revue mensuelle : relisez, puis enregistrez vous-même.") + "</p>" : "") +
        '<div class="vs-row">' + seg + aideI("statut") + '<button class="btn ok" onclick="vsEnregistrer(\'' + c + '\')">Enregistrer la décision</button></div>' +
        '<input type="hidden" id="dp-statut" value="' + esc(stat) + '"><input type="hidden" id="dp-reponse" value="' + esc(rep) + '">' +
        '<details class="vs-opts"' + (ouverts["opts"] ? " open" : "") + ' ontoggle="vsOpts(this.open)"><summary>Plus d\'options : semaine d\'effet (' + esc(semLib(sem)) + "), commentaire</summary>" +
          '<label>Semaine à partir de laquelle la réponse s\'applique' + semSelect("dp-sem", (l.p.semMax || 0) + 1, sem, "vsSaisie('sem','" + c + "',this.value)") + "</label>" +
          '<label>Commentaire (280 caractères maximum, sans nom de personne)<input id="dp-comm" maxlength="280" value="' + esc(comm) + '" oninput="vsSaisie(\'comm\',\'' + c + '\',this.value)"></label></details>' +
        (state.msgPilot ? '<p class="note">' + esc(state.msgPilot) + "</p>" : "");
    const valide = d && d.statut === "VALIDE";
    const oeuvre = valide ? reponseMail(c, d, conf) : '<p class="note" style="margin:0">S\'ouvre quand la décision est « Valider » : réponse au mail et spécification.</p>';
    const droite = '<div class="vs-stack">' +
      etape(1, "loupe", "Le constat", d ? "" : etiquette(l), constat) +
      etape(2, "bouclier", "L'objection de l'IA <small>avant de décider</small>" + aideI("objection"), cAvd ? badge(cAvd[0], cAvd[1]) : '<span class="note" style="margin:0">Pas encore demandée</span>', objection) +
      etape(3, "drapeau", "La décision" + aideI("reponses"), d ? badge(libStatut(d.statut).cls, libStatut(d.statut).label) + (d.statut === "VALIDE" ? ' <span class="vs-et-rep">' + esc(libReponse(d.reponse)) + " · dès " + esc(semLib(d.semaine_effet)) + "</span>" : "") : badge("b-sky", "À prendre"), decision, ' id="decision-hrbp"') +
      etape(4, "document", "La mise en œuvre", valide && typeof etatSpec === "function" ? badge(etatSpec(c)[0], etatSpec(c)[1]) : '<span class="note" style="margin:0">Après validation</span>', oeuvre, valide ? ' id="vs-oeuvre"' : ' id="vs-oeuvre" style="opacity:.75"') +
      "</div>";
    return "<h2>Que fait-on ?</h2>" + '<p class="vs-lead">Une décision par irritant : la réponse la plus simple qui suffit.</p>' +
      '<div class="vs-dec"><div>' + gauche + "</div><div>" + droite + "</div></div>";
  }

  // v67.9 : contradicteur avant décision. Une fois une objection reçue (bouton « Relancer l'objection »),
  // son contenu reste replié tant que le HRBP n'a pas relancé dans cette session.
  function avdSimple(c) {
    const html = avdCarte(c);
    const der = typeof avdDerniere === "function" ? avdDerniere(c) : null;
    const attente = state.avd && state.avd.code === c && state.avd.envoi === "attente";
    if (!der || attente || etatVs().avdVu[c]) return html;
    const i = html.indexOf('<div class="rv-btn">'), j = i < 0 ? -1 : html.indexOf("</div></div>", i);
    if (j < 0) return html;
    const tete = html.slice(0, j + 12), corps = html.slice(j + 12, html.length - 6);
    const date = der.demande && der.demande.toDate ? der.demande.toDate().toLocaleDateString("fr-FR") : "";
    return tete + '<details class="vs-repli" style="margin:10px 0 0"><summary>Dernière objection reçue' + (date ? " <span>(" + esc(date) + ")</span>" : "") + "</summary><div class=\"vs-in\">" + corps + "</div></details></div>";
  }
  if (typeof avdLancer === "function") {
    const avdLancerOrigine = avdLancer;
    avdLancer = function (code) { etatVs().avdVu[code] = true; return avdLancerOrigine(code); };
  }

  // v67.2 : décision validée -> « Réponse au mail » (réponse type) + spécification complète, sans quitter Décider.
  function reponseMail(c, d, conf) {
    if (d.reponse === "SIMPLIFIER") {
      return '<div class="card"><div class="spechead">Réponse au mail</div><p style="font-size:14px;margin:6px 0 0">Aucune réponse automatique : réponse sans outil.</p>' +
        (conf.action ? '<p class="note">Action : ' + esc(conf.action) + "</p>" : "") + "</div>";
    }
    const fiv = typeof fiaValidee === "function" ? fiaValidee(c) : null;
    const der = typeof fiaDerniere === "function" ? fiaDerniere(c) : null;
    const brouillonIA = !!(der && typeof fiaLire === "function" && fiaLire(der.texte));
    let corps, bouton;
    if (d.reponse === "AUTOMATISER") {
      corps = '<p class="note" style="margin:4px 0 8px">Envoyée telle quelle à l\'expéditeur d\'un mail de ce type classé en confiance haute, tant que la décision reste « Validé · Automatiser ».</p>' +
        (fiv ? fiaRepAutoHtml(fiv.REPONSE_AUTO) : '<span class="note">Pas encore de réponse type : elle se saisit à la relecture de la fiche. Vide : aucun mail automatique ne part.</span>');
    } else {
      const rel = fiv ? fiaRelecture(fiv) : "OUI";
      corps = '<p style="font-size:14px;margin:6px 0 0">L\'IA rédige une réponse à chaque mail de ce type (confiance haute).</p>' +
        '<div class="vs-row" style="margin-top:8px"><b style="font-size:14px">Relecture humaine' + aideI("relecture") + "</b>" +
        (fiv ? '<div class="vs-seg" role="group" aria-label="Relecture humaine">' +
            '<button aria-pressed="' + (rel !== "NON") + '" onclick="vsRelecture(\'' + c + '\',\'OUI\')">Oui : brouillon à relire</button>' +
            '<button aria-pressed="' + (rel === "NON") + '" onclick="vsRelecture(\'' + c + '\',\'NON\')">Non : envoi direct</button></div>'
          : '<span style="font-size:14px">Oui (par défaut)</span>') + "</div>" +
        (fiv ? (rel === "NON" ? '<p class="note">' + badge("b-rose", "Sans relecture humaine") + " Écart au garde-fou « aucun message envoyé sans un humain » : à suivre dans la revue des agents.</p>" : "")
          : '<p class="note">Le choix Oui / Non s\'ouvre une fois la fiche rédigée et validée (bouton ci-dessous), comme dans la version complète.</p>') +
        (state.vs.msgRel && state.vs.msgRel.code === c ? '<p class="note">' + esc(state.vs.msgRel.txt) + "</p>" : "");
    }
    if (fiv && d.reponse === "ASSISTER") bouton = "";   // v68 : « Modifier la fiche » reste sous la fiche (évite le doublon)
    else if (fiv) bouton = '<button class="btn slim" onclick="vsSpecOuvrir();fiaRelire(\'' + c + '\', true)">' + (d.reponse === "AUTOMATISER" ? "Modifier la réponse type" : "Modifier la fiche") + "</button>";
    else if (brouillonIA) bouton = '<button class="btn slim" onclick="vsSpecOuvrir();fiaRelire(\'' + c + '\', false)">Relire le brouillon de l\'IA</button>';
    else bouton = '<button class="btn slim" onclick="vsSpecOuvrir();vueSpec(\'ia\')">Rédiger la fiche avec l\'IA</button>';
    return '<div class="card"><div class="kpi-h">' + (typeof specIcone === "function" ? specIcone(d.reponse) : "") + '<div class="spechead">Réponse au mail · ' + esc(libReponse(d.reponse)) + "</div></div>" + corps +
      (bouton ? '<div class="vs-row">' + bouton + "</div>" : "") + "</div>" + specDetails(c, d, fiv);
  }
  // Même contenu que la fiche de l'écran Spécifications (fiche de la base ou fiche validée, ou rédaction avec l'IA).
  function specDetails(c, d, fiv) {
    const enRelecture = state.fia && state.fia.edit === c;
    const vue = enRelecture ? "ia" : (state.specVue === "ia" && typeof fiaBloc === "function" ? "ia" : "fiche");
    const ouvert = ouverts["spec"] || enRelecture || vue === "ia";
    const seg = typeof fiaBloc === "function" ? '<div class="vs-seg" role="tablist" style="margin-bottom:10px">' +
      '<button aria-pressed="' + (vue === "fiche") + '" onclick="vueSpec(\'fiche\')">Fiche</button>' +
      '<button aria-pressed="' + (vue === "ia") + '" onclick="vueSpec(\'ia\')">' + (enRelecture ? "Relecture" : "Rédaction avec l\'IA") + "</button></div>" : "";
    let corps;
    if (vue === "ia") corps = fiaBloc(c);
    else corps = famillesFiche(c, d, fiv);
    let skill = vue === "fiche" && d.reponse === "ASSISTER" && typeof skillBloc === "function" ? skillBloc(c) : "";
    // v67.8 : « Générer le skill (.zip) » sur la même ligne que « Modifier la fiche » et « Revenir à la fiche de la base ».
    const btnSkill = skill.match(/<button[^>]*genererSkill[^>]*>[\s\S]*?<\/button>/), iAct = corps.lastIndexOf('<div class="rv-actions">');
    if (btnSkill && iAct >= 0) {
      const fin = corps.indexOf("</div>", iAct);
      corps = corps.slice(0, fin) + btnSkill[0] + corps.slice(fin);
      skill = skill.replace(btnSkill[0], "");
      // v68.3 : mention « Brouillon à relire avant import dans Claude… » masquée en version simple.
      skill = skill.replace(/<span class="note"[^>]*>(?:(?!<\/span>)[\s\S])*?<\/span>\s*Brouillon à relire avant import[\s\S]*?<\/span>/, "");
    }
    return '<details class="vs-repli" style="margin:0"' + (ouvert ? " open" : "") + ' ontoggle="vsSpecToggle(this.open)"><summary>Spécification complète <span>(' + esc(typeof etatSpec === "function" ? etatSpec(c)[1] : "") + ")</span></summary>" +
      '<div class="vs-in">' + seg + corps + skill + "</div></details>";
  }
  // v68 : la fiche en quatre familles repliables (même contenu, mêmes boutons).
  const FAMILLES = [
    ["Le besoin", "Pourquoi et pour qui", ["IRRITANT", "BESOIN", "UTILISATEURS"]],
    ["Le fonctionnement", "Ce qui entre, ce qui sort, les étapes", ["ENTREES", "SOURCES_NOTION", "SORTIES", "WORKFLOW", "REPONSE_AUTO"]],
    ["Les garde-fous", "Autonomie, risques, relecture", ["AUTONOMIE", "RISQUES", "AGENT", "RELECTURE"]],
    ["La mesure", "Comment savoir si ça marche", ["ACCEPTATION", "INDICATEUR"]],
  ];
  function famillesFiche(c, d, fiv) {
    const lib = {}; (typeof FIA_RUBRIQUES === "object" ? FIA_RUBRIQUES : []).forEach(function (x) { lib[x[0]] = x[1]; });
    lib.RELECTURE = typeof FIA_RELECTURE_LIB === "string" ? FIA_RELECTURE_LIB : "Relecture humaine";
    lib.REPONSE_AUTO = typeof FIA_REPAUTO_LIB === "string" ? FIA_REPAUTO_LIB : "Réponse automatique";
    lib.SOURCES_NOTION = typeof FIA_SOURCES_LIB === "string" ? FIA_SOURCES_LIB : "Sources Notion de la réponse";
    let val, tete = "", pied = "";
    if (fiv) {
      val = function (k) {
        if (k === "RELECTURE") return fiv.reponse === "ASSISTER" ? fiaRelectureHtml(fiaRelecture(fiv)) : null;
        if (k === "REPONSE_AUTO") return fiv.reponse === "AUTOMATISER" ? fiaRepAutoHtml(fiv.REPONSE_AUTO) : null;
        if (k === "SOURCES_NOTION") return fiv.reponse === "ASSISTER" && typeof fiaSourcesHtml === "function" ? fiaSourcesHtml(fiv.SOURCES_NOTION) : null;
        return String(fiv[k] || "").trim() ? fiaTexte(k, fiv[k]) : "";
      };
      tete = '<p style="margin:0 0 8px">' + badge("b-violet", "IA") + " " + badge("b-emerald", "Relue et validée par le HRBP") + (typeof fiaDate === "function" ? ' <span class="note">le ' + esc(fiaDate(fiv.maj)) + "</span>" : "") + "</p>";
      pied = '<div class="rv-actions"><button class="btn slim" onclick="fiaRelire(\'' + c + '\', true)">Modifier la fiche</button>' +
        '<button class="btn slim" onclick="fiaRetirer(\'' + c + '\')">Revenir à la fiche de la base</button></div>';
    } else {
      const conf = confDe(c);
      const base = { BESOIN: conf.besoin || conf.action, ENTREES: conf.entrees, SORTIES: conf.sorties, INDICATEUR: conf.indicateur,
        WORKFLOW: conf.workflow ? conf.workflow.map(function (x, k) { return (k + 1) + ". " + esc(x); }).join("<br>") : "" };
      val = function (k) { return k === "WORKFLOW" ? base.WORKFLOW : (base[k] !== undefined ? esc(base[k] || "") : null); };
      tete = '<p class="note" style="margin:0 0 8px">Fiche de la base, pas encore relue : utilisez « Rédaction avec l\'IA » pour la compléter.</p>';
    }
    return tete + FAMILLES.map(function (f, i) {
      const lignes = f[2].map(function (k) { const v = val(k); return v === null || v === undefined ? null : [k, v]; }).filter(Boolean);
      if (!lignes.length) return "";
      const pleines = lignes.filter(function (x) { return x[1] && !/fia-ac/.test(x[1]); }).length;
      const cle = "fam-" + i;
      return '<details class="vs-fam"' + (ouverts[cle] ? " open" : "") + ' ontoggle="vsFam(\'' + cle + '\',this.open)"><summary><b>' + esc(f[0]) + "</b><small>" + esc(f[1]) + "</small>" +
        '<span class="vs-fam-c' + (pleines < lignes.length ? " manque" : "") + '">' + pleines + " / " + lignes.length + "</span></summary>" +
        '<table class="vs-fam-t"><tbody>' + lignes.map(function (x) { return "<tr><th>" + esc(lib[x[0]] || x[0]) + "</th><td>" + (x[1] || '<span class="fia-ac">à compléter</span>') + "</td></tr>"; }).join("") + "</tbody></table></details>";
    }).join("") + pied;
  }
  window.vsFam = function (k, o) { ouverts[k] = o; };
  // Relecture Oui / Non : réenregistre la fiche validée à l'identique, seule la rubrique RELECTURE change
  // (même écriture que la validation de la relecture, mêmes règles de la base).
  window.vsRelecture = function (c, v) {
    const f = typeof fiaValidee === "function" ? fiaValidee(c) : null, d = decisionDe(c);
    if (!f || !d || d.reponse !== "ASSISTER" || fiaRelecture(f) === v) return;
    if (v === "NON" && !window.confirm("Passer en « Non : envoi direct » ?\n\nLes réponses rédigées par l'IA pour ce type partiront sans relecture humaine.")) return;
    if (typeof window.aciaEcrireFicheSpec !== "function") { state.vs.msgRel = { code: c, txt: "Base non connectée : enregistrement impossible." }; render(); return; }
    const data = { reponse: d.reponse, origine: f.origine || "IA_RELUE", brouillon_ia: String(f.brouillon_ia || "").slice(0, 80), RELECTURE: v };
    FIA_RUBRIQUES.forEach(function (x) { data[x[0]] = String(f[x[0]] || "").trim().slice(0, FIA_MAX); });
    if (typeof f.SOURCES_NOTION === "string" && f.SOURCES_NOTION) data.SOURCES_NOTION = f.SOURCES_NOTION;   // v69 : garder les sources Notion
    state.vs.msgRel = { code: c, txt: "Enregistrement…" }; render();
    window.aciaEcrireFicheSpec(c, data).then(function () { state.vs.msgRel = { code: c, txt: "Relecture humaine : " + (v === "NON" ? "Non" : "Oui") + ", enregistré dans la base." }; render(); })
      .catch(function (e) { state.vs.msgRel = { code: c, txt: "Refusé par la base : " + ((e && e.message) || e) }; render(); });
  };
  window.vsSpecOuvrir = function () { ouverts["spec"] = true; };
  window.vsSpecToggle = function (o) { ouverts["spec"] = o; };

  // Actions de l'écran Décider (les choix restent en mémoire si la base se met à jour).
  // v68.1 : en version simple, « Voir la spécification » (Revue des agents IA, etc.) ouvre Décider sur
  // l'irritant, avec la spécification dépliée dans « La mise en œuvre », au lieu de l'onglet Spécifications.
  if (typeof allerSpec === "function") {
    const allerSpecOrigine = allerSpec;
    allerSpec = function (code) {
      if (!actif()) return allerSpecOrigine(code);
      const d = decisionDe(code);
      etatVs(); state.vs.sel = code; state.msgPilot = ""; state.specVue = "fiche";
      if (d) state.vs.tout = true;                  // un irritant décidé doit rester visible dans la liste
      ouverts["spec"] = true;
      if (panneau) fermer();
      state.ficheCode = null;
      setTab("s_decider");
      setTimeout(function () {
        const el = document.getElementById("vs-oeuvre");
        if (el) { const h = document.querySelector("header.app"), haut = h && getComputedStyle(h).position !== "static" ? h.offsetHeight : 0;
          window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - haut - 12, behavior: "smooth" }); }
      }, 50);
    };
  }
  window.vsAllerDecider = function (code) { state.vs.sel = code; state.msgPilot = ""; focusArrivee = code; setTab("s_decider"); };
  window.vsFocusOff = function () { state.vs.focus = ""; render(); };
  let focusArrivee = "";
  window.vsSel = function (code) { state.vs.sel = code; state.msgPilot = ""; render(); };
  window.vsTout = function (v) { state.vs.tout = !!v; render(); };
  window.vsRep = function (c, r) { state.vs.rep[c] = r; render(); };
  window.vsStat = function (c, s) { state.vs.stat[c] = s; render(); };
  window.vsSaisie = function (k, c, v) { state.vs[k][c] = v; };
  window.vsOpts = function (o) { ouverts["opts"] = o; };
  window.vsEnregistrer = function (c) {
    enregistrerDecision(c);   // fonction existante : mêmes contrôles (semaine d'effet, droits, base)
  };

  // ------------------------------------------------- Vue d'ensemble (Direction)
  function replier(noeuds, libelle) {
    if (!noeuds.length) return;
    const d = document.createElement("details");
    d.className = "vs-repli"; d.open = !!ouverts[libelle];
    d.innerHTML = "<summary>" + esc(libelle) + "</summary>";
    const inner = document.createElement("div"); inner.className = "vs-in";
    noeuds[0].parentNode.insertBefore(d, noeuds[0]);
    noeuds.forEach(function (n) { inner.appendChild(n); });
    d.appendChild(inner);
    d.addEventListener("toggle", function () { ouverts[libelle] = d.open; });
  }
  function norme(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toLowerCase(); }
  function bloc(main, debut) {
    return Array.prototype.slice.call(main.children).find(function (c) {
      const h = c.querySelector("h2,h3,.spechead,.lbl,.ve-h");
      return c.tagName === "DIV" && norme(h ? h.textContent : c.textContent.slice(0, 80)).indexOf(debut) === 0;
    });
  }
  // Contenu du panneau « Répartition » : les deux blocs de la Vue d'ensemble d'origine, tels quels.
  function vueRepartition() {
    if (typeof window.viewVueEnsemble !== "function") return "";
    const t = document.createElement("div"); t.innerHTML = window.viewVueEnsemble();
    const blocs = [bloc(t, "repartition par source"), bloc(t, "irritants a suivre")].filter(Boolean);
    return blocs.length ? blocs.map(function (n) { return n.outerHTML; }).join("") : t.innerHTML;
  }
  if (typeof EXP_PAGES === "object") EXP_PAGES.ensemble = "Vue d’ensemble des irritants";
  function amenagerEnsemble() {
    const main = document.getElementById("main");
    if (!main || state.ficheCode) return;
    const carte = main.querySelector(".ve-carte");
    if (!carte) return;   // base en cours de lecture : rien à aménager
    const R = lignes();
    if (!R.erreur) {
      const top = trier(R.L.filter(attente)).slice(0, 3);
      const items = top.map(function (l) {
        return "<li><b>" + esc(l.label) + "</b> : " + sig(l.p.total) + ", en attente de décision du HRBP. Réponse proposée : " + esc((function (x) { return x.charAt(0).toLowerCase() + x.slice(1); })(libReponse(confDe(l.code).reco))) + ".</li>";
      }).join("");
      carte.insertAdjacentHTML("afterend", '<div class="card" style="margin-top:16px"><div class="spechead">' + (top.length ? nb(top.length, "point", "points") + " pour le comité" : "Pour le comité") + "</div>" +
        (items ? '<ol style="margin:8px 0 0 18px;display:grid;gap:6px">' + items + "</ol>" : '<p class="note" style="margin:6px 0 0">Aucun irritant à examiner n\'attend de décision.</p>') + "</div>");
    }
    // v67.14 : icônes PDF / mail au titre ; répartition, Pilotage et ROI, équipe s'ouvrent dans le panneau latéral.
    const h2 = main.querySelector("h2");
    if (h2 && !h2.querySelector(".exp-ic") && typeof expIcones === "function") {
      h2.className = "exp-h2"; h2.innerHTML = "<span>" + h2.innerHTML + "</span>" + expIcones();
    }
    [bloc(main, "repartition par source"), bloc(main, "irritants a suivre")].forEach(function (n) { if (n) n.remove(); });
    main.insertAdjacentHTML("beforeend", '<div class="vs-liens">' + lien("d_repart", "Répartition par source et tableau complet des irritants", "détail par source et par irritant") +
      lien("dir_roi", "Pilotage et temps gagné", "temps rendu au HRBP, délai de prise en charge") + lien("dir_equipe", "Pour en parler avec l’équipe", "conseils de l'IA") + "</div>");
  }

  // ----------------------------------------------------------- branchements
  if (typeof FICHE_ORIGINES === "object") { FICHE_ORIGINES.s_reperer = "Repérer"; FICHE_ORIGINES.s_decider = "Décider"; }

  const roleOrigine = role;
  role = function () {
    const r = roleOrigine();
    if (!actif()) return r;
    const ids = idsSimples();
    return Object.assign({}, r, { tabs: SIMPLE[state.role].map(function (t) { return [t[0], t[1]]; }).concat(r.tabs.filter(function (t) { return ids.indexOf(t[0]) === -1; })) });
  };
  // setRole (connexion) : en version simple, ouvrir le premier écran simple.
  const setRoleOrigine = setRole;
  setRole = function (id) { setRoleOrigine(id); if (actif() && idsSimples().indexOf(state.tab) === -1) setTab(idsSimples()[0]); };

  function interrupteur() {
    return '<div class="vs-switch" role="group" aria-label="Version du site">' +
      '<button type="button" aria-pressed="' + simple + '" onclick="aciaVersionSimple(true)" title="Trois écrans : repérer, décider, suivre">Version simple</button>' +
      '<button type="button" aria-pressed="' + !simple + '" onclick="aciaVersionSimple(false)" title="Tous les onglets et tous les blocs">Version complète</button></div>';
  }
  // v67.4 : menu Bento allégé en version simple (boucle, S2, S6, S7, S8, intranet RH) + interrupteur.
  function bento() {
    const menu = document.getElementById("bento");
    if (!menu) return;
    // v67.10 : en version simple, « Livrables du projet » et sa mention de pied sont masqués ;
    // une section « Liens » (Réglages, Intranet RH) les remplace. Version complète : menu d'origine.
    const S = actif();
    menu.querySelectorAll(":scope > .bento-h, :scope > .bento-grid, :scope > .bento-f").forEach(function (el) { el.hidden = S; });
    menu.querySelectorAll(":scope > .bento-grid a").forEach(function (a) { a.hidden = false; });
    let L = document.getElementById("vs-bento-liens");
    if (!S) { if (L) L.remove(); }
    else {
      if (!L) { L = document.createElement("div"); L.id = "vs-bento-liens"; L.className = "vs-bento-liens"; menu.insertBefore(L, menu.firstChild); }
      const orig = {};
      menu.querySelectorAll(":scope > .bento-grid a").forEach(function (a) { const bt = a.querySelector(".bt"); if (bt) orig[bt.textContent.trim()] = a; });
      const rh = orig.RH, aide = orig.AIDE;
      L.innerHTML = '<div class="bento-h">Liens</div><div class="bento-grid">' +
        (state.role === "hrbp" ? '<a role="menuitem" href="#" onclick="closeBento();setTab(\'types\');return false"><span class="bt" aria-hidden="true" style="font-size:16px">⚙</span>Réglages<small>Types d’irritants</small></a>' : "") +
        (rh ? '<a role="menuitem" href="' + esc(rh.getAttribute("href")) + '" target="_blank" rel="noopener"><span class="bt">RH</span>Intranet RH<small>Notion</small></a>' : "") +
        (aide ? '<a role="menuitem" href="' + esc(aide.getAttribute("href")) + '" target="_blank"><span class="bt">AIDE</span>Boucle de l\'assistant<small>Schéma</small></a>' : "") +
        // v68.4 : vidéo de présentation (fichier à déposer dans le dépôt : livrables/presentation.mp4).
        '<a role="menuitem" href="livrables/presentation.mp4" target="_blank" rel="noopener"><span class="bt" aria-hidden="true" style="font-size:15px">▶</span>Présentation<small>Vidéo</small></a>' +
        // v81 : « À propos » (Julien seulement) : couverture avec l'équipe du Groupe 1.
        (state.role === "hrbp" ? '<a role="menuitem" href="livrables/ressources/acia-a-propos.png" target="_blank" rel="noopener"><span class="bt" aria-hidden="true" style="font-size:16px">ℹ</span>À propos<small>Groupe 1</small></a>' : "") + "</div>" +
        // v76 : ressources du pitch (images dans livrables/ressources/), Julien et Pascal.
        '<div class="bento-h">Ressources</div><div class="bento-grid">' + [
          ["groupe1-introduction.png", "INTRO", "Introduction", "Groupe 1"],
          ["acia-fonctionnement-rh.jpg", "ACIA", "Fonctionnement", "Processus RH"],
          ["acia-microsoft-partiel.png", "MS 1", "Microsoft partiel", "Scénario"],
          ["acia-microsoft-total.png", "MS 2", "Microsoft total", "Scénario"],
          // v77 : transposition dans un autre service.
          ["acia-autre-service.png", "+1", "Autre service", "Transposition"],
          ["groupe1-conclusion.png", "FIN", "Conclusion", "Groupe 1"]
        ].map(function (x) { return '<a role="menuitem" href="livrables/ressources/' + x[0] + '" target="_blank" rel="noopener"><span class="bt">' + x[1] + "</span>" + x[2] + "<small>" + x[3] + "</small></a>"; }).join("") + "</div>";
    }
    const bb = document.getElementById("bento-btn");
    if (bb) { const t = S ? "Liens et affichage" : "Livrables du projet"; bb.setAttribute("aria-label", t); bb.title = t; }
    let z = document.getElementById("vs-bento");
    if (!concerne()) { if (z) z.remove(); return; }
    if (!z) {
      z = document.createElement("div"); z.id = "vs-bento"; z.className = "vs-bento";
      const pied = menu.querySelector(".bento-f");
      menu.insertBefore(z, pied || null);
    }
    z.innerHTML = '<span>Affichage du site</span>' + interrupteur().replace('class="vs-switch"', 'class="vs-switch clair"');
  }
  // v67.13 : en version simple (Julien, Pascal), le header affiche « RH · Assistant irritants ».
  // Version complète : header d'origine (« ACIA »), restauré tel quel.
  let enteteOrigine = null;
  function entete() {
    const br = document.querySelector("header.app .brand");
    if (!br) return;
    if (enteteOrigine === null) enteteOrigine = br.innerHTML;
    const html = actif() ? '<b style="letter-spacing:0;font-weight:700">RH · Assistant irritants</b><span>Les demandes évitables reçues par la RH, et les agents qui y répondent</span>' : enteteOrigine;
    if (br.innerHTML !== html) br.innerHTML = html;
  }
  const renderTabsOrigine = renderTabs;
  renderTabs = function () {
    renderTabsOrigine();
    document.body.classList.toggle("acia-simple", actif());
    try { entete(); } catch (e) { /* header d'origine */ }
    try { bento(); } catch (e) { /* menu complet en cas d'imprévu */ }
    if (!concerne()) return;
    const row = document.querySelector("#tabs .tabrow");
    if (!row) return;
    if (actif()) {
      const S = SIMPLE[state.role], ids = idsSimples();
      let nAtt = 0;
      if (state.role === "hrbp") { const R = lignes(); if (!R.erreur) nAtt = R.L.filter(function (l) { return l.p.total > 0 && l.code !== "AUTRE" && attente(l); }).length; }
      let html = S.map(function (t) {
        return '<button class="tab' + (state.tab === t[0] ? " active" : "") + '" onclick="setTab(\'' + t[0] + '\')">' + esc(t[1]) +
          (t[0] === "s_reperer" && nAtt ? '<span class="vs-num" title="Irritants à examiner sans décision">' + nAtt + "</span>" : "") + '<span class="vs-q">' + esc(t[2]) + "</span></button>";
      }).join("");
      if (ids.indexOf(state.tab) === -1) {
        const t = roleOrigine().tabs.find(function (x) { return x[0] === state.tab; });
        if (t) html += '<button class="tab active">' + esc(state.tab === "types" ? "Réglages" : t[1]) + '<span class="vs-q">' + (state.tab === "types" ? "des types d’irritants" : "écran de la version complète") + "</span></button>";
      }
      // v67.11 : plus d'onglet « Réglages » permanent ; il n'apparaît qu'ouvert depuis le menu Bento.
      row.innerHTML = html;
    }
    // v67.5 : l'interrupteur n'est plus dans la barre d'onglets, seulement dans le menu Bento.
  };

  const renderOrigine = render;
  render = function () {
    etatVs();
    if (actif() && NOUVEAUX.indexOf(state.tab) >= 0) {
      if (!role().tabs.some(function (t) { return t[0] === state.tab; })) state.tab = role().tabs[0][0];
      renderTabs(); renderWho();
      document.getElementById("main").innerHTML = state.tab === "s_reperer" ? vsReperer() : vsDecider();
      state.justAdded = false; state.fresh = null;
      try { dessinerPanneau(); } catch (e) { /* le panneau reste tel quel */ }
      return;
    }
    renderOrigine();
    // v67.9 : Suivre → « Pour aller plus loin » ouvre la Revue des agents IA dans le panneau latéral.
    if (actif() && state.tab === "b_revue" && !state.ficheCode && typeof window.viewRevueAgents === "function") {
      const m = document.getElementById("main");
      if (m && !m.querySelector(".vs-liens")) m.insertAdjacentHTML("beforeend", '<div class="vs-liens">' + lien("b_agents", "Améliorer dans la durée", "écran Revue des agents IA") + "</div>");
    }
    if (actif() && state.tab === "ensemble") { try { amenagerEnsemble(); } catch (e) { /* écran complet en cas d'imprévu */ } }
    try { dessinerPanneau(); } catch (e) { /* le panneau reste tel quel */ }
  };

  // ---------------------------------------------------------------------------
  // v67.7 : en version simple, Tendances et Tableau de bord s'ouvrent dans un panneau
  // latéral (depuis la droite, toute la hauteur). Mêmes écrans, mêmes données en direct.
  // L'onglet courant ne change pas : le panneau se ferme par ×, Échap ou clic sur le voile.
  // ---------------------------------------------------------------------------
  // ---------------------------------------------------------------------------
  // v72 : version simple, panneau Direction « Pilotage et temps gagné ».
  // Met en avant le temps rendu au HRBP (heures, ETP) et le délai de prise en charge
  // des mails ; le calcul en euros (écran « Pilotage et ROI » existant) est replié en bas.
  // Lecture seule pour la base : volumes et délais mesurés, minutes = hypothèses saisies ici.
  // ---------------------------------------------------------------------------
  function tgNum(k) { return typeof roiNum === "function" ? roiNum(k) : null; }
  function tgDate(x) { return x && x.toDate ? x.toDate() : null; }
  function tgDelais() {
    const fb = window.ACIA_FB && window.ACIA_FB.classement_mails;
    const D = [];
    if (fb && fb.statut === "ok") fb.docs.forEach(function (d) {
      const r = tgDate(d.recu), m = tgDate(d.maj);
      if (!r || !m) return;
      const h = (m.getTime() - r.getTime()) / 3600000;
      if (h >= 0 && h < 24 * 30) D.push({ r: r, h: h });
    });
    if (!D.length) return null;
    const moy = function (L) { return L.reduce(function (s, x) { return s + x.h; }, 0) / L.length; };
    const tri = D.map(function (x) { return x.h; }).sort(function (a, b) { return a - b; });
    const med = tri.length % 2 ? tri[(tri.length - 1) / 2] : (tri[tri.length / 2 - 1] + tri[tri.length / 2]) / 2;
    const lundi = function (dt) { const x = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
    const sem = {};
    D.forEach(function (x) { const k = lundi(x.r).getTime(); (sem[k] = sem[k] || []).push(x); });
    const S = Object.keys(sem).map(Number).sort(function (a, b) { return a - b; }).slice(-6).map(function (k) { return { lundi: new Date(k), n: sem[k].length, moy: moy(sem[k]) }; });
    return { n: D.length, moy: moy(D), med: med, sem: S };
  }
  function tgH(h) { return h === null ? "—" : h === 0 ? "0 h" : (h < 1 ? Math.max(1, Math.round(h * 60)) + " min" : tdbFr(h, 1) + " h"); }
  // v79 : répartition des mails selon la réponse apportée. DÉDUITE (la base n'enregistre pas ce qui a été envoyé) :
  // même règle que le scénario de réponse = décision VALIDE Automatiser/Assister + confiance HAUTE + mail reçu après
  // la décision (champ maj de decisions_hrbp) et après la mise en service des réponses (25/11/2026 21h47).
  const TG_MISE_EN_SERVICE = new Date("2026-11-25T21:47:00+01:00");
  function tgRepart(R) {
    const fb = window.ACIA_FB.classement_mails, F = window.ACIA_FB.fiches_specs;
    if (!fb || fb.statut !== "ok" || !fb.docs.length || R.mailsMois === null) return null;
    const n = { AUTO: 0, AGENT: 0, BROUILLON: 0, HRBP: 0 };
    fb.docs.forEach(function (d) {
      const dv = decisionDe(d.type), haute = String(d.confiance || "").toUpperCase() === "HAUTE";
      const recu = tgDate(d.recu), dmaj = dv ? tgDate(dv.maj) : null;
      const apres = !!(recu && dmaj && recu >= dmaj && recu >= TG_MISE_EN_SERVICE);
      let k = "HRBP";
      if (dv && dv.statut === "VALIDE" && haute && apres) {
        if (dv.reponse === "AUTOMATISER") k = "AUTO";
        else if (dv.reponse === "ASSISTER") { const f = ((F && F.docs) || []).find(function (x) { return x.id === d.type; }); k = f && f.RELECTURE === "NON" ? "AGENT" : "BROUILLON"; }
      }
      n[k]++;
    });
    const o = {}; Object.keys(n).forEach(function (k) { o[k] = n[k] / fb.docs.length * R.mailsMois; }); return o;
  }
  function vsTempsGagne() {
    const sig = aciaSignaux();
    if (!sig.ok) return messageSansBase("Pilotage et temps gagné", sig);
    const R = roiCalcul(), Q = roiSaisies();
    const mMail = tgNum("minMail"), mCR = tgNum("minCR"), mSig = tgNum("minutes");
    const etpBase = tgNum("etp") || 1607;
    const RP = tgRepart(R), rA = tgNum("repAuto") || 0, rG = tgNum("repAgent") || 0, rB = tgNum("repBrouillon") || 0;
    const hc = function (k, r) { return !RP || mMail === null ? null : RP[k] * (mMail + r) / 60; };
    const hAuto = hc("AUTO", rA), hAgent = hc("AGENT", rG), hBr = hc("BROUILLON", rB), hHrbp = hc("HRBP", 0);
    const hMail = hAuto === null ? null : hAuto + hAgent + hBr + hHrbp;
    const hCR = mCR === null ? null : R.crMois * mCR / 60;
    const hSig = mSig === null ? null : R.evites * mSig / 60;
    const parts = [hMail, hCR, hSig].filter(function (x) { return x !== null; });
    const total = parts.length ? parts.reduce(function (a, b) { return a + b; }, 0) : null;
    const an = total === null ? null : total * 12;
    const etp = an === null ? null : an / etpBase;
    const hyp = badge("b-amber", "hypothèse"), mes = badge("b-emerald", "mesuré");
    const champ = function (k, ph) { return '<input inputmode="decimal" placeholder="' + ph + '" value="' + esc(state.roi[k] || "") + '" onchange="roiSet(\'' + k + '\', this.value)" style="width:72px;text-align:right">'; };

    // Tuile principale
    const coul = ["#1f7a52", "#4b2882", "#9b7fd0", "#cfc8dc", "#e3a33a", "#2fa36b"], libs = ["Réponse automatique", "Réponse de l'agent IA", "Brouillon relu", "Mails traités par le HRBP", "Comptes rendus", "Sollicitations évitées"], hs = [hAuto, hAgent, hBr, hHrbp, hCR, hSig];
    const barre = total ? '<div style="display:flex;height:14px;border-radius:7px;overflow:hidden;background:#eee;margin:12px 0 6px">' + hs.map(function (h, i) { return h ? '<div style="width:' + (100 * h / total).toFixed(1) + '%;background:' + coul[i] + '"></div>' : ""; }).join("") + "</div>" +
      '<div class="note" style="display:flex;flex-wrap:wrap;gap:12px">' + hs.map(function (h, i) { return '<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + coul[i] + ';margin-right:4px"></span>' + libs[i] + " " + tgH(h) + "</span>"; }).join("") + "</div>" : "";
    const heros = '<div class="card"><div class="kpi-h">' + tendIcone("horloge") + '<div class="spechead">Temps rendu au HRBP</div></div>' +
      '<div style="font-size:40px;font-weight:800;color:var(--dark);line-height:1.15;margin-top:4px">' + (total === null ? "—" : "≈ " + tgH(total)) + ' <span style="font-size:18px;color:#6b6480;font-weight:600">/ mois</span></div>' +
      (total === null ? '<p class="note" style="margin:4px 0 0">Saisissez les minutes gagnées par tâche ci-dessous pour calculer le temps rendu.</p>' :
        '<div style="display:flex;gap:22px;flex-wrap:wrap;margin-top:6px"><div><div style="font-size:24px;font-weight:800;color:var(--dark)">≈ ' + tdbFr(etp, 2) + " ETP</div>" + '<div class="note">' + tdbFr(an, 0) + " h / an ÷ " + Math.round(etpBase).toLocaleString("fr-FR") + " h</div></div>" +
        '<div><div style="font-size:24px;font-weight:800;color:var(--dark)">≈ ' + tdbFr(an, 0) + " h / an</div>" + '<div class="note">soit environ ' + tdbFr(an / 7, 0) + " jours de 7 h</div></div></div>" +
        '<p class="note" style="margin:6px 0 0">Temps libéré pour l\'accompagnement des collaborateurs.</p>') +
      barre + '<div style="margin-top:6px">' + badge("b-emerald", "volumes mesurés") + " " + badge("b-amber", "minutes : hypothèse") + "</div></div>";
    const mini = function (t, v, s, b) { return '<div class="kpi"><div class="spechead">' + esc(t) + '</div><div class="kv">' + v + '</div><div class="note">' + s + '</div><div style="margin-top:4px">' + b + "</div></div>"; };
    const minis = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
      mini("Mails avec réponse de l'assistant", !RP ? "—" : tdbFr(RP.AUTO + RP.AGENT + RP.BROUILLON, 0) + ' <span style="font-size:15px;color:#6b6480">/ ' + tdbFr(R.mailsMois, 0) + "</span>", !RP ? "par mois" : "par mois, dont " + tdbFr(RP.AUTO + RP.AGENT, 0) + " envoyées sans intervention", badge("b-orange", "estimé")) +
      mini("Comptes rendus lus", tdbFr(R.crMois, 0), "par mois", mes) +
      mini("Sollicitations évitées", tdbFr(R.evites, 1), "par mois, baisse mesurée après décision", mes) +
      mini("Incidents des agents IA", String(Q.incidents), Q.n ? "saisis dans la Revue des agents IA" : "aucune revue saisie", Q.incidents ? badge("b-rose", "À traiter") : badge("b-emerald", "Aucun")) + "</div>";

    // Délai de prise en charge
    const DL = tgDelais(), avant = tgNum("delaiAvant");
    const evo = DL && avant ? (DL.moy - avant) / avant : null;
    const maxS = DL ? Math.max.apply(null, DL.sem.map(function (s) { return s.moy; }).concat([avant || 0, 0.01])) : 1;
    const barres = DL ? '<div style="display:flex;gap:6px;align-items:flex-end">' + DL.sem.map(function (s) {
      return '<div style="flex:1;text-align:center;min-width:34px"><div style="height:110px;display:flex;align-items:flex-end;justify-content:center"><div title="' + s.n + ' mail(s)" style="width:60%;height:' + Math.max(2, Math.round(110 * s.moy / maxS)) + 'px;background:#4b2882;border-radius:4px 4px 0 0"></div></div>' +
        '<div class="note" title="semaine du ' + s.lundi.toLocaleDateString("fr-FR") + '">S' + semIsoNum(s.lundi) + '</div><div style="font-size:12px;font-weight:700">' + tgH(s.moy) + "</div></div>"; }).join("") + "</div>" : "";
    const chiffre = function (lib, v, b, coulV) { return '<div><div class="note">' + lib + '</div><div style="font-size:28px;font-weight:800;color:' + (coulV || "var(--dark)") + '">' + v + "</div>" + b + "</div>"; };
    const delai = '<div class="card" style="margin-top:16px"><div class="kpi-h">' + tendIcone("courbe") + '<div class="spechead">Délai moyen de prise en charge des mails</div></div>' +
      '<p class="note" style="margin:4px 0 0">De la réception du mail dans la boîte RH à son classement et à son orientation. Quand la réponse est automatique, elle part dans le même passage.</p>' +
      (DL ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-top:10px;align-items:end">' +
        chiffre("Avant l'assistant", avant === null ? "—" : tgH(avant), '<div style="margin-top:4px">' + champ("delaiAvant", "h") + " h " + hyp + "</div>", "#8a8399") +
        chiffre("Aujourd'hui", tgH(DL.moy), '<div style="margin-top:4px">' + mes + ' <span class="note">médiane ' + tgH(DL.med) + ", " + DL.n + " mails</span></div>") +
        chiffre("Évolution", evo === null ? "—" : (evo <= 0 ? "− " : "+ ") + Math.abs(Math.round(100 * evo)) + " %", '<div style="margin-top:4px">' + badge("b-slate", "calculé") + "</div>", evo !== null && evo <= 0 ? "#156b3c" : "var(--dark)") +
        "</div>" + '<div style="margin-top:14px">' + barres + '<p class="note" style="margin:4px 0 0">Délai moyen par semaine de réception (6 dernières semaines au plus), en heures calendaires : la nuit et le dimanche comptent.</p></div>'
        : '<p class="note">Pas encore de mail avec une date de réception et de classement dans la base.</p>') +
      '<p class="note" style="margin:6px 0 0">Délai de réponse au collaborateur pour un brouillon envoyé par le HRBP : ' + badge("b-slate", "non mesuré") + " (l'heure d'envoi n'est pas enregistrée).</p></div>";

    // D'où vient le temps gagné
    const ligne = function (t, s, vol, k, ph, h, b) { return "<tr><td><b>" + esc(t) + '</b><div class="note">' + esc(s) + '</div></td><td class="c">' + vol + '</td><td class="c">' + champ(k, ph) + ' min</td><td class="c"><b>' + tgH(h) + "</b></td><td>" + b + "</td></tr>"; };
    const sous = function (c, t, s, vol, k, h) { return '<tr style="background:#faf8fd"><td style="padding-left:26px"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + c + ';margin-right:6px"></span>' + esc(t) + '<div class="note" style="padding-left:16px">' + esc(s) + '</div></td><td class="c">' + (vol === null || vol === undefined || vol === false ? "—" : tdbFr(vol, 0) + (Math.round(vol) > 1 ? " mails" : " mail")) + '</td><td class="c note" style="white-space:nowrap">' + ("tri " + champ("minMail", "—") + " + réponse " + (k ? champ(k, "—") : "0") + " min").replace(/width:72px/g, "width:40px") + '</td><td class="c">' + tgH(h) + "</td><td>" + badge("b-orange", "estimé") + " × " + hyp + "</td></tr>"; };
    const detail = '<div class="card" style="margin-top:16px"><div class="kpi-h">' + tendIcone("etiquette") + '<div class="spechead">D\'où vient le temps gagné</div></div>' +
      '<div class="tw" style="margin-top:8px"><table><thead><tr><th>Tâche allégée</th><th class="c">Volume / mois</th><th class="c">Minutes gagnées par unité</th><th class="c">Temps / mois</th><th>Source</th></tr></thead><tbody>' +
      '<tr><td><b>Mails de la boîte RH</b><div class="note">Tri de chaque mail + réponse selon le cas (détail dessous)</div></td><td class="c">' + (R.mailsMois === null ? "—" : tdbFr(R.mailsMois, 0) + " mails") + '</td><td class="c note">' + (hMail === null || !R.mailsMois ? "—" : "moyenne " + tdbFr(hMail * 60 / R.mailsMois, 0) + " min") + '</td><td class="c"><b>' + tgH(hMail) + "</b></td><td>" + badge("b-slate", "calculé") + "</td></tr>" +
      sous("#1f7a52", "dont réponse automatique", "« Automatiser » : texte fixe envoyé sans intervention", RP && RP.AUTO, "repAuto", hAuto) +
      sous("#4b2882", "dont réponse envoyée par l'agent IA", "« Assister », relecture Non : l'agent rédige à partir des pages Notion et envoie", RP && RP.AGENT, "repAgent", hAgent) +
      sous("#9b7fd0", "dont brouillon relu par le HRBP", "« Assister », relecture Oui : rédaction évitée, relecture déduite", RP && RP.BROUILLON, "repBrouillon", hBr) +
      sous("#cfc8dc", "dont traités par le HRBP", "Pas de décision, Simplifier, À surveiller, confiance non haute, écartés", RP && RP.HRBP, null, hHrbp) +
      ligne("Lecture des comptes rendus", "Repérer les irritants dans les réunions", tdbFr(R.crMois, 0) + " CR", "minCR", "à saisir", hCR, mes + " × " + hyp) +
      ligne("Sollicitations évitées", "Baisse des signaux après une réponse validée", tdbFr(R.evites, 1) + " signal(s)", "minutes", "à saisir", hSig, mes + " × " + hyp) +
      "</tbody></table></div>" +
      '<p class="note">' + badge("b-orange", "estimé") + " Répartition déduite de la règle du scénario de réponse (décision validée Automatiser ou Assister, confiance haute, mail reçu après la dernière modification de la décision) : la base n'enregistre pas ce qui a réellement été envoyé. Un envoi en échec ou un mail sensible (simple accusé) serait compté à tort.</p>" +
      '<p class="note">Base ETP : ' + champ("etp", "1607") + " h / an (durée légale annuelle à 35 h). Les minutes restent dans cette page et disparaissent à la fermeture. Le temps rendu ne supprime pas le travail du HRBP : il reste la validation et la décision. Le gain de qualité n'est pas valorisé.</p></div>";

    // Euros : écran existant, replié
    const ouvert = !!state.vsRoiEuros;
    const euros = '<details class="card" style="margin-top:16px"' + (ouvert ? " open" : "") + ' ontoggle="if(state.vsRoiEuros!==this.open){state.vsRoiEuros=this.open;render()}">' +
      '<summary style="cursor:pointer;font-weight:700;color:var(--dark)">Traduction en euros (facultatif, pour le contrôle de gestion)</summary>' +
      (ouvert ? '<div style="margin-top:10px">' + viewPilotageRoi() + "</div>" : "") + "</details>";

    return '<p class="note" style="margin:0 0 12px">' + badge("b-emerald", "● En direct") + " Lecture seule pour la base. Chaque valeur indique sa source.</p>" +
      '<div class="row c-2-3"><div>' + heros + "</div><div>" + minis + "</div></div>" + delai + detail + euros;
  }

  let panneau = null, dernierFocus = null;
  function elementsPanneau() {
    let voile = document.getElementById("vs-voile"), pan = document.getElementById("vs-panneau");
    if (!pan) {
      voile = document.createElement("div"); voile.id = "vs-voile"; voile.addEventListener("click", function () { window.vsFermerPanneau(); });
      pan = document.createElement("aside"); pan.id = "vs-panneau"; pan.setAttribute("role", "dialog"); pan.setAttribute("aria-modal", "true"); pan.setAttribute("aria-labelledby", "vs-pan-titre");
      pan.innerHTML = '<div class="vs-pan-tete"><div><b id="vs-pan-titre"></b><small id="vs-pan-sous"></small></div><button class="vs-pan-ferme" type="button" onclick="vsFermerPanneau()" aria-label="Fermer le panneau">✕ Fermer</button></div><div class="vs-pan-corps" id="vs-pan-corps"></div>';
      document.body.appendChild(voile); document.body.appendChild(pan);
    }
    return { voile: voile, pan: pan, corps: document.getElementById("vs-pan-corps") };
  }
  function dessinerPanneau() {
    const E = document.getElementById("vs-panneau") ? elementsPanneau() : null;
    if (!panneau || !actif() || state.ficheCode) { if (panneau) fermer(); return; }
    const P = E || elementsPanneau();
    const vue = { tendances: window.viewTendances, b_pilotage: window.viewTableauBordHrbp, b_agents: window.viewRevueAgents, d_repart: vueRepartition, dir_roi: vsTempsGagne, dir_equipe: window.viewVedOnglet }[panneau];
    if (typeof vue !== "function") return;
    const ongletReel = state.tab, defil = P.corps.scrollTop;
    state.tab = panneau;            // les écrans lisent l'onglet courant (export, fiche, filtres)
    let html;
    try { html = vue(); } finally { state.tab = ongletReel; }
    P.corps.innerHTML = html;
    P.corps.scrollTop = defil;
    document.getElementById("vs-pan-titre").textContent = PANNEAUX[panneau][0];
    document.getElementById("vs-pan-sous").textContent = PANNEAUX[panneau][1];
  }
  function fermer() {
    const t = panneau;
    panneau = null;
    if (dernierFocus && !document.body.contains(dernierFocus)) dernierFocus = document.querySelector('.vs-lien[onclick*="' + t + '"]');
    const pan = document.getElementById("vs-panneau"), voile = document.getElementById("vs-voile");
    if (pan) pan.classList.remove("ouvert");
    if (voile) voile.classList.remove("ouvert");
    document.body.classList.remove("vs-pan-ouvert");
    if (dernierFocus && dernierFocus.focus) { try { dernierFocus.focus(); } catch (e) { /* rien */ } }
  }
  window.vsPanneau = function (t) {
    if (!PANNEAUX[t]) return;
    dernierFocus = document.activeElement;
    panneau = t;
    const P = elementsPanneau();
    P.corps.scrollTop = 0;
    dessinerPanneau();
    document.body.classList.add("vs-pan-ouvert");
    requestAnimationFrame(function () { P.voile.classList.add("ouvert"); P.pan.classList.add("ouvert"); P.pan.querySelector(".vs-pan-ferme").focus(); });
  };
  window.vsFermerPanneau = function () { fermer(); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panneau) fermer(); });
  // Depuis le panneau : ouvrir une fiche ou changer d'onglet ferme d'abord le panneau.
  if (typeof ouvrirFiche === "function") {
    const ouvrirFicheOrigine = ouvrirFiche;
    ouvrirFiche = function (code, statique) { if (panneau) fermer(); return ouvrirFicheOrigine(code, statique); };
  }
  // Raccourcis internes (« Comptes rendus ↓ ») : défilement dans le panneau quand la cible y est.
  if (typeof allerSection === "function") {
    const allerSectionOrigine = allerSection;
    allerSection = function (id) {
      const el = document.getElementById(id), pan = document.getElementById("vs-pan-corps");
      if (el && pan && pan.contains(el)) { pan.scrollTo({ top: pan.scrollTop + el.getBoundingClientRect().top - pan.getBoundingClientRect().top - 12, behavior: "smooth" }); return; }
      return allerSectionOrigine(id);
    };
  }

  // Mise à jour en direct : les nouveaux écrans se redessinent comme les autres onglets en direct.
  const majOrigine = aciaFbMisAJour;
  aciaFbMisAJour = function (nom) {
    if (actif() && NOUVEAUX.indexOf(state.tab) >= 0) {
      if (["classement_mails", "decisions_hrbp", "comptes_rendus", "types_irritants", "parametres", "suggestions_ia", "fiches_specs"].indexOf(nom) >= 0) render();
      if (nom === "suggestions_ia" && typeof ntyVerifierArrivee === "function") ntyVerifierArrivee();
      return;
    }
    const r = majOrigine(nom);
    if (panneau) { try { dessinerPanneau(); } catch (e) { /* le panneau reste tel quel */ } }
    return r;
  };
  window.aciaFbMisAJour = aciaFbMisAJour;

  // v78 : note en étoiles à droite du titre de la fiche irritant (version simple seulement).
  if (typeof viewFicheIrritant === "function") {
    const ficheOrigine = viewFicheIrritant;
    viewFicheIrritant = function () {
      const h = ficheOrigine.apply(this, arguments);
      if (!actif() || !state.ficheCode) return h;
      const etoiles = recoHtml(state.ficheCode);
      return etoiles ? h.replace(/(<div class="fi-title">[\s\S]*?<\/div>)/, '<div class="vs-tl">$1' + etoiles + "</div>") : h;
    };
  }
  // Depuis la fiche irritant, « Décider » reste dans la version simple.
  if (typeof ficheDecider === "function") {
    const ficheDeciderOrigine = ficheDecider;
    ficheDecider = function (code) { if (actif()) { state.ficheCode = null; window.vsAllerDecider(code); } else ficheDeciderOrigine(code); };
  }
  // Revue mensuelle : une suggestion acceptée pré-remplit la décision. En version simple, aller sur Décider.
  const setTabOrigine = setTab;
  setTab = function (t) {
    if (panneau) fermer();
    if (actif() && t === "b_orienter" && state.prefillPilot && state.prefillPilot.code) { state.vs.sel = state.prefillPilot.code; focusArrivee = state.prefillPilot.code; t = "s_decider"; }
    // v74 : focalisé seulement quand on arrive depuis un bouton « Décider / Voir » ; le menu Décider montre tout.
    if (t === "s_decider" && state.vs) { state.vs.focus = focusArrivee; focusArrivee = ""; }
    return setTabOrigine(t);
  };

  window.aciaVersionSimple = function (v) {
    simple = !!v; ecrire(simple);
    if (actif()) { if (idsSimples().indexOf(state.tab) === -1) state.tab = idsSimples()[0]; }
    else if (NOUVEAUX.indexOf(state.tab) >= 0) state.tab = roleOrigine().tabs[0][0];
    state.ficheCode = null;
    if (panneau) fermer();
    render(); window.scrollTo(0, 0);
  };
})();
