/* v001 (websiteversie, Duncan): onder het 3D Runner-logo (linksboven, na Play) een knop 'Go to the site' en daaronder een knipperend,
   vervagend tekstje 'explore more puzzles'. De site wordt straks game.3drunner.store; de knop gaat naar de hoofdsite (SITE hieronder).
   Alleen in de websiteversie (niet in de uitgave voor YouTube, daar zijn links naar buiten niet toegestaan, en niet in de kortingscode-versie).
   v002: een pijltje (omhoog, naar de knop) dat met de tekst meeknippert, beide horizontaal midden onder de knop; linksonder een kleine taalknop
   (alleen tekst, klapt omhoog uit) en daarboven Instructions (v003: was How to play)
   v004: Go to the site verschijnt vervagend na Play en zodra het doolhof geladen is, een tel later pas de dubbele pijl en de knipperende tekst; alles blijft staan bij Instructions;
   de taallijst staat vast boven de knop; de twee knoppen staan boven de uitlegkaart als die erop valt (een tik viel daar op Overslaan) (alleen de uitlegkaarten, in een gewoon klein lettertype, niet het displaylettertype).
   v010 (Duncan): rechtsonder een kleine copyrightregel '© 2026 Duncan ten Kate. All rights reserved.' (vertaald), niet aanklikbaar; valt hij op de knoppen onder de puzzel, dan staat hij er net boven. 
   v015 (Duncan, 18 dec 2026): geen knop 'Go to the site' meer: het logo zelf is de knop (naar de site). Af en toe stroomt er letter voor letter een korte zin in:
   'Click the logo for more' met een pijltje naar het logo. Desktop: rechts naast het logo (verticaal midden), de zin verschijnt van rechts naar links en eindigt
   met het pijltje '<'; hij blijft even staan en verdwijnt in omgekeerde volgorde; elke 20 s opnieuw. Telefoon: verticaal langs de linkerrand onder het logo,
   met de onderkant van de letters naar binnen; de zin eindigt ook daar met het pijltje bij het logo. Instructions en de taalknop: desktop linksonder;
   telefoon verticaal langs de rechterrand (90 graden gedraaid, onderkant van de letters naar binnen). Vaste lettergrootte in alle talen. De copyrightregel
   toont geen licentie meer (MIT staat alleen in de code) en staat niet op de telefoon. Het taalmenu heeft eigen, vaste opmaak (de knoppen waren op een
   telefoon leeg). */
