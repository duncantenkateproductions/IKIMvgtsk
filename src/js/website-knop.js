/* v001 (websiteversie, Duncan): onder het 3D Runner-logo (linksboven, na Play) een knop 'Go to the site' en daaronder een knipperend,
   vervagend tekstje 'explore more puzzles'. De site wordt straks game.3drunner.store; de knop gaat naar de hoofdsite (SITE hieronder).
   Alleen in de websiteversie (niet in de uitgave voor YouTube, daar zijn links naar buiten niet toegestaan, en niet in de kortingscode-versie).
   v002: een pijltje (omhoog, naar de knop) dat met de tekst meeknippert, beide horizontaal midden onder de knop; linksonder een kleine taalknop
   (alleen tekst, klapt omhoog uit) en daarboven Instructions (v003: was How to play)
   v004: Go to the site verschijnt vervagend na Play en zodra het doolhof geladen is, een tel later pas de dubbele pijl en de knipperende tekst; alles blijft staan bij Instructions;
   de taallijst staat vast boven de knop; de twee knoppen staan boven de uitlegkaart als die erop valt (een tik viel daar op Overslaan) (alleen de uitlegkaarten, in een gewoon klein lettertype, niet het displaylettertype).
   v010 (Duncan): rechtsonder een kleine copyrightregel '© 2026 Duncan ten Kate. All rights reserved.' (vertaald), niet aanklikbaar; valt hij op de knoppen onder de puzzel, dan staat hij er net boven. */
