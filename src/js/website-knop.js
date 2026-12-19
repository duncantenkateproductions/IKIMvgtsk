/* v001 (websiteversie, Duncan): onder het 3D Runner-logo (linksboven, na Play) een knop 'Go to the site' en daaronder een knipperend,
   vervagend tekstje 'explore more puzzles'. De site wordt straks game.3drunner.store; de knop gaat naar de hoofdsite (SITE hieronder).
   Alleen in de websiteversie (niet in de uitgave voor YouTube, daar zijn links naar buiten niet toegestaan, en niet in de kortingscode-versie).
   v002: een pijltje (omhoog, naar de knop) dat met de tekst meeknippert, beide horizontaal midden onder de knop; linksonder een kleine taalknop
   (alleen tekst, klapt omhoog uit) en daarboven Instructions (v003: was How to play)
   v004: Go to the site verschijnt vervagend na Play en zodra het doolhof geladen is, een tel later pas de dubbele pijl en de knipperende tekst; alles blijft staan bij Instructions;
   de taallijst staat vast boven de knop; de twee knoppen staan boven de uitlegkaart als die erop valt (een tik viel daar op Overslaan) (alleen de uitlegkaarten, in een gewoon klein lettertype, niet het displaylettertype).
   v010 (Duncan): rechtsonder een kleine copyrightregel '© 2026 Duncan ten Kate. All rights reserved.' (vertaald), niet aanklikbaar; valt hij op de knoppen onder de puzzel, dan staat hij er net boven.
   v018 (Duncan): de knop 'Go to the site', de pijl en 'Explore more puzzles' zijn weg. Naast het logo (rechts ervan, na Play) staat één rijtje van drie onder elkaar:
   Instructions, de taal en 'See more puzzles'. Het logo is precies zo hoog als dat rijtje (PZ_LOGO_HOOGTE, basismodel v089). 'See more puzzles' heeft een witte rand
   zonder vulling en knippert rustig; de rand wordt magenta bij aanwijzen. De andere twee krijgen dan magenta tekst. Het logo en 'See more puzzles' gaan naar de hoofdsite.
   Alle drie in het lettertype en de maat van de instructietekst (--pz-h3). Voor Play staat alleen de taal linksonder. Het taalmenu klapt onder de taalknop uit;
   de knoppen in het menu stonden leeg na een taalwissel: ze hadden data-t, en het basismodel vult elk element met data-t met een vertaling (hier: niets). Nu data-taal.
   Copyright: alleen op desktop en zonder licentie (die staat alleen in de code). PZ_VRIJ: de vakken die het doolhof vrij moet laten (logo + rijtje, level en stappen, de uitlegkaart). */