(() => {
  const SITE = 'https://3drunner.store';
  /* v015: [zin bij het logo, Instructions, Back to the game] */
  const TXT = { en: ['Click the logo for more', 'Instructions', 'Back to the game'], nl: ['Klik op het logo voor meer', 'Instructies', 'Terug naar het spel'],
    de: ['Klick auf das Logo für mehr', 'Anleitung', 'Zurück zum Spiel'], fr: ['Clique sur le logo pour plus', 'Instructions', 'Retour au jeu'],
    es: ['Haz clic en el logo para más', 'Instrucciones', 'Volver al juego'] };
  const COPY = '© 2026 Duncan ten Kate';   /* v010; v011: MIT License; v015 (Duncan): de licentie alleen in de code, niet in beeld */
  const NAMEN = { en: 'English', nl: 'Nederlands', de: 'Deutsch', fr: 'Français', es: 'Español' };
  window.PZ_WEB_TXT = TXT;   /* v015: ook voor levels-en-uitleg.js (Instructions en Back to the game) */
  window.PZ_HULP_SLUIT = Object.fromEntries(Object.entries(TXT).map(([k, v]) => [k, v[2]]));   /* v015: de laatste knop van Instructions = Back to the game */
  if (window.PZ_MOB) window.PZ_LIG_RECHTS = 56;   /* v017: telefoon dwars: rechts ruimte voor Instructions en de taalknop (basismodel v088 zet de knoppen naast het doolhof) */
  const MOB = !!window.PZ_MOB, SYS = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const st = document.createElement('style'); st.id = 'pz-website-css';
  st.textContent = `html body #pzTaalW { display: none !important; }
#pzLogoLink { position: fixed; z-index: 5; display: none; border-radius: 6px; outline: none; -webkit-tap-highlight-color: transparent; }
body.gespeeld #pzLogoLink.zicht { display: block; }
#pzLogoLink:focus-visible { box-shadow: 0 0 0 3px var(--hs-accent); }
@media (hover: hover) { #pzLogo { transition: opacity .5s ease, filter .2s ease; } html.pz-logo-hover #pzLogo { filter: drop-shadow(0 0 6px var(--hs-accent)); } }
#pzHint { position: fixed; z-index: 4; margin: 0; pointer-events: none; user-select: none; white-space: nowrap; color: var(--hs-accent); font: 700 16px/1 var(--fnt); letter-spacing: .05em;
  text-shadow: 0 1px 3px #000, 0 0 6px #000; display: none; }
body.gespeeld #pzHint.zicht { display: block; }
#pzHint i { font-style: normal; opacity: 0; transition: opacity .12s linear; }
#pzHint i.aan { opacity: 1; }
html.mobiel #pzHint { font-size: 13px; writing-mode: vertical-rl; transform: rotate(180deg); }
#pzOnder { position: fixed; z-index: 5; left: max(8px, env(safe-area-inset-left)); bottom: max(8px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: flex-start; }
html.mobiel #pzOnder { left: auto; bottom: auto; right: max(0px, env(safe-area-inset-right)); top: 0; align-items: flex-end; }
html body #pzOnder button, html body #pzOnder button:hover, html body #pzOnder button:focus, html body #pzOnder button:active { background: none !important; box-shadow: none !important; border-radius: 0; }
html body #pzOnder button { box-sizing: border-box; min-height: 48px; min-width: 48px; padding: 0 8px; margin: 0; border: 0; cursor: pointer; color: var(--hs-tekst) !important; -webkit-text-fill-color: currentColor;
  opacity: 1; text-shadow: 0 1px 3px #000, 0 0 6px #000; font: 400 14px/1.2 ${SYS} !important; letter-spacing: 0; text-align: left; text-transform: none; white-space: nowrap; }
html.mobiel body #pzOnder > button, html.mobiel body #pzTaalKnopS { display: block !important; position: relative; width: 48px; padding: 0; min-height: 48px; }
html.mobiel body #pzOnder .vt { position: absolute !important; left: 50%; top: 50% !important; transform: translate(-50%, -50%) rotate(90deg); width: max-content; white-space: nowrap; }   /* v015: de tekst 90 graden gedraaid (onderkant naar binnen); de hoogte van de knop zet zet() */
html body #pzOnder button:focus-visible { color: var(--hs-knop-actief) !important; outline: none; }
@media (hover: hover) { html body #pzOnder button:hover { color: var(--hs-knop-actief) !important; text-decoration: underline; text-underline-offset: .2em; } }
html body #pzOnder button > span { translate: none !important; top: 0 !important; }   /* v015: niet de optische tekstverschuiving van het basismodel (pixel-en-teksten.js): die zette de tekst hier naast de knop */
#pzHulpKnop { display: none !important; }
body.gespeeld:not(.uitleg) #pzHulpKnop { display: block !important; }
html.mobiel body:not(.gespeeld) #pzOnder #pzHulpKnop, html.mobiel body.uitleg #pzOnder #pzHulpKnop { display: none !important; }
#pzTaalS { position: relative; }
#pzTaalS .lijst { position: fixed; z-index: 20; left: 8px; bottom: 56px; display: none; flex-direction: column; background: #0D0D0D; border: 1px solid var(--hs-wit); }
#pzTaalS.open .lijst { display: flex; }
html body #pzTaalS .lijst button { writing-mode: horizontal-tb; display: block; width: 100%; text-shadow: none; padding: 0 16px; text-align: left; line-height: 48px !important; }
html body #pzTaalS .lijst button.nu { color: var(--hs-accent) !important; }
#pzCopy { position: fixed; z-index: 3; right: max(8px, env(safe-area-inset-right)); bottom: max(6px, env(safe-area-inset-bottom)); margin: 0; pointer-events: none; user-select: none;
  color: var(--hs-tekst); opacity: .6; text-shadow: 0 1px 3px #000, 0 0 6px #000; font: 400 11px/1.3 ${SYS}; white-space: nowrap; }
html.mobiel #pzCopy { display: none; }`;   /* v010: copyrightregel; v015: niet op de telefoon */
  document.head.appendChild(st);
  /* v015: het logo is de knop: een onzichtbare link precies over het logo (het logo zelf blijft van het basismodel) */
  const a = document.createElement('a'); a.id = 'pzLogoLink'; a.href = SITE; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a);
  a.addEventListener('pointerenter', () => document.documentElement.classList.add('pz-logo-hover'));
  a.addEventListener('pointerleave', () => document.documentElement.classList.remove('pz-logo-hover'));
  const hint = document.createElement('p'); hint.id = 'pzHint'; hint.setAttribute('aria-hidden', 'true'); document.body.appendChild(hint);
  const o = document.createElement('div'); o.id = 'pzOnder';
  o.innerHTML = '<button type="button" id="pzHulpKnop"><span class="vt"></span></button><div id="pzTaalS"><div class="lijst" role="listbox">' + Object.keys(NAMEN).map(c => `<button type="button" role="option" data-t="${c}">${NAMEN[c]}</button>`).join('') + '</div><button type="button" id="pzTaalKnopS" aria-haspopup="listbox" aria-expanded="false"><span class="vt"></span></button></div>';
  document.body.appendChild(o);
  const cp = document.createElement('footer'); cp.id = 'pzCopy'; cp.textContent = COPY; document.body.appendChild(cp);   /* v010: copyrightregel */
  const hk = o.querySelector('#pzHulpKnop'), hkT = hk.firstChild, ts = o.querySelector('#pzTaalS'), tk = o.querySelector('#pzTaalKnopS'), tkT = tk.firstChild, lijst = ts.querySelector('.lijst');
  const sluitTaal = () => { ts.classList.remove('open'); tk.setAttribute('aria-expanded', 'false'); };
  /* v004: de lijst staat vast naast de knop; v015: telefoon: links van de knop aan de rechterrand, desktop: boven de knop */
  tk.onclick = () => { const aan = !ts.classList.contains('open');
    if (aan) { ts.classList.add('open'); const R = tk.getBoundingClientRect(), lw = lijst.offsetWidth, lh = lijst.offsetHeight;
      if (MOB) { lijst.style.left = Math.round(R.left - lw - 4) + 'px'; lijst.style.bottom = 'auto'; lijst.style.top = Math.round(Math.max(8, Math.min(innerHeight - lh - 8, R.top + R.height / 2 - lh / 2))) + 'px'; }
      else { lijst.style.left = Math.round(R.left) + 'px'; lijst.style.top = ''; lijst.style.bottom = Math.round(innerHeight - R.top) + 'px'; } }
    else ts.classList.remove('open');
    tk.setAttribute('aria-expanded', aan ? 'true' : 'false'); };
  lijst.onclick = e => { const b = e.target.closest('button[data-t]'); if (!b) return;
    const m = document.querySelector('#pzTaalW .taalMenu [data-t="' + b.dataset.t + '"]'); if (m) m.click(); sluitTaal(); zet(); };   /* de taal wisselt via het bestaande (verborgen) taalmenu van het spel */
  hk.onclick = () => { sluitTaal(); if (window.PZ_HULP) PZ_HULP(); };
  document.addEventListener('pointerdown', e => { if (!ts.contains(e.target)) sluitTaal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') sluitTaal(); });

  /* v015: de zin bij het logo, letter voor letter. Elke letter staat al op zijn plek (onzichtbaar): verschijnen verschuift niets.
     Desktop: '< Click the logo for more', verschijnt van rechts naar links (het pijltje als laatste). Telefoon: 'Click the logo for more >' van onder naar boven
     langs de linkerrand (het pijltje bovenaan, bij het logo, als laatste). Verdwijnen: in omgekeerde volgorde. */
  const LETTER = 55, STAAN = 4500, ELKE = 20000;
  let hintTaal = '', cyclus = 0, hintT0 = 0;
  const hintZet = c => { const t = (TXT[c] || TXT.en)[0], s = MOB ? t + ' >' : '< ' + t;
    hint.innerHTML = [...s].map(ch => `<i>${ch === ' ' ? '&nbsp;' : ch.replace(/[&<>]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[x])}</i>`).join(''); hintTaal = c; };
  const volgorde = () => { const L = [...hint.querySelectorAll('i')]; return MOB ? L : L.reverse(); };   // volgorde van verschijnen
  const speel = async () => { const mijn = ++cyclus, wacht = ms => new Promise(r => setTimeout(r, ms)), nog = () => mijn === cyclus;
    hint.querySelectorAll('i').forEach(x => x.classList.remove('aan'));
    for (const x of volgorde()) { if (!nog()) return; x.classList.add('aan'); await wacht(LETTER); }
    await wacht(STAAN); if (!nog()) return;
    for (const x of volgorde().reverse()) { if (!nog()) return; x.classList.remove('aan'); await wacht(LETTER); } };
  setInterval(() => { if (hint.classList.contains('zicht') && performance.now() - hintT0 >= ELKE) { hintT0 = performance.now(); speel(); } }, 500);

  /* de plek volgt het logo (dat na Play naar de hoek schuift) en de taal volgt de gekozen taal */
  const zet = () => { const L = document.getElementById('pzLogo'), c = TXT[document.documentElement.lang] ? document.documentElement.lang : 'en', t = TXT[c];
    if (hkT.textContent !== t[1]) hkT.textContent = t[1];
    if (hintTaal !== c) { hintZet(c); if (hint.classList.contains('zicht')) { hintT0 = performance.now(); speel(); } }
    const nm = NAMEN[c]; if (tkT.textContent !== nm) { tkT.textContent = nm; ts.querySelectorAll('.lijst button').forEach(b => b.classList.toggle('nu', b.dataset.t === c)); }
    if (MOB) { /* v015: telefoon: Instructions en taal verticaal langs de rechterrand, onder het level en de stappen */
      for (const [k, tt] of [[hk, hkT], [tk, tkT]]) { const h = Math.max(48, Math.ceil(tt.offsetWidth) + 20) + 'px'; if (k.style.height !== h) k.style.height = h; }
      const lv = [...document.querySelectorAll('#pzLvl, #pzStap, #pzBest')].map(e => e.getBoundingClientRect()).filter(q => q.width && q.bottom > 0);
      o.style.top = Math.round(Math.max(lv.length ? Math.max(...lv.map(q => q.bottom)) + 12 : 0, 112)) + 'px'; }
    /* v002/v004: desktop: liggen de pijlknoppen linksonder, dan komen de twee knoppen er net boven */
    else { const P = document.querySelector('.maze-controls .grp-pijl'), pr = P && P.getBoundingClientRect(), ob = ts.offsetWidth + 20;
      o.style.bottom = pr && pr.width && pr.left < ob + 90 && pr.top < innerHeight && !document.body.classList.contains('pz-knoppen-uit') ? Math.round(innerHeight - pr.top + 2) + 'px' : ''; }
    if (!L || !document.body.classList.contains('gespeeld')) return;
    const r = L.getBoundingClientRect(); if (!(r.width > 0)) return;
    Object.assign(a.style, { left: Math.round(r.left) + 'px', top: Math.round(r.top) + 'px', width: Math.round(r.width) + 'px', height: Math.round(r.height) + 'px' });
    a.setAttribute('aria-label', '3D Runner – ' + t[0]);
    if (MOB) { hint.style.left = Math.round(Math.max(2, r.left - 12)) + 'px'; hint.style.top = Math.round(r.bottom + 14) + 'px'; }
    else { hint.style.left = Math.round(r.right + 16) + 'px'; hint.style.top = Math.round(r.top + r.height / 2 - hint.offsetHeight / 2) + 'px'; }   /* v015: verticaal midden van het logo */
    /* v004: pas na Play en als het doolhof geladen is (geen overgang meer) wordt het logo een knop en komt de zin; daarna blijft dat zo */
    if (!a.classList.contains('zicht')) { if (window.PZ_BEZIG && PZ_BEZIG()) { rust = 0; return; } if (++rust < 4) return; a.classList.add('zicht'); hint.classList.add('zicht'); hintT0 = performance.now() - ELKE + 1500; } };
  let rust = 0;
  setInterval(zet, 150); addEventListener('resize', zet); zet();
})();
