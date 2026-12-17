# 3D Runner, websiteversie

De websiteversie van het spel (subdomein straks game.3drunner.store). Gebouwd zoals de YouTube-playable: basismodel en algoritmes als git-submodules in `onderdelen/`, het eigen deel in `src/`, de volgorde in `bouw/onderdelen.json`.

- **Bouwen:** `git submodule update --init`, eenmalig `cd bouw && npm install`, dan `python3 bouw/bouw.py`. Dat maakt `uitvoer/doolhof-website.html`.
- **v001:** begonnen als kopie van de YouTube-playable v086, zonder YouTube-SDK en zonder de YouTube-controles. Nieuw is `src/js/website-knop.js`: onder het 3D Runner-logo (linksboven, na Play) de knop Go to the site (naar https://3drunner.store) en daaronder een knipperend, vervagend tekstje Explore more puzzles, in en, nl, de, fr en es.
- **Niet hier:** de kortingscode-versie (`digitaal-3D-doolhof-website-korting-model`).