(() => {
  const SITE = 'https://3drunner.store';
  const TXT = { en: ['Instructions', 'See more puzzles'], nl: ['Instructies', 'Meer puzzels'], de: ['Anleitung', 'Mehr Rätsel'], fr: ['Instructions', 'Plus de puzzles'], es: ['Instrucciones', 'Más puzzles'] };
  const COPY = '© 2026 Duncan ten Kate';   /* v018: zonder licentie */
  const NAMEN = { en: 'English', nl: 'Nederlands', de: 'Deutsch', fr: 'Français', es: 'Español' };
  window.PZ_HULP_SLUIT = { en: 'Close', nl: 'Sluiten', de: 'Schließen', fr: 'Fermer', es: 'Cerrar' };
  const MOB = !!window.PZ_MOB;
  /* v018: één rijhoogte; het logo is drie rijen hoog */
  const rij = () => MOB ? 28 : Math.max(28, Math.round(36 * (window.PZ_VF ? PZ_VF() : 1)));
  const TUSSEN = 3;   /* v020 (Duncan): 3 px extra ruimte tussen de drie; het logo wordt daardoor iets hoger */
  window.PZ_LOGO_HOOGTE = () => 3 * rij() + 2 * TUSSEN;
  const st = document.createElement('style'); st.id = 'pz-website-css';
  st.textContent = `html body #pzTaalW { display: none !important; }
#pzRij { position: fixed; z-index: 5; left: 0; top: 0; display: flex; flex-direction: column; align-items: stretch; gap: 3px; }
#pzRij > * { flex: 1 1 0; min-height: 0; }
#pzRij #pzMeer { order: -1; } #pzRij #pzTaalS { order: 1; }   /* v028 (Duncan): See more puzzles bovenaan naast het logo, de taal onderaan (het uitklapmenu loopt dan niet over de rand van See more puzzles) */
html body #pzRij button, html body #pzRij button:hover, html body #pzRij button:focus, html body #pzRij button:active { background: none !important; box-shadow: none !important; border-radius: 0; outline: none; }
html body #pzRij button, #pzRij a { box-sizing: border-box; display: flex; align-items: center; justify-content: flex-start; height: auto; min-height: 0; min-width: 0; margin: 0; padding: 0 8px; border: 0; cursor: pointer;
  color: var(--hs-tekst); text-shadow: 0 1px 3px #000, 0 0 6px #000; font: 700 var(--pz-h3, 12px)/1 var(--fnt); letter-spacing: .03em; text-align: left; text-decoration: none; white-space: nowrap; transition: color .12s, border-color .12s; }
html body #pzRij button > span { translate: none !important; top: 0 !important; }   /* de tekstverschuiving van het basismodel maakte de knoppen leeg */
html body #pzRij button:hover, html body #pzRij button:focus-visible, html body #pzRij button:active { color: var(--hs-mag) !important; }
#pzRij a { border: var(--pz-rand, 4px) solid var(--hs-wit); border-radius: var(--pz-r-buiten, 12px); /* v022: één rand en één radius voor alles */ padding: 0 var(--pz-meer-m, 8px); justify-content: center; text-shadow: none; animation: pz-meer 2.4s ease-in-out infinite; }
#pzRij a:hover, #pzRij a:focus-visible, #pzRij a:active { background: var(--hs-accent); border-color: var(--hs-accent); color: var(--hs-knop-tekst); outline: none; animation: none; }   /* v019: groene vulling, de rand in hetzelfde groen */
@keyframes pz-meer { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
@media (prefers-reduced-motion: reduce) { #pzRij a { animation: none; } }
#pzRij { opacity: 0; transition: opacity .8s ease; pointer-events: none; }
#pzRij.zicht { opacity: 1; pointer-events: auto; }
#pzRij.voor #pzHulpKnop, #pzRij.voor a { display: none; }
#pzHulpKnop.uit { visibility: hidden; }
#pzTaalS { position: relative; display: flex; }
#pzTaalS > button { flex: 1; }
#pzTaalS .lijst { position: fixed; z-index: 10001; display: none; flex-direction: column; background: #0D0D0D; border: var(--pz-rand, 4px) solid var(--hs-wit); border-radius: var(--pz-r-buiten, 12px); padding: 4px 0; overflow: hidden; }   /* v020: rand en hoeken zoals 'See more puzzles' */
#pzTaalS.open .lijst { display: flex; }
html body #pzTaalS .lijst button { flex: none; height: 40px; padding: 0 16px; text-shadow: none; }
html body #pzTaalS .lijst button.nu { color: var(--hs-accent); }
#pzLogoLink { position: fixed; z-index: 5; display: none; cursor: pointer; }
body.gespeeld #pzLogoLink { display: block; }
#pzCopy { position: fixed; z-index: 3; right: max(8px, env(safe-area-inset-right)); bottom: max(6px, env(safe-area-inset-bottom)); margin: 0; pointer-events: none; user-select: none;
  color: var(--hs-tekst); opacity: .6; text-shadow: 0 1px 3px #000, 0 0 6px #000; font: 400 11px/1.3 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; white-space: nowrap; }
html.mobiel #pzCopy { display: none; }`;   /* v018: geen copyright op de telefoon */
  document.head.appendChild(st);
  const o = document.createElement('div'); o.id = 'pzRij'; o.setAttribute('data-geen-gloed', ''); o.className = 'voor';
  o.innerHTML = '<button type="button" id="pzHulpKnop"><span></span></button><div id="pzTaalS"><button type="button" id="pzTaalKnopS" aria-haspopup="listbox" aria-expanded="false"><span></span></button><div class="lijst" role="listbox">' +
    Object.keys(NAMEN).map(c => `<button type="button" role="option" data-taal="${c}"><span>${NAMEN[c]}</span></button>`).join('') + '</div></div><a id="pzMeer" href="' + SITE + '" target="_blank" rel="noopener"></a>';
  document.body.appendChild(o);
  const ll = document.createElement('a'); ll.id = 'pzLogoLink'; ll.href = SITE; ll.target = '_blank'; ll.rel = 'noopener'; ll.setAttribute('aria-label', '3D Runner'); document.body.appendChild(ll);
  const cp = document.createElement('footer'); cp.id = 'pzCopy'; cp.textContent = COPY; document.body.appendChild(cp);
  const hk = o.querySelector('#pzHulpKnop'), ts = o.querySelector('#pzTaalS'), tk = o.querySelector('#pzTaalKnopS'), meer = o.querySelector('#pzMeer'), lijst = ts.querySelector('.lijst');
  const sluitTaal = () => { ts.classList.remove('open'); tk.setAttribute('aria-expanded', 'false'); };
  const plaatsLijst = () => { const R = tk.getBoundingClientRect(); lijst.style.left = Math.round(R.left) + 'px';   /* onder de knop; past dat niet, dan erboven */
    const h = lijst.offsetHeight || 210, onder = R.bottom + 2 + h <= innerHeight - 4; lijst.style.top = onder ? Math.round(R.bottom + 2) + 'px' : 'auto'; lijst.style.bottom = onder ? 'auto' : Math.round(innerHeight - R.top + 2) + 'px'; };
  tk.onclick = () => { const aan = !ts.classList.contains('open'); ts.classList.toggle('open', aan); tk.setAttribute('aria-expanded', aan ? 'true' : 'false'); if (aan) plaatsLijst(); };
  lijst.onclick = e => { const b = e.target.closest('button[data-taal]'); if (!b) return;
    const m = document.querySelector('#pzTaalW .taalMenu [data-t="' + b.dataset.taal + '"]'); if (m) m.click(); sluitTaal(); zet(); };   /* de taal wisselt via het bestaande (verborgen) taalmenu van het spel */
  hk.onclick = () => { sluitTaal(); if (window.PZ_HULP) PZ_HULP(); };
  document.addEventListener('pointerdown', e => { if (!ts.contains(e.target)) sluitTaal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') sluitTaal(); });
  /* v023 (Duncan): bij elke knop met tekst is de marge links en rechts van de tekst gelijk aan de marge boven en onder: (knophoogte - hoofdletterhoogte) / 2.
     --k-tekst-m (basismodel: 3D/2D, Nieuw; kaartknoppen) uit de hoogte van een knop onder de puzzel en de letter H2; See more puzzles uit zijn eigen rij en letter H3. */
  const kap = {}, capH = (px, w) => { const k = w + px; if (!kap[k]) { const c = document.createElement('canvas').getContext('2d'); c.font = w + ' 1000px ' + (getComputedStyle(document.body).fontFamily); const a = c.measureText('H').actualBoundingBoxAscent / 1000; kap[k] = a > 0 ? a : .72; } return kap[k] * px; };
  const margeZet = () => { const R = document.documentElement, cs = getComputedStyle(R), kc = parseFloat(cs.getPropertyValue('--kc')), km = parseFloat(cs.getPropertyValue('--km')), f2 = parseFloat(cs.getPropertyValue('--pz-h2')) || parseFloat(cs.getPropertyValue('--knop-font')), f3 = parseFloat(cs.getPropertyValue('--pz-h3')) || 12;
    if (!(kc > 0)) return; const H = Math.max(48, kc - 2 * km), m2 = Math.max(4, Math.round((H - capH(f2, 700)) / 2)), rh = rij(), m3 = Math.max(4, Math.round((rh - 8 - capH(f3, 700)) / 2));
    if (R.style.getPropertyValue('--k-tekst-m') !== m2 + 'px') R.style.setProperty('--k-tekst-m', m2 + 'px'); if (R.style.getPropertyValue('--pz-meer-m') !== m3 + 'px') R.style.setProperty('--pz-meer-m', m3 + 'px'); };
  const tekst = (el, t) => { const sp = el.querySelector('span') || el; if (sp.textContent !== t) sp.textContent = t; };
  /* v018: de vakken die het doolhof vrij laat (basismodel v089, PZ_VRIJ): logo met het rijtje, level/stappen rechtsboven en de uitlegkaart als die naast het doolhof staat.
     Uit de opbouw (offset), dus zonder de inschuif-animaties. */
  const gat = () => MOB ? 4 : 8;
  const logoVak = () => { if (!document.body.classList.contains('gespeeld') || !window.pzLogo || !pzLogo.onder) return null;   /* de eindplek van het logo (linksboven), ook als het er nog heen schuift */
    const dp = devicePixelRatio || 1, M = Math.round((MOB ? (window.PZ_LOGO_MM ?? 14) : (window.PZ_LOGO_M ?? 24)) * dp) / dp, h = pzLogo.onder() - M, w = h * 936.1 / 768.3;
    o.classList.remove('voor'); return { l: M, t: M, w, h, r: Math.round(M + w + gat()) + o.offsetWidth, b: M + h }; };
  const vast = id => { const e = document.getElementById(id); return e && e.offsetWidth ? { l: e.offsetLeft, t: e.offsetTop, r: e.offsetLeft + e.offsetWidth, b: e.offsetTop + e.offsetHeight } : null; };
  window.PZ_VRIJ = () => [logoVak(), vast('pzLvl'), vast('pzStap'), document.getElementById('pzBest') && document.getElementById('pzBest').classList.contains('aan') ? vast('pzBest') : null, window.PZ_KAART_VAK || null].filter(Boolean);
  let rust = 0, oudSig = '';
  const zet = () => { margeZet(); const L = document.getElementById('pzLogo'), c = document.documentElement.lang, t = TXT[c] || TXT.en, B = document.body, R = document.documentElement.style;
    tekst(hk, t[0]); if (meer.textContent !== t[1]) meer.textContent = t[1];
    const nm = NAMEN[c] || NAMEN.en; if (tk.textContent !== nm) { tekst(tk, nm); lijst.querySelectorAll('button').forEach(b => b.classList.toggle('nu', b.dataset.taal === (TXT[c] ? c : 'en'))); }
    hk.classList.toggle('uit', (B.classList.contains('uitleg') && !window.PZ_HULP_OPEN /* v028: blijft staan als je de instructies tijdens het spel opent */) || !B.classList.contains('gespeeld') || window.PZ_LOGO_BEZIG);   /* tijdens de uitleg blijft de plek leeg: het rijtje verspringt niet */
    const rh = rij(), M = MOB ? (window.PZ_LOGO_MM ?? 14) : (window.PZ_LOGO_M ?? 24);
    R.setProperty('--pz-rij', (rh + TUSSEN) + 'px'); R.setProperty('--pz-top', Math.round(M) + 'px');
    if (B.classList.contains('gespeeld') && window.PZ_LOGO_BEZIG) { o.classList.remove('zicht'); return; }   /* v027 (Duncan): na Play vaagt de taalknop weg; het menu komt pas terug als het doolhof gevallen is */
    if (!B.classList.contains('gespeeld') || window.PZ_LOGO_BEZIG) {   /* v026 (Duncan): eerst het logo, daarna pas de menuknoppen (PZ_LOGO_BEZIG staat aan zolang het logo onderweg is); voor Play: alleen de taal, linksonder */
      o.classList.add('voor', 'zicht'); const rm = window.PZ_RAND || 8; o.style.left = rm + 'px'; o.style.top = (innerHeight - rm - 40) + 'px'; o.style.height = '40px'; return; }
    const V = logoVak(); if (!L || !V) return;
    if (!o.dataset.na) { o.dataset.na = '1'; o.classList.remove('zicht'); rust = 0; }
    o.style.left = Math.round(V.l + V.w + gat()) + 'px'; o.style.top = V.t + 'px'; o.style.height = V.h + 'px';
    ll.style.left = V.l + 'px'; ll.style.top = V.t + 'px'; ll.style.width = V.w + 'px'; ll.style.height = V.h + 'px';
    { const sig = [V.r, V.b, innerWidth, innerHeight].join(); if (sig !== oudSig && !(window.PZ_BEZIG && PZ_BEZIG())) { oudSig = sig; if (typeof kiesMaat === 'function') kiesMaat(); } }   /* andere taal = ander vak: de indeling opnieuw */
    if (ts.classList.contains('open')) plaatsLijst();
    if (!o.classList.contains('zicht')) { if (window.PZ_BEZIG && PZ_BEZIG()) { rust = 0; return; } if (++rust < 4) return; o.classList.add('zicht'); } };
  setInterval(zet, 150); addEventListener('resize', zet); zet();
})();
