# 3D Runner, websiteversie

v008: de knop Instructions toont alle uitleg tot en met het huidige level (vanaf de eerste, met een teller bij meer dan 9 stappen). De websiteversie van het spel (subdomein straks game.3drunner.store). Gebouwd zoals de YouTube-playable: basismodel en algoritmes als git-submodules in `onderdelen/`, het eigen deel in `src/`, de volgorde in `bouw/onderdelen.json`.

- **Bouwen:** `git submodule update --init`, eenmalig `cd bouw && npm install`, dan `python3 bouw/bouw.py`. Dat maakt `uitvoer/doolhof-website.html`.
- **v001:** begonnen als kopie van de YouTube-playable v086, zonder YouTube-SDK en zonder de YouTube-controles. Nieuw is `src/js/website-knop.js`: onder het 3D Runner-logo (linksboven, na Play) de knop Go to the site (naar https://3drunner.store) en daaronder een knipperend, vervagend tekstje Explore more puzzles, in en, nl, de, fr en es.
- **v002/v003:** pijltje (knippert mee) onder Go to the site; linksonder een kleine taalknop (alleen tekst, klapt uit) en daarboven Instructions (alleen de uitlegkaarten van de basisuitleg, zonder demo's; het doolhof blijft zoals het was). Het taalknopje van het spel zelf is hier verborgen. Rechtsboven staan level en stappen als losse tekst, zonder vak (zoals de playable v087).
- **v004:** Go to the site verschijnt vervagend na Play en als het doolhof geladen is; daarna pas de dubbele pijl en de knipperende tekst. Alles blijft staan bij Instructions. Geen onderstreping, behalve bij aanwijzen.
- **v005:** uitlegkaart op een vaste plek met een vaste hoogte; muziek v092 (zonder lofi en new age).
- **v006:** 1-richting en cilinder zo moeilijk mogelijk (zelfde vensters als de playable v089/v090).
- **v010:** rechtsonder een kleine copyrightregel '© 2026 Duncan ten Kate. All rights reserved.' (vertaald in nl, de, fr en es; niet aanklikbaar; staat net boven de knoppen onder de puzzel als hij erop zou vallen). Dezelfde regel staat bovenaan de code (`src/pagina/kop.html`).
- **v011:** de copyrightregel is nu '© 2026 Duncan ten Kate · MIT License' (vertaald), en bovenaan de code 'Copyright (c) 2026 Duncan ten Kate. MIT License', in plaats van All rights reserved (Duncan).
- **v012:** `bouw.py` zet het spel ook in `docs/index.html`, met `docs/CNAME` (game.3drunner.store) en `docs/.nojekyll`. GitHub Pages serveert `main`, map `/docs`. Commit `docs/` mee na elke bouw.
- **v013:** in de licentie (LICENSE, bovenaan de code en de zichtbare regel) staat overal de naam Duncan ten Kate.
- **v014:** onder de copyrightregel in LICENSE en bovenaan de code staat ook "Concept and design: Duncan ten Kate".
- **Online (Actions):** GitHub Pages via `.github/workflows/pages.yml`: bij elke push naar `main` wordt `uitvoer/doolhof-website.html` de `index.html` op https://game.3drunner.store (`CNAME`). Bij one.com staat een DNS-record CNAME `game` → `duncantenkateproductions.github.io`. In de repository-instellingen: Pages, bron 'GitHub Actions', eigen domein `game.3drunner.store`, Enforce HTTPS aan.
- **Niet hier:** de kortingscode-versie (`digitaal-3D-doolhof-website-korting-model`).
