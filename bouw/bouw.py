#!/usr/bin/env python3
# bouw.py — stelt de websiteversie samen uit de onderdelen (git-submodules in onderdelen/) en het eigen deel (src/), in de volgorde van
# bouw/onderdelen.json. Gebruik: git submodule update --init; (cd bouw && npm install); python3 bouw/bouw.py
# Uitvoer: uitvoer/doolhof-website.html (verkleind, zonder ontwikkelbalk) en uitvoer/doolhof-website-bron.html (leesbaar).
# v012: ook docs/index.html (zelfde bestand), docs/CNAME (game.3drunner.store) en docs/.nojekyll voor GitHub Pages (main, map /docs).
# v001: gebaseerd op de YouTube-playable (v086), zonder de YouTube-controles: een website mag een link naar buiten hebben (src/js/website-knop.js).
import json, os, subprocess, sys
HIER = os.path.dirname(os.path.abspath(__file__)); WORTEL = os.path.dirname(HIER)
ond = os.path.join(WORTEL, 'onderdelen')
cfg = json.load(open(os.path.join(HIER, 'onderdelen.json'), encoding='utf-8'))
delen = []
for it in cfg['lijst']:
    if 'tekst' in it: delen.append(it['tekst']); continue
    o = it['onderdeel']; pad = os.path.join(WORTEL, it['bestand']) if o == 'eigen' else os.path.join(ond, o, it['bestand'])
    if not os.path.exists(pad): sys.exit(f'ontbreekt: {pad}  (submodules opgehaald? git submodule update --init)')
    delen.append(open(pad, encoding='utf-8').read())
html = ''.join(delen)
AAN, UIT = 'const PZ_SKIP_KNOP = true;', 'const PZ_SKIP_KNOP = false;'
if html.count(AAN) != 1: sys.exit(f'verwacht precies één keer {AAN} in de bron')
html = html.replace(AAN, UIT)
uit = os.path.join(WORTEL, 'uitvoer'); os.makedirs(uit, exist_ok=True)
bron = os.path.join(uit, 'doolhof-website-bron.html'); open(bron, 'w', encoding='utf-8').write(html)
klein = os.path.join(uit, 'doolhof-website.html')
if subprocess.run(['node', os.path.join(HIER, 'verklein.js'), bron, klein]).returncode: sys.exit('verkleinen mislukt (cd bouw && npm install?)')
t = open(klein, encoding='utf-8').read()
t = t.replace('</head>', '<style id="pz-uitgave">html body #pdev,html body #vspPaneel{display:none!important}</style></head>', 1)
open(klein, 'w', encoding='utf-8').write(t)
print('websiteversie:', klein, len(t.encode('utf-8')), 'bytes; ontwikkelbalk en -panelen uit')
# v012: GitHub Pages serveert main, map /docs, op https://game.3drunner.store
docs = os.path.join(WORTEL, 'docs'); os.makedirs(docs, exist_ok=True)
open(os.path.join(docs, 'index.html'), 'w', encoding='utf-8').write(t)
open(os.path.join(docs, 'CNAME'), 'w', encoding='utf-8').write('game.3drunner.store\n')
open(os.path.join(docs, '.nojekyll'), 'w', encoding='utf-8').write('')
print('GitHub Pages:', os.path.join(docs, 'index.html'))
