/* v001 (websiteversie, Duncan): onder het 3D Runner-logo (linksboven, na Play) een knop 'Go to the site' en daaronder een knipperend,
   vervagend tekstje 'explore more puzzles'. De site wordt straks game.3drunner.store; de knop gaat naar de hoofdsite (SITE hieronder).
   Alleen in de websiteversie (niet in de uitgave voor YouTube, daar zijn links naar buiten niet toegestaan, en niet in de kortingscode-versie). */
(() => {
  const SITE = 'https://3drunner.store';
  const TXT = {
    en: ['Go to the site', 'Explore more puzzles'], nl: ['Naar de site', 'Ontdek meer puzzels'], de: ['Zur Website', 'Entdecke mehr Rätsel'],
    fr: ['Aller sur le site', 'Découvre plus d’énigmes'], es: ['Ir al sitio', 'Descubre más puzzles'] };
  const st = document.createElement('style'); st.id = 'pz-website-css';
  st.textContent = `#pzSite { position: fixed; z-index: 5; left: 0; top: 0; display: none; flex-direction: column; align-items: flex-start; gap: 10px; }
body.gespeeld #pzSite.zicht { display: flex; }
#pzSite a { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; min-width: 48px; min-height: 48px; padding: 0 16px; background: var(--hs-knop); color: var(--hs-knop-tekst);
  font: 900 16px/1 var(--fnt); letter-spacing: .05em; text-decoration: none; border: 3px solid var(--hs-wit); border-radius: 6px; white-space: nowrap; }
#pzSite a:hover, #pzSite a:focus-visible { background: var(--hs-knop-actief); border-color: var(--hs-ring-actief); outline: none; }
#pzSite .pz-ex { font: 700 14px/1.25 var(--fnt); letter-spacing: .05em; color: var(--hs-accent); text-shadow: 0 1px 3px #000; animation: pz-ex 2.4s ease-in-out infinite; pointer-events: none; }
@keyframes pz-ex { 0%, 100% { opacity: .12; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { #pzSite .pz-ex { animation: none; opacity: 1; } }`;
  document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'pzSite'; d.innerHTML = '<a href="' + SITE + '" target="_blank" rel="noopener"></a><span class="pz-ex"></span>'; document.body.appendChild(d);
  const a = d.querySelector('a'), ex = d.querySelector('.pz-ex');
  /* de plek volgt het logo (dat na Play naar de hoek schuift) en de taal volgt de taalknop */
  const zet = () => { const L = document.getElementById('pzLogo'), t = TXT[document.documentElement.lang] || TXT.en;
    if (a.textContent !== t[0]) { a.textContent = t[0]; ex.textContent = t[1]; }
    if (!L || !document.body.classList.contains('gespeeld')) { d.classList.remove('zicht'); return; }
    const r = L.getBoundingClientRect(); if (!(r.width > 0)) { d.classList.remove('zicht'); return; }
    d.style.left = Math.round(r.left) + 'px'; d.style.top = Math.round(r.bottom + 10) + 'px'; d.classList.add('zicht'); };
  setInterval(zet, 150); addEventListener('resize', zet); zet();
})();