(() => {
  const SITE = 'https://3drunner.store';
  const TXT = {
    en: ['Go to the site', 'Explore more puzzles', 'Instructions', 'Close'], nl: ['Naar de site', 'Ontdek meer puzzels', 'Instructies', 'Sluiten'],
    de: ['Zur Website', 'Entdecke mehr Rätsel', 'Anleitung', 'Schließen'], fr: ['Aller sur le site', 'Découvre plus d’énigmes', 'Instructions', 'Fermer'],
    es: ['Ir al sitio', 'Descubre más puzzles', 'Instrucciones', 'Cerrar'] };
  const COPY = '© 2026 Duncan ten Kate. ', RECHT = { en: 'All rights reserved.', nl: 'Alle rechten voorbehouden.', de: 'Alle Rechte vorbehalten.', fr: 'Tous droits réservés.', es: 'Todos los derechos reservados.' };   /* v010 */
  const NAMEN = { en: 'English', nl: 'Nederlands', de: 'Deutsch', fr: 'Français', es: 'Español' };
  window.PZ_HULP_SLUIT = { en: 'Close', nl: 'Sluiten', de: 'Schließen', fr: 'Fermer', es: 'Cerrar' };
  const st = document.createElement('style'); st.id = 'pz-website-css';
  st.textContent = `#pzSite { position: fixed; z-index: 4; left: 0; top: 0; display: none; flex-direction: column; align-items: center; gap: 2px; }
#pzSite.zicht { display: flex; }
#pzSite a { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; min-width: 48px; min-height: 48px; padding: 0 16px; background: var(--hs-knop); color: var(--hs-knop-tekst);
  font: 900 16px/1 var(--fnt); letter-spacing: .05em; text-decoration: none; border: 3px solid var(--hs-wit); border-radius: 6px; white-space: nowrap; opacity: 0; transition: opacity 1s ease, background-color .15s; }
#pzSite.zicht a { opacity: 1; }
#pzSite a:hover, #pzSite a:focus-visible { background: var(--hs-knop-actief); border-color: var(--hs-ring-actief); outline: none; }
#pzSite .pz-ex, #pzSite .pz-pijl { color: var(--hs-accent); opacity: 0; pointer-events: none; }
#pzSite.tekst .pz-ex, #pzSite.tekst .pz-pijl { animation: pz-ex 2.4s ease-in-out infinite; }
#pzSite .pz-ex { font: 700 14px/1.25 var(--fnt); letter-spacing: .05em; text-align: center; text-shadow: 0 1px 3px #000; }
#pzSite .pz-pijl { display: block; width: 22px; height: 22px; }
@keyframes pz-ex { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { #pzSite.tekst .pz-ex, #pzSite.tekst .pz-pijl { animation: none; opacity: 1; } }
html body #pzTaalW { display: none !important; }
#pzOnder { position: fixed; z-index: 5; left: max(8px, env(safe-area-inset-left)); bottom: max(8px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: flex-start; }
html body #pzOnder button, html body #pzOnder button:hover, html body #pzOnder button:focus, html body #pzOnder button:active { background: none !important; box-shadow: none; border-radius: 0; }
#pzOnder button { box-sizing: border-box; min-height: 48px; min-width: 48px; padding: 0 8px; margin: 0; background: none; border: 0; cursor: pointer; color: var(--hs-tekst); text-shadow: 0 1px 3px #000, 0 0 6px #000;
  font: 400 13px/1.2 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; letter-spacing: 0; text-align: left; }
#pzOnder button:hover, #pzOnder button:focus-visible { color: var(--hs-knop-actief); outline: none; }
#pzOnder button:hover { text-decoration: underline; text-underline-offset: .2em; }
#pzHulpKnop { display: none !important; }
body.gespeeld:not(.uitleg) #pzHulpKnop { display: block !important; }
#pzTaalS { position: relative; }
#pzTaalS .lijst button { text-align: left; }
#pzTaalS .lijst { position: fixed; z-index: 20; left: 8px; bottom: 56px; display: none; flex-direction: column; background: #0D0D0D; border: 1px solid var(--hs-wit); }
#pzTaalS.open .lijst { display: flex; }
#pzTaalS .lijst button { text-shadow: none; white-space: nowrap; padding: 0 14px; }
#pzTaalS .lijst button.nu { color: var(--hs-accent); }
#pzCopy { position: fixed; z-index: 3; right: max(8px, env(safe-area-inset-right)); bottom: max(6px, env(safe-area-inset-bottom)); margin: 0; pointer-events: none; user-select: none;
  color: var(--hs-tekst); opacity: .6; text-shadow: 0 1px 3px #000, 0 0 6px #000; font: 400 11px/1.3 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; white-space: nowrap; }`;   /* v010: copyrightregel */
  document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'pzSite';
  d.innerHTML = '<a href="' + SITE + '" target="_blank" rel="noopener"></a><svg class="pz-pijl" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 10 11 3 18 10M4 18 11 11 18 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg><span class="pz-ex"></span>';
  document.body.appendChild(d);
  const a = d.querySelector('a'), ex = d.querySelector('.pz-ex');
  const o = document.createElement('div'); o.id = 'pzOnder';
  o.innerHTML = '<button type="button" id="pzHulpKnop"></button><div id="pzTaalS"><div class="lijst" role="listbox">' + Object.keys(NAMEN).map(c => `<button type="button" role="option" data-t="${c}">${NAMEN[c]}</button>`).join('') + '</div><button type="button" id="pzTaalKnopS" aria-haspopup="listbox" aria-expanded="false"></button></div>';
  document.body.appendChild(o);
  const cp = document.createElement('footer'); cp.id = 'pzCopy'; document.body.appendChild(cp);   /* v010: copyrightregel */
  const hk = o.querySelector('#pzHulpKnop'), ts = o.querySelector('#pzTaalS'), tk = o.querySelector('#pzTaalKnopS');
  const sluitTaal = () => { ts.classList.remove('open'); tk.setAttribute('aria-expanded', 'false'); };
  tk.onclick = () => { const aan = !ts.classList.contains('open'); if (aan) { const R = tk.getBoundingClientRect(), l = ts.querySelector('.lijst'); l.style.left = Math.round(R.left) + 'px'; l.style.bottom = Math.round(innerHeight - R.top) + 'px'; }   /* v004: de lijst staat vast boven de knop */
    ts.classList.toggle('open', aan); tk.setAttribute('aria-expanded', aan ? 'true' : 'false'); };
  ts.querySelector('.lijst').onclick = e => { const b = e.target.closest('button[data-t]'); if (!b) return;
    const m = document.querySelector('#pzTaalW .taalMenu [data-t="' + b.dataset.t + '"]'); if (m) m.click(); sluitTaal(); zet(); };   /* de taal wisselt via het bestaande (verborgen) taalmenu van het spel */
  hk.onclick = () => { sluitTaal(); if (window.PZ_HULP) PZ_HULP(); };
  document.addEventListener('pointerdown', e => { if (!ts.contains(e.target)) sluitTaal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') sluitTaal(); });
  /* de plek volgt het logo (dat na Play naar de hoek schuift) en de taal volgt de gekozen taal */
  const zet = () => { const L = document.getElementById('pzLogo'), c = document.documentElement.lang, t = TXT[c] || TXT.en;
    if (a.textContent !== t[0]) { a.textContent = t[0]; ex.textContent = t[1]; }
    if (hk.textContent !== t[2]) hk.textContent = t[2];
    { const ct = COPY + (RECHT[c] || RECHT.en); if (cp.textContent !== ct) cp.textContent = ct;   /* v010: valt de regel op een knop onder de puzzel, dan net boven die knoppen */
      cp.style.bottom = ''; const cr = cp.getBoundingClientRect();
      const kn = [...document.querySelectorAll('.maze-controls button')].map(b => b.getBoundingClientRect()).filter(q => q.width && q.left < cr.right && q.right > cr.left && q.top < cr.bottom && q.bottom > cr.top);
      if (kn.length) cp.style.bottom = Math.round(innerHeight - Math.min(...kn.map(q => q.top)) + 4) + 'px'; }
    const nm = NAMEN[c] || NAMEN.en; if (tk.textContent !== nm) { tk.textContent = nm; ts.querySelectorAll('.lijst button').forEach(b => b.classList.toggle('nu', b.dataset.t === (TXT[c] ? c : 'en'))); }
    /* op een smal scherm staan de pijlknoppen linksonder: dan komen de twee knoppen er net boven te staan (v003) */
    const P = document.querySelector('.maze-controls .grp-pijl'), pr = P && P.getBoundingClientRect(), ob = o.querySelector('#pzTaalS').offsetWidth + 20;
    o.style.bottom = pr && pr.width && pr.left < ob + 90 && pr.top < innerHeight ? Math.round(innerHeight - pr.top + 2) + 'px' : '';
    /* v004: staat de uitlegkaart (Instructions of de uitleg van een level) op de plek van de twee knoppen, dan komen die er net boven te staan, zodat een tik niet op de kaart valt */
    { const k = document.getElementById('pzUitleg'), kr = k && !k.hidden && k.getBoundingClientRect(), orr = o.getBoundingClientRect();
      if (kr && kr.width && kr.left < orr.right && kr.right > orr.left && kr.top < orr.bottom && kr.bottom > orr.top) o.style.bottom = Math.round(innerHeight - kr.top + 4) + 'px'; }
    /* v004: pas na Play en als het doolhof geladen is (geen overgang meer) verschijnt de knop vervagend; een tel later pas de pijl en de knipperende tekst. Daarna blijft alles staan (ook bij Instructions). */
    if (!L || !document.body.classList.contains('gespeeld')) return;
    const r = L.getBoundingClientRect(); if (!(r.width > 0)) return;
    d.style.left = Math.round(r.left) + 'px'; d.style.top = Math.round(r.bottom + 10) + 'px';
    if (!d.classList.contains('zicht')) { if (window.PZ_BEZIG && PZ_BEZIG()) { rust = 0; return; } if (++rust < 4) return; d.classList.add('zicht'); setTimeout(() => d.classList.add('tekst'), 1400); } };
  let rust = 0;
  setInterval(zet, 150); addEventListener('resize', zet); zet();
})();
