// ===== playable v004: levels, uitleg, YouTube Playables =====
// Volgorde: uitleg -> 2x2x2 -> 3x3x3 -> 4x4x4 -> ontgrendeld: eenrichting (uitleg) -> 2x2x2, 3x3x3, 4x4x4 met eenrichting
//           -> ontgrendeld: rollende cilinder (uitleg) -> 2x2x2, 3x3x3, 4x4x4 met cilinder -> klaar. (Functies nog niet gecombineerd.)
// Elke overgang zoals 'Nieuw' in de website: doolhof schuift omhoog weg -> Laden... -> nieuw doolhof valt in, dan bal, dan finish.
(() => {
  /* ---------- YouTube Playables SDK (lokaal afwezig: alles bewaakt) ---------- */
  const YT = (typeof ytgame !== 'undefined') ? ytgame : null, IN_YT = !!(YT && YT.IN_PLAYABLES_ENV);
  const yt = (f, ...a) => { try { return f && f(...a); } catch (e) { console.warn('ytgame', e); } };
  self.PZ_YT = IN_YT; if (IN_YT) document.documentElement.classList.add('pz-yt');
  window.PZ_IN_YT = IN_YT;
  window.PZ_KNOPPEN_BLIJVEN = true;   /* v043: de knoppen onder de puzzel schuiven één keer in en blijven daarna staan (ook in de uitleg en tussen de levels), tot het einde */
  const PZ_SKIP_KNOP = true;   /* TIJDELIJK: ontwikkelbalk linksboven (v021: levelmenu, Oplossen, Opnieuw, levens, timer-schuif; was 'Skip level'). Vóór publicatie op false. */

  /* ---------- volgorde ---------- */
  /* v083 (Duncan): de kortste oplossing loopt per level op, een duidelijke hiërarchie. k = [van, tot] zetten. Binnen een functie heeft 3×3×3 er minder
     dan 4×4×4, en elk 3×3×3-level (en elk 4×4×4-level) heeft er meer dan dat van de functie ervoor; het laatste level 60-65, level 12 minstens 45.
     De vaste lijsten van de algoritmes zijn met dezelfde vensters gekozen; de standaard-doolhoven worden gemaakt tot de kortste oplossing in het venster valt. */
  /* v089/v090 (Duncan, 17 dec 2026): 1-richting en cilinder zo moeilijk mogelijk: 1-richting 3×3×3 29-31 en 4×4×4 54-56, cilinder 3×3×3 24-26 en 4×4×4 44-46 (telkens het doel min 1 tot plus 1) */
  const REEKS = [{ uitleg: 'basis' }, { n: 2, k: [5, 5] }, { n: 3, k: [9, 11] }, { n: 4, k: [13, 17] },
    { uitleg: 'een' }, { n: 2, een: true, k: [6, 8] }, { n: 3, een: true, k: [29, 31] }, { n: 4, een: true, k: [54, 56] },
    { uitleg: 'cil' }, { n: 3, cil: true, k: [24, 26] }, { n: 4, cil: true, k: [44, 46] },   /* v031/v032: cilinder 3×3×3 daarna 4×4×4 (5×5×5 te moeilijk, lijst blijft in de algoritme-repo) */
    { n: 3, een: true, cil: true, k: [20, 26] }, { n: 4, een: true, cil: true, k: [37, 44] },   /* zelfde behandeling: combo 3×3×3 en 4×4×4 (5×5×5 weg; 3×3×3-combo als die te maken is, anders alleen 4 — zie VOORTGANG) */
    { uitleg: 'blok' }, { n: 3, blok: true, k: [27, 31] }, { n: 4, blok: true, k: [45, 58] },   /* v007: schuifblokken; v022: beginnen op 3x3x3 */
    { uitleg: 'knop' }, { n: 3, knop: true, k: [32, 40] }, { n: 4, knop: true, k: [60, 65] }, { einde: true }];   /* v022: blokken met nummerknoppen */
  const levelNr = i => REEKS.slice(0, i + 1).filter(s => s.n).length;   // 1, 2, 3...
  /* v082 (Duncan): na elk level en bij Nieuw een ander muziekje (muziekmaker van het basismodel). Het oude vaagt uit zodra de overgang begint; het nieuwe
     begint pas als het nieuwe doolhof geland is. Hoe verder in het spel, hoe spannender (spanning 0 bij level 1, 1 bij het laatste level); de uitleg rustig. */
  const AANTAL_LV = REEKS.filter(s => s.n).length; window.PZ_MUZIEK_ZELF = true;
  const muziekNa = (id, sp, rustig) => setTimeout(() => { if (id === naarId && window.PZ_MUZIEK_NIEUW) PZ_MUZIEK_NIEUW({ spanning: sp, rustig }); }, 350);
  window.PZ_REEKS = REEKS;

  /* ---------- teksten ---------- */
  const TT = {
    en: { laad: 'Loading', volg: 'Next', skip: 'Skip', terug: 'Back', start: 'Start', lv: 'Level', uitleg: 'Instructions' /* v018 */, klaar: 'Level {n} complete!', verder: 'Next level',
      eind: 'Congratulations!', eind2: 'You solved all levels.', weer: 'Play again', ontg: 'New difficulty unlocked', een: 'One-way squares', cil: 'Rolling cylinder', blok: 'Sliding blocks', knop: 'Number buttons',
      nieuw: 'New', tijdL: 'Time', stapL: 'Steps', besteL: 'Best', besteH: 'Your best', lagen: 'See all layers', lagen1: 'Minimize to one layer', laag: 'Layer {n}', kop1: 'THE GAME', kop2: 'Navigate the ball to the finish.',   /* v076 (Duncan) */
      b: [['Move the ball', 'Roll the ball with the arrow buttons or the arrow keys.', 'Arrow keys ← ↑ → ↓'],
          ['Up and down', 'Where there is an opening, the triangles take the ball to another floor.', 'Shift + ↑ / ↓'],
          ['Rotate', 'Turn the maze a quarter turn to look behind the walls.', 'Ctrl + ← / →'],
          ['3D or floor plan', 'Switch between the 3D view and the floor plan. In the floor plan you can also see all layers at once.', ''],
          ['White arrows', 'In the floor plan, white arrows show where you can go up or down. Tap one and the ball rolls there.', ''],
          ['Tap to go', 'Tap or click a square and the ball rolls there by itself.', ''],
          ['New', 'Stuck? New builds a new maze for this level. Your steps and time keep counting.', ''],   /* v035: was Solve */
          ['Steps', 'Your steps are counted at the top right. At the end you see your time and steps. Fewer steps is better.', ''],   /* v035: was Levens */
          ['Reach the finish', 'Roll the ball to the green finish to complete the level.', '']],
      e: [['One-way squares', 'On striped squares you can only go the way the arrows move. Against them is blocked.', ''],
          ['Switch tiles', 'Land on a ⇄ tile to reverse the one-way squares that run the same way as its arrows. Crosswise ones stay as they are. The tile turns grey: it works again after you use another switch tile.', ''],   /* v037: grijs wisselvak */
          ['Think ahead', 'Every switch tile is there for a reason. Plan your route to the finish.', '']],
      c: [['Rolling cylinder', 'The cylinder only rolls along the green arrows. Along the red crossed arrows it is blocked.', ''],
          ['Turn tiles', 'Land on a red turn tile to turn a quarter. The tile turns grey: it works again after you use another turn tile.', ''],   /* v030 */
          ['Find the route', 'Up and down always work. Use the turn tiles to reach the finish.', '']],
      q: [['Number buttons', 'Push a magenta block onto an orange button. Only a block can press it.', ''],
          ['Orange doors', 'An orange wall or covered hole with the same number opens while the block stays on the button. Move the block away and it closes again.', ''],
          ['Plan ahead', 'Which block goes on which button, and when? Find the way to the finish.', '']],   /* v022 */
      k: [['Magenta blocks', 'Magenta blocks are in the way. Roll against one to push it a square, if there is room behind it.', ''],   /* v018: gele blokken; v019: geel vak met gat, magenta schuifvak; v024: magenta blokken */
          ['Push tiles', 'Land on a tile with a magenta square and an arrow: all magenta blocks slide that way until they hit something.', ''],
          ['Round holes', 'A yellow tile has a round hole. Only the ball fits through; blocks slide right over it. You can never get stuck.', '']] },
    nl: { laad: 'Laden', volg: 'Volgende', skip: 'Overslaan', terug: 'Terug', start: 'Start', lv: 'Level', uitleg: 'Instructies' /* v018 */, klaar: 'Level {n} gehaald!', verder: 'Volgend level',
      eind: 'Gefeliciteerd!', eind2: 'Je hebt alle levels opgelost.', weer: 'Opnieuw spelen', ontg: 'Nieuwe moeilijkheidsgraad ontgrendeld', een: 'Eenrichtingsvakken', cil: 'Rollende cilinder', blok: 'Schuifblokken', knop: 'Nummerknoppen',
      nieuw: 'Nieuw', tijdL: 'Tijd', stapL: 'Stappen', besteL: 'Beste', besteH: 'Jouw beste', lagen: 'Alle lagen tonen', lagen1: 'Eén laag tonen', laag: 'Laag {n}', kop1: 'HET SPEL', kop2: 'Navigeer de bal naar de finish.',
      b: [['Bal bewegen', 'Rol de bal met de pijlknoppen of de pijltjestoetsen.', 'Pijltjestoetsen ← ↑ → ↓'],
          ['Omhoog en omlaag', 'Waar een opening is, brengen de driehoeken de bal naar een andere verdieping.', 'Shift + ↑ / ↓'],
          ['Draaien', 'Draai het doolhof een kwartslag om achter de muren te kijken.', 'Ctrl + ← / →'],
          ['3D of plattegrond', 'Wissel tussen de 3D-weergave en de plattegrond. In de plattegrond kun je ook alle lagen tegelijk zien.', ''],
          ['Witte pijltjes', 'In de plattegrond laten witte pijltjes zien waar je omhoog of omlaag kunt. Tik erop en de bal rolt erheen.', ''],
          ['Tik om te gaan', 'Tik of klik op een vak en de bal rolt er vanzelf heen.', ''],
          ['Nieuw', 'Kom je er niet uit? Met Nieuw maak je een nieuw doolhof voor dit level. Je stappen en tijd lopen door.', ''],   /* v035: was Solve */
          ['Stappen', 'Rechtsboven tellen je stappen. Aan het einde zie je je tijd en je stappen. Hoe minder stappen, hoe beter.', ''],   /* v035: was Levens */
          ['Naar de finish', 'Rol de bal naar de groene finish om het level te halen.', '']],
      e: [['Eenrichtingsvakken', 'Over gestreepte vakken kun je alleen mee met de pijlen. Ertegenin kan niet.', ''],
          ['Wisselvakken', 'Land op een ⇄-vak om de eenrichtingsvakken om te keren die dezelfde kant op lopen als zijn pijltjes. Die er dwars op staan, blijven zoals ze zijn. Het vak wordt grijs: het werkt pas weer als je een ander wisselvak hebt gebruikt.', ''],
          ['Denk vooruit', 'Elk wisselvak ligt er met een reden. Plan je route naar de finish.', '']],
      c: [['Rollende cilinder', 'De cilinder rolt alleen langs de groene pijlen. Langs de rode pijlen met kruisje kan hij niet.', ''],
          ['Draaivakken', 'Land op een rood draaivak om een kwartslag te draaien. Het vak wordt grijs: het werkt pas weer als je een ander draaivak hebt gebruikt.', ''],
          ['Zoek de route', 'Omhoog en omlaag gaat altijd. Gebruik de draaivakken om bij de finish te komen.', '']],
      q: [['Nummerknoppen', 'Duw een magenta blok op een oranje knop. Alleen een blok kan hem indrukken.', ''],
          ['Oranje deuren', 'Een oranje muur of afgedekt gat met hetzelfde nummer gaat open zolang het blok op de knop staat. Schuif je het blok eraf, dan gaat hij weer dicht.', ''],
          ['Denk vooruit', 'Welk blok moet op welke knop, en wanneer? Zoek de weg naar de finish.', '']],   /* v022 */
      k: [['Magenta blokken', 'Magenta blokken staan in de weg. Rol ertegenaan om er één een vak op te schuiven, als er plaats achter is.', ''],
          ['Schuifvakken', 'Land op een vak met een magenta vierkant en een pijl: alle magenta blokken glijden die kant op tot ze ergens tegenaan stoten.', ''],
          ['Ronde gaten', 'Een geel vak heeft een rond gat. Alleen de bal past erdoor; blokken glijden eroverheen. Vastlopen kan nooit.', '']] },
    de: { laad: 'Laden', volg: 'Weiter', skip: 'Überspringen', terug: 'Zurück', start: 'Start', lv: 'Level', uitleg: 'Anleitung' /* v018 */, klaar: 'Level {n} geschafft!', verder: 'Nächstes Level',
      eind: 'Glückwunsch!', eind2: 'Du hast alle Level gelöst.', weer: 'Nochmal spielen', ontg: 'Neuer Schwierigkeitsgrad freigeschaltet', een: 'Einbahnfelder', cil: 'Rollender Zylinder', blok: 'Schiebeblöcke', knop: 'Nummerknöpfe',
      nieuw: 'Neu', tijdL: 'Zeit', stapL: 'Schritte', besteL: 'Bestwert', besteH: 'Dein Bestwert', lagen: 'Alle Ebenen zeigen', lagen1: 'Nur eine Ebene', laag: 'Ebene {n}', kop1: 'DAS SPIEL', kop2: 'Steuere die Kugel ins Ziel.',
      b: [['Kugel bewegen', 'Rolle die Kugel mit den Pfeilknöpfen oder den Pfeiltasten.', 'Pfeiltasten ← ↑ → ↓'],
          ['Hoch und runter', 'Wo es eine Öffnung gibt, bringen die Dreiecke die Kugel in ein anderes Stockwerk.', 'Umschalt + ↑ / ↓'],
          ['Drehen', 'Drehe das Labyrinth um eine Vierteldrehung, um hinter die Wände zu schauen.', 'Strg + ← / →'],
          ['3D oder Grundriss', 'Wechsle zwischen der 3D-Ansicht und dem Grundriss. Im Grundriss siehst du auch alle Ebenen auf einmal.', ''],
          ['Weiße Pfeile', 'Im Grundriss zeigen weiße Pfeile, wo es nach oben oder unten geht. Tippe darauf und die Kugel rollt dorthin.', ''],
          ['Tippen und los', 'Tippe oder klicke auf ein Feld und die Kugel rollt von selbst dorthin.', ''],
          ['Neu', 'Kommst du nicht weiter? Mit Neu entsteht ein neues Labyrinth für dieses Level. Schritte und Zeit zählen weiter.', ''],   /* v035: was Solve */
          ['Schritte', 'Oben rechts werden deine Schritte gezählt. Am Ende siehst du Zeit und Schritte. Weniger Schritte sind besser.', ''],   /* v035: was Levens */
          ['Ab ins Ziel', 'Rolle die Kugel ins grüne Ziel, um das Level zu schaffen.', '']],
      e: [['Einbahnfelder', 'Über gestreifte Felder geht es nur in Pfeilrichtung. Dagegen ist gesperrt.', ''],
          ['Wechselfelder', 'Lande auf einem ⇄-Feld, um die Einbahnfelder umzudrehen, die in Richtung seiner Pfeile verlaufen. Quer dazu bleibt alles, wie es ist. Das Feld wird grau: Es geht erst wieder, wenn du ein anderes Wechselfeld benutzt hast.', ''],
          ['Plane voraus', 'Jedes Wechselfeld hat einen Grund. Plane deinen Weg ins Ziel.', '']],
      c: [['Rollender Zylinder', 'Der Zylinder rollt nur in Richtung der grünen Pfeile. Bei den roten, durchgestrichenen Pfeilen ist er blockiert.', ''],
          ['Drehfelder', 'Lande auf einem roten Drehfeld für eine Vierteldrehung. Das Feld wird grau: Es geht erst wieder, wenn du ein anderes Drehfeld benutzt hast.', ''],
          ['Finde den Weg', 'Hoch und runter geht immer. Nutze die Drehfelder, um ins Ziel zu kommen.', '']],
      q: [['Nummerknöpfe', 'Schiebe einen magentafarbenen Block auf einen orangen Knopf. Nur ein Block kann ihn drücken.', ''],
          ['Orange Türen', 'Eine orange Wand oder ein abgedecktes Loch mit derselben Nummer öffnet sich, solange der Block auf dem Knopf steht. Schiebst du ihn weg, schließt sie sich wieder.', ''],
          ['Plane voraus', 'Welcher Block muss auf welchen Knopf, und wann? Finde den Weg zum Ziel.', '']],   /* v022 */
      k: [['Magentafarbene Blöcke', 'Magentafarbene Blöcke stehen im Weg. Roll dagegen, um einen ein Feld weiterzuschieben, wenn dahinter Platz ist.', ''],
          ['Schiebefelder', 'Lande auf einem Feld mit magentafarbenem Quadrat und Pfeil: Alle magentafarbenen Blöcke gleiten in diese Richtung, bis sie anstoßen.', ''],
          ['Runde Löcher', 'Ein gelbes Feld hat ein rundes Loch. Nur die Kugel passt hindurch; Blöcke gleiten darüber. Feststecken kannst du nie.', '']] },
    fr: { laad: 'Chargement', volg: 'Suivant', skip: 'Passer', terug: 'Retour', start: 'Jouer', lv: 'Niveau', uitleg: 'Instructions' /* v018 */, klaar: 'Niveau {n} réussi !', verder: 'Niveau suivant',
      eind: 'Bravo !', eind2: 'Tu as résolu tous les niveaux.', weer: 'Rejouer', ontg: 'Nouvelle difficulté débloquée', een: 'Cases à sens unique', cil: 'Cylindre roulant', blok: 'Blocs glissants', knop: 'Boutons numérotés',
      nieuw: 'Nouveau', tijdL: 'Temps', stapL: 'Coups', besteL: 'Record', besteH: 'Ton record', lagen: 'Voir toutes les couches', lagen1: 'Une seule couche', laag: 'Couche {n}', kop1: 'LE JEU', kop2: 'Guide la balle jusqu’à l’arrivée.',
      b: [['Déplacer la bille', 'Fais rouler la bille avec les boutons fléchés ou les touches fléchées.', 'Touches ← ↑ → ↓'],
          ['Monter et descendre', 'Là où il y a une ouverture, les triangles emmènent la bille à un autre étage.', 'Maj + ↑ / ↓'],
          ['Tourner', 'Tourne le labyrinthe d’un quart de tour pour voir derrière les murs.', 'Ctrl + ← / →'],
          ['3D ou plan', 'Passe de la vue 3D au plan. Dans le plan, tu peux aussi voir toutes les couches à la fois.', ''],
          ['Flèches blanches', 'Sur le plan, les flèches blanches montrent où monter ou descendre. Touche-en une et la bille y roule.', ''],
          ['Touche pour aller', 'Touche ou clique une case et la bille y roule toute seule.', ''],
          ['Nouveau', 'Bloqué ? Avec Nouveau, un nouveau labyrinthe est créé pour ce niveau. Tes coups et ton temps continuent de compter.', ''],   /* v035: was Solve */
          ['Coups', 'Tes coups sont comptés en haut à droite. À la fin, tu vois ton temps et tes coups. Moins de coups, c’est mieux.', ''],   /* v035: was Levens */
          ['Jusqu’à l’arrivée', 'Amène la bille jusqu’à l’arrivée verte pour réussir le niveau.', '']],
      e: [['Cases à sens unique', 'Sur les cases rayées, tu ne peux avancer que dans le sens des flèches. À contresens, c’est bloqué.', ''],
          ['Cases d’inversion', 'Arrête-toi sur une case ⇄ pour inverser les cases à sens unique orientées comme ses flèches. Celles en travers ne changent pas. La case devient grise : elle ne marche de nouveau qu’après avoir utilisé une autre case d’inversion.', ''],
          ['Anticipe', 'Chaque case d’inversion a sa raison d’être. Prévois ton chemin jusqu’à l’arrivée.', '']],
      c: [['Cylindre roulant', 'Le cylindre ne roule que dans le sens des flèches vertes. Dans celui des flèches rouges barrées, c’est bloqué.', ''],
          ['Cases de rotation', 'Arrête-toi sur une case rouge pour tourner d’un quart. La case devient grise : elle remarche après avoir utilisé une autre case de rotation.', ''],
          ['Trouve le chemin', 'Monter et descendre marche toujours. Utilise les cases de rotation pour atteindre l’arrivée.', '']],
      q: [['Boutons numérotés', 'Pousse un bloc magenta sur un bouton orange. Seul un bloc peut l’enfoncer.', ''],
          ['Portes orange', 'Un mur orange ou un trou couvert avec le même numéro s’ouvre tant que le bloc reste sur le bouton. Retire le bloc et il se referme.', ''],
          ['Anticipe', 'Quel bloc va sur quel bouton, et quand ? Trouve le chemin jusqu’à l’arrivée.', '']],   /* v022 */
      k: [['Blocs magenta', 'Les blocs magenta barrent le chemin. Roule contre l’un d’eux pour le pousser d’une case, s’il y a de la place derrière.', ''],
          ['Cases de poussée', 'Arrête-toi sur une case avec un carré magenta et une flèche : tous les blocs magenta glissent dans ce sens jusqu’à heurter un obstacle.', ''],
          ['Trous ronds', 'Une case jaune a un trou rond. Seule la bille passe à travers ; les blocs glissent par-dessus. Impossible de rester coincé.', '']] },
    es: { laad: 'Cargando', volg: 'Siguiente', skip: 'Saltar', terug: 'Atrás', start: 'Empezar', lv: 'Nivel', uitleg: 'Instrucciones' /* v018 */, klaar: '¡Nivel {n} superado!', verder: 'Siguiente nivel',
      eind: '¡Enhorabuena!', eind2: 'Has resuelto todos los niveles.', weer: 'Jugar de nuevo', ontg: 'Nueva dificultad desbloqueada', een: 'Casillas de sentido único', cil: 'Cilindro rodante', blok: 'Bloques deslizantes', knop: 'Botones numerados',
      nieuw: 'Nuevo', tijdL: 'Tiempo', stapL: 'Pasos', besteL: 'Mejor', besteH: 'Tu mejor', lagen: 'Ver todas las capas', lagen1: 'Solo una capa', laag: 'Capa {n}', kop1: 'EL JUEGO', kop2: 'Lleva la bola hasta la meta.',
      b: [['Mover la bola', 'Haz rodar la bola con los botones de flecha o las teclas de flecha.', 'Teclas ← ↑ → ↓'],
          ['Subir y bajar', 'Donde hay una abertura, los triángulos llevan la bola a otro piso.', 'Mayús + ↑ / ↓'],
          ['Girar', 'Gira el laberinto un cuarto de vuelta para ver detrás de las paredes.', 'Ctrl + ← / →'],
          ['3D o plano', 'Cambia entre la vista 3D y el plano. En el plano también puedes ver todas las capas a la vez.', ''],
          ['Flechas blancas', 'En el plano, las flechas blancas indican dónde subir o bajar. Toca una y la bola rueda hasta allí.', ''],
          ['Toca para ir', 'Toca o haz clic en una casilla y la bola rueda hasta allí sola.', ''],
          ['Nuevo', '¿Atascado? Con Nuevo se crea un laberinto nuevo para este nivel. Tus pasos y tu tiempo siguen contando.', ''],   /* v035: was Solve */
          ['Pasos', 'Tus pasos se cuentan arriba a la derecha. Al final ves tu tiempo y tus pasos. Cuantos menos pasos, mejor.', ''],   /* v035: was Levens */
          ['Llega a la meta', 'Lleva la bola hasta la meta verde para superar el nivel.', '']],
      e: [['Casillas de sentido único', 'Sobre las casillas rayadas solo puedes ir en el sentido de las flechas. En contra está bloqueado.', ''],
          ['Casillas de cambio', 'Para en una casilla ⇄ para invertir las casillas de sentido único que van en la dirección de sus flechas. Las que van de través no cambian. La casilla se vuelve gris: solo funciona de nuevo cuando uses otra casilla de cambio.', ''],
          ['Piensa antes', 'Cada casilla de cambio está ahí por algo. Planea tu ruta hasta la meta.', '']],
      c: [['Cilindro rodante', 'El cilindro solo rueda en el sentido de las flechas verdes. En el de las flechas rojas tachadas está bloqueado.', ''],
          ['Casillas de giro', 'Para en una casilla roja para girar un cuarto. La casilla se pone gris: vuelve a funcionar cuando uses otra casilla de giro.', ''],
          ['Encuentra la ruta', 'Subir y bajar siempre funciona. Usa las casillas de giro para llegar a la meta.', '']],
      q: [['Botones numerados', 'Empuja un bloque magenta sobre un botón naranja. Solo un bloque puede pulsarlo.', ''],
          ['Puertas naranjas', 'Una pared naranja o un agujero tapado con el mismo número se abre mientras el bloque siga en el botón. Si quitas el bloque, se vuelve a cerrar.', ''],
          ['Piensa antes', '¿Qué bloque va en qué botón, y cuándo? Encuentra el camino a la meta.', '']],   /* v022 */
      k: [['Bloques magenta', 'Los bloques magenta estorban. Rueda contra uno para empujarlo una casilla, si hay sitio detrás.', ''],
          ['Casillas de empuje', 'Para en una casilla con un cuadrado magenta y una flecha: todos los bloques magenta se deslizan hacia allí hasta chocar con algo.', ''],
          ['Agujeros redondos', 'Una casilla amarilla tiene un agujero redondo. Solo la bola cabe por él; los bloques se deslizan por encima. Nunca te quedarás atascado.', '']] } };
  let taal = 'en';
  const T = () => TT[taal] || TT.en;
  for (const k of Object.keys(TT)) if (window.PZ_TEKST && PZ_TEKST[k]) PZ_TEKST[k].laadWoord = TT[k].laad;
  if (window.PZ_TEKST && PZ_TEKST.en) PZ_TEKST.en.laadWoord = TT.en.laad;

  /* ---------- geluid: zit in het basismodel (geluid.js: PZ_GELUID, PZ_YT_AUDIO, PZ_GELUID_PAUZE); geen knop die alles dempt (Playables: dat doet YouTube zelf).
     v031: wel de geluidsknop van het basismodel, waarmee muziek en effecten los aan of uit kunnen (dat mag); de keuze wordt bewaard in stand.geluid. v081: de knop zet alleen de muziek aan of uit, de effecten klinken altijd ---------- */

  /* ---------- opslag: alleen via ytgame.game.saveData (lokaal: niets bewaard, elke start = volledige volgorde) ---------- */
  let stand = { v: 4, stap: 0, best: 0, gezien: {} }, geladen = false;   /* v035: geen levens meer; stand.sc (stappen, ms) en stand.beste komen erbij */
  const bewaar = () => { if (!IN_YT || !geladen) return; yt(() => YT.game.saveData(JSON.stringify(stand)).catch(() => {})); };
  const laad = async () => { if (!IN_YT) { geladen = true; return; }
    try { const s = await YT.game.loadData(); if (s) { const o = JSON.parse(s); if (o && typeof o === 'object' && o.v === 4) stand = Object.assign(stand, o); } geladen = true; } catch (_) { geladen = false; } };   /* v004: andere volgorde dan v003: oude stand niet gebruiken */

  /* ---------- ingebakken doolhoven ---------- */
  const decode = pzDecode;   /* v017: zit in het basismodel (laden-en-overgang.js) */
  const BAK = {
    show: { n: 5, code: '53456444507444614440544444666442212606441043444414422446646604420721064054415542105666654646564454442201021000100000120010000', start: [0, 0, 4], exit: [3, 4, 0], rot: 0 },
    basis: { n: 3, code: '310262410316102110130212110', start: [0, 0, 2], exit: [2, 2, 0] },
    // v004: baan over een heel vak (1,0,2), wijst eerst terug; wisselvak aan het eind van het zijpad (0,2,2): pad in, wisselen, er weer uit
    // v007: wisselvak langs x keert alleen de x-baan om; de y-baan (2,1,2) erna blijft zoals hij is (gen/tut-een-v007.js: oplosbaar, nergens vastlopen)
    een: { n: 3, code: '312210510312342010312222010', start: [0, 0, 2], exit: [2, 2, 0], een: { paden: [{ cells: [[1, 0, 2]], as: 0, r: -1 }, { cells: [[2, 1, 2]], as: 1, r: 1 }], wissels: [[0, 2, 2]], wisAs: [0] } },
    // v004: cilinder rolt eerst langs x; draaivakken (2,0,2) en (2,2,1)
    // v007: nieuw: elke doorgang bruikbaar en elk vak bereikbaar (gen6/cilbak.js); rolt eerst langs x, draaivak (2,0,2) voor de uitleg, finish via omlaag en omhoog
    /* v030: grijze draaivakken: nieuw uitlegdoolhof (cilinder-repository, generator/cilgen.js met een vaste bovenste verdieping; nagerekend: oplosbaar, nergens vastlopen,
       elk vak bereikbaar, elke doorgang bruikbaar). Start rolt langs x: +x +x naar draaivak (2,0,2), +y +y naar draaivak (2,2,2), -x, twee keer omlaag, +x = finish (8 zetten). */
    cil: { n: 3, code: '452750150712246140312102110', start: [0, 0, 2], exit: [2, 2, 0], cil: { draai: [[2, 0, 0], [2, 1, 0], [0, 2, 0], [2, 0, 1], [0, 2, 1], [2, 0, 2], [0, 1, 2], [2, 2, 2]], o0: 0 } },
    // v007: grijs blok in de gang vanaf de start, schuifvak naar +y in het zijpad, rond gat (2,1,2) waar het blok overheen glijdt (gen7/tut-blok.js: nergens vastlopen)
    blok: { n: 3, code: '312210510310334010312222100', start: [0, 0, 2], exit: [2, 2, 0], blok: { blokken: [[1, 0, 2]], tegels: [[0, 1, 2, 3]] } },
    // v022: nummerknop (1,2,2); het blok (1,1,2) gaat erop als de bal vanaf (1,0,2) duwt. Dan gaan muur 1 tussen (1,1,2) en (2,1,2) en het afgedekte gat 1 in (2,1,2) open.
    // Nagerekend: oplosbaar, nergens vastlopen, kortste oplossing 6 zetten (+x, +y duwen, +x, omlaag, +y, omlaag).
    knop: { n: 3, code: '310210114310316100330232000', start: [0, 0, 2], exit: [2, 2, 0], blok: { blokken: [[1, 1, 2]], tegels: [], knoppen: [[1, 2, 2, 1]], deuren: [[1, 1, 2, 1, 1], [2, 1, 2, 5, 1]] } } };
  /* v007: schuifblok-levels: vaste lijst per maat (gen7/blokgen.js: elk level over alle toestanden nagerekend: oplosbaar, nergens vastlopen,
     elk schuifvak en elk blok doet ertoe). Per level: [code, start, finish, blokken (xyz...), schuifvakken (xyzd...), kortste oplossing] */
  /* v083: kies uit een vaste lijst een level waarvan de kortste oplossing (plek i) in het venster k ligt; staat er geen in, dan een van de levels die er
     het dichtst bij zitten (de lijsten zijn met dezelfde vensters gekozen, dus dat gebeurt alleen als een lijst en REEKS uit elkaar lopen) */
  const naast = (v, k) => k ? Math.max(0, k[0] - v, v - k[1]) : 0;
  const uitLijst = (L, k, i) => { const m = Math.min(...L.map(e => naast(e[i], k))), A = L.filter(e => naast(e[i], k) === m); return { L: A, e: A[Math.floor(Math.random() * A.length)] }; };
  const BLOKPOOL = window.PZ_BLOKPOOL;   // levellijst uit het blokken-algoritme (blokken-levels.js)
  const blokLevel = (n, k) => { const { L, e } = uitLijst(BLOKPOOL[n], k, 5), dg = t => [...t].map(Number), groep = (t, k) => { const a = dg(t), u = []; for (let i = 0; i < a.length; i += k) u.push(a.slice(i, i + k)); return u; };
    return { n, code: e[0], passages: decode(n, e[0]), start: dg(e[1]), exit: dg(e[2]), blok: { blokken: groep(e[3], 3), tegels: groep(e[4], 4) }, info: { kortst: e[5], keuze: L.length } }; };

  /* v022: blokken met nummerknoppen: vaste lijst per maat (knop-levels.js uit blokken-met-knop). Per level: [code, start, finish, blokken (xyz...), schuifvakken (xyzd...), knoppen (xyzn...), deuren (xyzdn...), kortste oplossing] */
  const KNOPPOOL = window.PZ_KNOPPOOL;
  const knopLevel = (n, k) => { const { L, e } = uitLijst(KNOPPOOL[n], k, 7), dg = t => [...t].map(Number), groep = (t, k) => { const a = dg(t), u = []; for (let i = 0; i < a.length; i += k) u.push(a.slice(i, i + k)); return u; };
    return { n, code: e[0], passages: decode(n, e[0]), start: dg(e[1]), exit: dg(e[2]), blok: { blokken: groep(e[3], 3), tegels: groep(e[4], 4), knoppen: groep(e[5], 4), deuren: groep(e[6], 5) }, info: { kortst: e[7], keuze: L.length } }; };

  /* v030: cilinder met grijze draaivakken: vaste lijst per maat (cilinder-levels.js uit de cilinder-repository). Per level: [code, start, finish,
     rolas bij de start, draaivakken (xyz...), kortste oplossing] */
  const CILPOOL = window.PZ_CILPOOL;
  const cilLevel = (n, k) => { const { L, e } = uitLijst(CILPOOL[n], k, 5), dg = t => [...t].map(Number), groep = (t, k) => { const a = dg(t), u = []; for (let i = 0; i < a.length; i += k) u.push(a.slice(i, i + k)); return u; }, exit = dg(e[2]);
    return { n, code: e[0], passages: decode(n, e[0]), start: dg(e[1]), exit, rot: pzRotVoor(n, exit), cil: { draai: groep(e[4], 3), o0: e[3] }, info: { kortst: e[5], keuze: L.length } }; };

  /* v023: 1-richting + cilinder: vaste lijst (een-cil-levels.js uit de repository 1-richting-cilinder; v045: 3×3×3 en 4×4×4, met de 1-richtingregels van v044).
     Per level: [code, start, finish, rolas bij de start, draaivakken (xyz...), banen (vakken xyz, as, richting + of -; gescheiden door spaties),
     wisselvakken (xyz + as), kortste oplossing, minste wissels/draaien] */
  const EENCILPOOL = window.PZ_EENCILPOOL;
  const eenCilLevel = (n, k) => { const { L, e } = uitLijst(EENCILPOOL[n], k, 7), dg = t => [...t].map(Number), groep = (t, k) => { const a = dg(t), u = []; for (let i = 0; i < a.length; i += k) u.push(a.slice(i, i + k)); return u; };
    const paden = e[5] ? e[5].split(' ').map(t => ({ cells: groep(t.slice(0, -2), 3), as: +t[t.length - 2], r: t[t.length - 1] === '+' ? 1 : -1 })) : [], w = groep(e[6], 4), exit = dg(e[2]);
    return { n, code: e[0], passages: decode(n, e[0]), start: dg(e[1]), exit, rot: pzRotVoor(n, exit), een: { paden, wissels: w.map(q => q.slice(0, 3)), wisAs: w.map(q => q[3]) },
      cil: { draai: groep(e[4], 3), o0: e[3] }, info: { kortst: e[7], minW: e[8], keuze: L.length } }; };   /* v045: de lijst heeft ook het minste aantal wissels/draaien */

  /* v044: 1-richting: vaste lijst (een-levels.js uit de repository 1-richting-verkeer): elk doodlopend pad een wisselvak, zoveel mogelijk 1-richtingsvakken,
     niet verklappen. Per level: [code, start, finish, 1-richtingsvakken (xyz, as, + of -; gescheiden door spaties), wisselvakken (xyz + as), kortste oplossing, minste wissels] */
  const EENPOOL = window.PZ_EENPOOL;
  const eenLevel = (n, k) => { const { L, e } = uitLijst(EENPOOL[n], k, 5), dg = t => [...t].map(Number), groep = (t, k) => { const a = dg(t), u = []; for (let i = 0; i < a.length; i += k) u.push(a.slice(i, i + k)); return u; };
    const paden = e[3] ? e[3].split(' ').map(t => ({ cells: groep(t.slice(0, -2), 3), as: +t[t.length - 2], r: t[t.length - 1] === '+' ? 1 : -1 })) : [], w = groep(e[4], 4), exit = dg(e[2]);
    return { n, code: e[0], passages: decode(n, e[0]), start: dg(e[1]), exit, rot: pzRotVoor(n, exit), een: { paden, wissels: w.map(q => q.slice(0, 3)), wisAs: w.map(q => q[3]) }, info: { kortst: e[5], minW: e[6], keuze: L.length } }; };

  /* ---------- doolhof neerzetten (vóór het invallen) ---------- */
  const laadDoolhof = pzLaadDoolhof;   /* v017: zit in het basismodel (laden-en-overgang.js) */
  PZ_LAAD_HAAK.push(() => { winGemeld = false; });   // na het laden: winst weer melden
  const sig = (p, st, ex) => [...p].sort().join('|') + '#' + st.join() + '#' + ex.join();
  const maakLevel1 = s => {
    if (s.blok) return blokLevel(s.n, s.k);   /* v007; v083: met het venster van de kortste oplossing */
    if (s.knop) return knopLevel(s.n, s.k);   /* v022 */
    if (s.een && s.cil) return eenCilLevel(s.n, s.k);   /* v023 */
    if (s.cil) return cilLevel(s.n, s.k);   /* v030: uit de vaste lijst (met grijze draaivakken is live maken te zwaar) */
    if (s.een && EENPOOL && EENPOOL[s.n] && EENPOOL[s.n].length) return eenLevel(s.n, s.k);   /* v044: uit de vaste lijst */
    if (s.een) { const f = pzMaakEenLevel, t0 = performance.now(); let d = f(s.n, Math.random, 2500); if (!d) d = f(s.n, Math.random, 6000);
      if (d) { d.info = Object.assign(d.info || {}, { ms: Math.round(performance.now() - t0) }); return d; } }
    /* v083: standaard: doolhoven maken (een paar ms per stuk, 4×4×4 ±50 ms) tot de kortste oplossing in het venster s.k valt; na 600 ms het doolhof
       dat er het dichtst bij zit. Gemeten (300 per maat): 2×2×2 5-6, 3×3×3 7-16, 4×4×4 12-26 zetten; het venster valt er bij 25%, 53% en 44% in. */
    pzZetN(s.n); const t0 = performance.now(); let best = null, af = Infinity, pog = 0;
    do { generate(); flipZ(); pog++; const d = distances(start).get(key(exit)), a = naast(d, s.k);
      if (a < af) { af = a; best = { passages: new Set(passages), start: start.slice(), exit: exit.slice(), st: { ...genStats }, kortst: d }; } }
    while (af > 0 && performance.now() - t0 < 600);
    passages = best.passages; start = best.start; exit = best.exit;
    return { n: s.n, passages: new Set(passages), start: start.slice(), exit: exit.slice(), info: { ...best.st, ms: Math.round(performance.now() - t0), kortst: best.kortst, pogingen: pog } };
  };
  let nietZelfde = null;   /* v005: bij een reset nooit hetzelfde doolhof als het vorige (bij 2x2x2 kan het toeval dat wel opleveren): tot 8 nieuwe pogingen */
  const maakLevel = s => { let d = maakLevel1(s); for (let k = 0; nietZelfde && k < 8 && d && d.passages && sig(d.passages, d.start, d.exit) === nietZelfde; k++) d = maakLevel1(s); nietZelfde = null; return d; };

  /* ---------- laadtekst ---------- */
  window.PZ_LAAD_TEKST = () => T().laad;   /* v017: laadtekst zit in het basismodel; de woorden komen uit de playable */
  const laadHtml = pzLaadHtml;

  /* ---------- overgang: zoals 'Nieuw' (v166): omhoog weg -> Laden... -> nieuw doolhof valt in ---------- */
  let winGemeld = false;   /* v017: de overgang zelf zit in het basismodel (PZ_OVERGANG, PZ_BEZIG) */
  const overgang = PZ_OVERGANG;

  /* ---------- niveau-label ---------- */
  const lvl = document.createElement('div'); lvl.id = 'pzLvl';
  lvl.innerHTML = '<span class="lv-n"></span><span class="lv-t"></span><svg class="lv-een" viewBox="-0.5 -0.5 1 1" aria-hidden="true"><path fill="#00ECC0" d="M-0.34 -0.17H0.10V-0.29L0.34 -0.12L0.10 0.05V-0.07H-0.34ZM0.34 0.07H-0.10V-0.05L-0.34 0.12L-0.10 0.29V0.17H0.34Z"/></svg>' +
    `<svg class="lv-blok" viewBox="-0.5 -0.5 1 1" aria-hidden="true"><rect x="-0.36" y="-0.36" width="0.72" height="0.72" fill="${PZ_TEGEL_KL}"/><path d="M-0.25 -0.065H0.03V-0.18L0.25 0L0.03 0.18V0.065H-0.25Z" fill="#0D1F3F"/></svg>` +
    `<svg class="lv-knop" viewBox="-0.5 -0.5 1 1" aria-hidden="true">${pzKnopSvg(0, 0, 0.42, 0.35, pzCijferSvg(1, 0, 0, 0.56))}</svg>` +   /* v022; v029: de knop uit het basismodel (gearceerd, niet afgerond) */
    `<svg class="lv-cil" viewBox="-0.5 -0.5 1 1" aria-hidden="true"><path d="${PZ_DRAAI_PAD.boog}" fill="none" stroke="${PZ_DRAAI_KL.aan}" stroke-width="0.09" stroke-linecap="round" transform="scale(1.6)"/><path d="${PZ_DRAAI_PAD.punt}" fill="${PZ_DRAAI_KL.aan}" transform="scale(1.6)"/></svg>`;   /* v030: kleur uit het basismodel */
  document.body.appendChild(lvl);
  const toonLvl = (tekst1, tekst2, soort) => { lvl.querySelector('.lv-n').textContent = tekst1; lvl.querySelector('.lv-t').textContent = tekst2 || ''; const sr = (soort || '').split(' '); ['een', 'blok', 'knop', 'cil'].forEach(k => lvl.classList.toggle(k, sr.includes(k)));   /* v023: meer soorten tegelijk (eenrichting + cilinder) */ lvl.classList.add('aan'); };
  const verbergLvl = () => lvl.classList.remove('aan');

  /* ---------- knoppen: creatief inschuiven (pijlen in een golf, Omhoog/Omlaag van opzij, draai-, 3D- en resetknop vallen erin) ---------- */
  /* v020: de knoppen schuiven in via het basismodel (PZ_OVERGANG met knoppenIn: true), pas als het doolhof geland is; zie naar(i, knop) */
  const knoppenUit = () => document.body.classList.add('uitleg');

  /* ---------- v035: de knop heet Nieuw (was Solve): er komt een nieuw doolhof voor dit level. Je stappen en tijd lopen door. Oplossen bestaat alleen nog in de ontwikkelbalk (losOp) ---------- */
  const resetBtn = document.getElementById('reset');
  const zetResetKnop = () => { resetBtn.title = T().nieuw; resetBtn.setAttribute('aria-label', T().nieuw);
    { const t = resetBtn.querySelector('.tx'); if (t) { t.removeAttribute('data-t'); t.textContent = T().nieuw; } } };   /* v052: het pictogram (sterretjes) en de opbouw komen uit het basismodel; alleen het woord is van de versie */
  const magOplossen = () => { const B = document.body, s = REEKS[huidig];
    return !(PZ_BEZIG() || window.PZ_NIEUW || window.PZ_VALT || won || window.PZ_AUTO || window.PZ_EINDE || !s || !s.n || B.classList.contains('uitleg') || B.classList.contains('wacht')); };
  const nieuwDoolhof = () => { if (!magOplossen()) return false; nietZelfde = sig(passages, start, exit); naar(huidig); return true; };   // een ander doolhof van hetzelfde level
  const losOp = () => { if (!magOplossen()) return false; return !!pzOplossen(); };   // alleen de ontwikkelbalk: de bal speelt de kortste oplossing (telt geen stappen mee)
  resetBtn.onclick = () => { if (nieuwDoolhof()) PZ_GELUID('reset'); };

  /* ---------- demo-motor voor de uitleg (stuurt het echte doolhof) ---------- */
  const demo = { id: 0, t: [] };
  const wacht = ms => new Promise(r => { const id = demo.id; demo.t.push(setTimeout(() => r(id === demo.id), ms)); });
  const stopDemo = () => { demo.id++; demo.t.forEach(clearTimeout); demo.t = []; window.PZ_SLEEP = null; window.PZ_STIL = false; };
  const rondeKlaar = () => { window.PZ_STIL = true; };   // demo's herhalen zich: alleen de eerste ronde met geluid
  const vrij = f => { window.PZ_DEMO = true; try { return f(); } finally { window.PZ_DEMO = false; } };
  const knopL = (ms = 460) => { lagenKnop.classList.add('druk'); setTimeout(() => lagenKnop.classList.remove('druk'), ms); knop('.k-lagen', ms); };   /* v010; v029: ook de kopie op de kaart (de echte knop staat in de balk, die tijdens de uitleg weg is) */
  const lagenKopieBij = () => { const e = document.querySelector('#pzUitleg .k-lagen'); if (e && lagenKnop.firstChild) e.innerHTML = lagenKnop.innerHTML; };   /* v029: pictogram van de kopie volgt de echte knop (één laag / alle lagen) */
  const knop = (sel, ms = 260, klas = 'druk') => { const e = document.querySelector('#pzUitleg ' + sel); if (!e) return; if (klas === 'druk' && e.closest('.pz-kopie') && window.pzKnopDruk) { pzKnopDruk(e, ms); return; }   /* v054: een kopie van een echte knop licht op zoals in het spel */
    e.classList.add(klas); setTimeout(() => e.classList.remove(klas), ms); };
  const ga = d => {   // één stap in wereldrichting d (bal glijdt, verdieping volgt)
    const n = [pos[0] + d[0], pos[1] + d[1], pos[2] + d[2]]; if (!inside(n) || !passage(pos, n)) return false;
    if (!PZ_EEN_MAG(pos, n)) { PZ_GELUID('blocked'); return false; }
    PZ_BLOK_DUW(pos, n);   /* v007 */
    pos = n; viewZ = n[2]; PZ_EEN_LAND(n); renderAll(); return true; };   // demo: stil (alleen botsen, wisselen en draaien klinken)
  const pijlVoor = d => { for (let i = 0; i < 4; i++) { const w = worldDelta(i); if (w[0] === d[0] && w[1] === d[1]) return i; } return -1; };
  const terugNaarStart = () => vrij(() => {   // direct, zonder animaties
    if (document.getElementById('stage').classList.contains('mode-2d')) wissel(false);
    pos = [...start]; viewZ = start[2]; rot = rotStart; won = false; pzEenBegin(); pzCilBegin(); pzBlokBegin(); genId++;
    if (window.PZ_BAL_SPRING) PZ_BAL_SPRING(); renderAll(); });
  let rotStart = 0;
  const botsing = async d => {   // bal duwt even tegen de pijlen in (wordt tegengehouden)
    const i = pijlVoor(d); if (i < 0) return; const id = demo.id; PZ_GELUID('blocked'); const t0 = performance.now(), duur = 380;
    const klaar = await new Promise(r => { const f = nu => { if (id !== demo.id) { r(false); return; }   /* v013: kaart gewisseld: stoppen, de nieuwe kaart mag niet gestoord worden */
      const u = Math.min(1, (nu - t0) / duur), y = u < .5 ? u / .5 : (1 - u) / .5; window.PZ_SLEEP = u < 1 ? { i, f: 0.28 * y } : null; if (window.renderCube) renderCube(); if (u < 1) requestAnimationFrame(f); else r(true); }; requestAnimationFrame(f); });
    if (!klaar) await new Promise(() => {}); };   /* v013: een gestopte demo gaat niet verder (anders loopt hij als 'spook' mee en zet de bal steeds terug naar de start) */
  const rimpel = p => {   // tik-teken op het vak
    const twee = document.getElementById('stage').classList.contains('mode-2d'); let x, y;
    if (twee) { const G = window.PZ_PLAN_GEO, sv = document.getElementById('plan'), r = sv.getBoundingClientRect(); if (!G || !r.width) return;
      const k = r.width / G.S, X = G.o + p[0] * G.cs + G.cs / 2 - G.S / 2, Y = G.o + p[1] * G.cs + G.cs / 2 - G.S / 2, th = rot * Math.PI / 2, co = Math.round(Math.cos(th)), si = Math.round(Math.sin(th));
      x = r.left + (co * X - si * Y + G.S / 2) * k; y = r.top + (si * X + co * Y + G.S / 2) * k; }
    else { const q = PZ_ISO_KLIENT(p[0], p[1], 14 * p[2] - PZ_OFS - 6); x = q[0]; y = q[1]; }
    const e = document.createElement('div'); e.className = 'pz-rimpel'; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 800); };
  const loop = async (doel, alle, ms = 300) => {   /* v013: zelfherstellend: na elke stap controleren of de bal op het verwachte vak staat; zo niet (stap geweigerd, bal weggezet), dan opnieuw plannen vanaf de huidige plek; blijft het misgaan, dan opnieuw vanaf de start */
    const id = demo.id; let fout = 0;
    for (let ronde = 0; ronde < 60; ronde++) {
      if (key(pos) === key(doel)) return true;
      const r = pzRoute(pos, doel, alle);
      if (!r || !r.length) { if (++fout > 6) return true; terugNaarStart(); if (!await wacht(500) || id !== demo.id) return false; continue; }
      for (const i of r) { const w = worldDelta(i), n = [pos[0] + w[0], pos[1] + w[1], pos[2] + w[2]]; vrij(() => ga(w)); const j = pijlVoor(w); if (i >= 4) knop(i === 4 ? '.k-op' : '.k-neer'); else if (j >= 0) knop('.k' + j);
        if (!await wacht(ms) || id !== demo.id) return false;
        if (key(pos) !== key(n)) { if (++fout > 6) return true; if (fout % 3 === 0) terugNaarStart(); break; } } }
    return true; };

  /* ---------- uitlegkaart ---------- */
  const SVG_P = d => PZ_PIJL_SVG(d);   /* v051: precies de pijl van de echte knop (dunnere lijn dan eerst) */
  /* v005: afbeelding van de cilinder in precies dezelfde isometrische projectie als het spel (a = x-as, b = y-as, z = hoogte; 1 vak = 14):
     groen = de richting waarin hij rolt, rood met kruisje = de andere richting (waarin hij niet kan rollen) */
  const ISO = (a, b, z = 0) => [14 * a - 8 * b, 7 * a + 12 * b - 8 * z];
  const isoCil = () => {
    const R = 3.6, L = 5, N = 30, f = v => v.toFixed(1), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const ring = s => [...Array(N)].map((_, i) => { const t = i / N * 2 * Math.PI; return ISO(s * L, R * Math.cos(t), R + R * Math.sin(t)); });
    const e0 = ring(-1), e1 = ring(1), P = [...e0, ...e1].sort((p, q) => p[0] - q[0] || p[1] - q[1]), lo = [], up = [];
    for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of [...P].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    const H = lo.slice(0, -1).concat(up.slice(0, -1)), c0 = ISO(0, 0, R), nn = [7 / 15.65, -14 / 15.65], h = Math.max(...H.map(p => (p[0] - c0[0]) * nn[0] + (p[1] - c0[1]) * nn[1]));
    const pad = pts => pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L'), vl = (x0, y0, d, w, g) => { const q = [[0, -w], [g[0], -w], [g[0], -g[2]], [g[0] + g[1], 0], [g[0], g[2]], [g[0], w], [0, w]];   // vlakke pijl op de vloer
        return 'M' + pad(q.map(([u, v]) => ISO(x0 + d[0] * u - d[1] * v, y0 + d[1] * u + d[0] * v))) + 'Z'; };
    const pijl = (d, start, kl, kruisje) => { const g = [3.6, 2.8, 1.9], x0 = d[0] * start, y0 = d[1] * start; let t = `<path d="${vl(x0, y0, d, 0.9, g)}" fill="${kl}"/>`;
      if (kruisje) { const m = start + g[0] + g[1] + 2.2, c = [d[0] * m, d[1] * m], k = 1.5, w = [[-k, -k, k, k], [-k, k, k, -k]];
        t += w.map(q => `<path d="M${pad([ISO(c[0] + q[0], c[1] + q[1]), ISO(c[0] + q[2], c[1] + q[3])])}" stroke="${kl}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`).join(''); }
      return t; };
    const G = '#34D058', RD = '#FF3B3B', ver = [[0, -1, G, 0], [-1, 0, RD, 1]], voor = [[0, 1, G, 0], [1, 0, RD, 1]];
    const cap = pad(e1), body = pad(H);
    const dir = 'x1="' + f(c0[0] - h * nn[0]) + '" y1="' + f(c0[1] - h * nn[1]) + '" x2="' + f(c0[0] + h * nn[0]) + '" y2="' + f(c0[1] + h * nn[1]) + '"';
    let s = ver.map(a => pijl([a[0], a[1]], 4.6 + (a[0] ? L - 4.6 + 1 : 0), a[2], a[3])).join('') +
      `<path d="M${body}Z" style="fill:var(--plan-bal,#FF531A)"/><path d="M${body}Z" fill="url(#pzIcG)"/>` +
      `<path d="M${cap}Z" style="fill:var(--plan-bal,#FF531A)"/><path d="M${cap}Z" fill="url(#pzIcC)"/>` +
      voor.map(a => pijl([a[0], a[1]], 4.6 + (a[0] ? L - 4.6 + 1 : 0), a[2], a[3])).join('');
    const xs = [], ys = [];   // passend kader om alles
    for (const d of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const m of [0, d[0] ? 16.5 : 11.5]) { const q = ISO(d[0] * m, d[1] * m); xs.push(q[0]); ys.push(q[1]); }
    for (const p of H) { xs.push(p[0]); ys.push(p[1]); }
    const x0 = Math.min(...xs) - 6, y0 = Math.min(...ys) - 6, w = Math.max(...xs) - x0 + 6, hh = Math.max(...ys) - y0 + 6;
    return `<svg class="pu-cil" viewBox="${f(x0)} ${f(y0)} ${f(w)} ${f(hh)}" aria-hidden="true"><defs><linearGradient id="pzIcG" gradientUnits="userSpaceOnUse" ${dir}><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".3" stop-color="#fff" stop-opacity=".34"/>` +
      `<stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient><radialGradient id="pzIcC" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>${s}</svg>`; };
  /* v042: vloersymbolen zoals in het spel: dezelfde vormen als in de shader en de plattegrond (vlak, in vakken: x naar +a, y naar +b), maar met de isometrie
     van het 3D-doolhof (ISO, rasterstappen; een vak = 14) op een stukje vloer in de kleuren van de huidige verdieping (PZ_GL_KLEUR, dezelfde getallen als in 3D) */
  const KL3 = (i, d) => { const K = window.PZ_GL_KLEUR; if (!K || !(K.length > i + 2)) return d; return '#' + [0, 1, 2].map(j => Math.round(Math.min(1, Math.max(0, K[i + j])) * 255).toString(16).padStart(2, '0')).join(''); };
  const isoP = pts => pts.map(p => ISO(...p)).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const doos = (a0, a1, b0, b1, z0, z1, t, x, y, ex = '') => `<g${ex}><polygon points="${isoP([[a0, b0, z1], [a1, b0, z1], [a1, b1, z1], [a0, b1, z1]])}" fill="${t}"/>` +
    `<polygon points="${isoP([[a1, b0, z0], [a1, b1, z0], [a1, b1, z1], [a1, b0, z1]])}" fill="${x}"/><polygon points="${isoP([[a0, b1, z0], [a1, b1, z0], [a1, b1, z1], [a0, b1, z1]])}" fill="${y}"/></g>`;
  const vloerIso = (a0, a1, b0, b1, kl) => doos(a0, a1, b0, b1, -2, 0, ...(kl || [KL3(0, '#5C85FF'), KL3(3, '#0031C4'), KL3(6, '#003CF1')]));   // vloerplaat, 2 rasterstappen dik
  const VLAK = 'matrix(196 98 -112 168 0 0)', RAST = 'matrix(14 7 -8 12 0 0)', DKL = '#0D1F3F', KLT = '#00ECC0';   // vlak symbool in vakken / in rasterstappen -> isometrie
  const isoSvg = (cls, inhoud, a0, a1, b0, b1, zTop = 0) => { const P = [[a0, b0, zTop], [a1, b0, zTop], [a1, b1, zTop], [a0, b1, zTop], [a1, b0, -2], [a1, b1, -2], [a0, b1, -2]].map(p => ISO(...p)), xs = P.map(p => p[0]), ys = P.map(p => p[1]), m = 6;
    const x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m; return `<svg class="${cls}" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${(Math.max(...xs) - x0 + m).toFixed(1)} ${(Math.max(...ys) - y0 + m).toFixed(1)}" aria-hidden="true">${inhoud}</svg>`; };
  const bandIso = () => {   // eenrichtingsbaan over twee vakken: donker vlak tussen de muren (b = -6..6) met de punthoeken van de shader: fract((s + 0.7 |w|) * 6 - t) < 0.38
    const P = 14 / 6, d = 0.38 * P, L = 28, W = 6; let st = '';
    for (let k = -4; k * P < L + 8; k++) { const s0 = k * P - 14, q = (b, s) => `${(s - 0.7 * Math.abs(b)).toFixed(2)},${b}`; st += `<polygon points="${q(-W, s0)} ${q(0, s0)} ${q(W, s0)} ${q(W, s0 + d)} ${q(0, s0 + d)} ${q(-W, s0 + d)}"/>`; }
    return isoSvg('pu-iso pu-band2', vloerIso(-14, 14, -7, 7) + `<g transform="${RAST}"><clipPath id="pzBandK"><rect x="-14" y="-6" width="28" height="12"/></clipPath><g clip-path="url(#pzBandK)"><rect x="-14" y="-6" width="28" height="12" fill="${DKL}"/>` +
      `<g fill="${KLT}">${st}<animateTransform attributeName="transform" type="translate" from="0 0" to="${P.toFixed(4)} 0" dur=".9s" repeatCount="indefinite"/></g></g></g>`, -14, 14, -7, 7); };
  const schijfIso = (cls, binnen, r = 0.40) => isoSvg('pu-iso ' + cls, vloerIso(-7, 7, -7, 7) + `<g transform="${VLAK}">${r ? `<circle r="${r}" fill="${DKL}"/>` : ''}${binnen}</g>`, -7, 7, -7, 7);
  /* v051 (Duncan): de plaatjes op de kaarten nemen de maten en verhoudingen van de ECHTE knoppen over (hoekradius, pictogram, letter, ruimte tussen pictogram en tekst):
     echt(id) meet de echte knop, mini(id, H) rekent dat om naar een knop van hoogte H. De echte knoppen zijn leidend. */
  const echt = id => { const e = document.getElementById(id); if (!e || !e.offsetHeight) return null; const c = getComputedStyle(e), sv = [...e.querySelectorAll('svg')].find(x => getComputedStyle(x).display !== 'none'), sp = e.querySelector('span'),
      sw = sv ? parseFloat(getComputedStyle(sv).width) || 0 : 0, g = sv && sp ? Math.max(0, sp.getBoundingClientRect().left - sv.getBoundingClientRect().right) : 0;
    return { w: e.offsetWidth, h: e.offsetHeight, r: parseFloat(c.borderTopLeftRadius) || 0, f: parseFloat(c.fontSize) || 0, g, s: sw, top: e.getBoundingClientRect().top, bot: e.getBoundingClientRect().bottom }; };
  const mini = (id, H) => { const E = echt(id); if (!E) return null; const k = H / E.h; return { w: E.w * k, r: E.r * k, f: E.f * k, g: E.g * k, s: E.s * k, k }; };
  const miniStijl = (m, H) => `height:${H}px;width:${m.w.toFixed(1)}px;min-width:0;padding:0;font-size:${m.f.toFixed(2)}px;gap:${m.g.toFixed(2)}px;border-radius:${m.r.toFixed(2)}px`;
  /* v054 (Duncan): de knoppen op de kaarten zijn ECHTE kopieën van de knoppen onder de puzzel (pzKnopKopie uit het basismodel): dezelfde opbouw,
     dezelfde opmaak, alleen kleiner via de celmaat. Lukt dat niet (knoppen nog niet gemaakt), dan het oude plaatje. */
  const kopie = (wat, kc, kl) => { kc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kc')) || kc;   /* v019 (Duncan): exact de echte knop, op dezelfde schaal; alleen kleiner als hij anders niet past (telefoon: zoom op .pu-vis) */
    const h = window.pzKnopKopie ? pzKnopKopie(wat, kc) : ''; if (!h || !kl) return h; const t = document.createElement('template'); t.innerHTML = h; const b = t.content.querySelector('button'); if (b) b.classList.add(...kl.split(' ')); return t.innerHTML; };
  const VIS = {
    pad: () => kopie('pijlen', 36) || `<div class="pu-pad" style="--pu-pijl:${(() => { const b = echt('dir0'); return b ? (b.s * 30 / b.w).toFixed(2) : 15; })()}px"><span></span><b class="pu-k k2">${SVG_P(90)}</b><span></span><b class="pu-k k0">${SVG_P(0)}</b><b class="pu-k k3">${SVG_P(-90)}</b><b class="pu-k k1">${SVG_P(180)}</b></div>`,
    laag: () => { const kp = kopie('laag', 36); if (kp) return kp; const m = mini('dir4', 30), a = echt('dir4'), b = echt('dir5'), g = m && a && b ? Math.max(0, b.top - a.bot) * m.k : null;   /* v051: driehoek, ruimte en hoekradius zoals de echte omhoog/omlaag-knoppen */
      return `<div class="pu-kol"${m ? ` style="--pu-dr:${m.s.toFixed(2)}px;${g !== null ? `gap:${g.toFixed(2)}px` : ''}"` : ''}><b class="pu-k pu-drie k-op">${PZ_DRIE_SVG(0)}</b><b class="pu-k pu-drie k-neer">${PZ_DRIE_SVG(180)}</b></div>`; },
    draai: () => { const kp = kopie('rotR', 69, 'klik'); if (kp) return kp; const m = mini('rotR', 44), st = m ? `width:44px;height:44px;border-radius:${m.r.toFixed(2)}px` : 'width:44px;height:44px', sz = m ? m.s.toFixed(2) : 40;   /* v051: hoekradius en pictogram zoals de echte draaiknop */
      return `<b class="pu-k rond k-draai klik" style="${st}"><svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M19 12a7 7 0 1 1-2.05-4.95" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M18.7 8.8 18.5 4.6 14.6 8.5z" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg></b>`; },
    modus: () => { const kp = kopie('modeSwitch', 60, 'klik'); if (kp) { const kl = kopie('pzLagen', 60); return kl ? `<div class="pu-modus2">${kp}${kl}</div>` : kp; }   /* v029 (Duncan): naast 3D/2D de vierkante lagenknop (alleen in 2D in de balk) */ const m = mini('modeSwitch', 38), st = m ? miniStijl(m, 38) : 'height:38px;padding:0 12px;font-size:13px;gap:5px', sz = m ? m.s.toFixed(2) : 16;   /* v051: zoals de echte knop 3D/2D (even breed als draai- en geluidsknop samen) */
      return `<b class="pu-k k-modus klik" style="${st}"><svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg><span>3D</span></b>`; },
    tik: () => `<svg class="pu-tik" viewBox="-28 -28 56 56" aria-hidden="true"><circle r="7"/><circle class="pu-tik-r" r="6"/></svg>`,   /* v060: stip en ring in één svg met hetzelfde middelpunt (0,0): altijd precies gecentreerd */
    witpijl: () => window.pzPlanVakSvg ? pzPlanVakSvg(64, 'pu-witp2') : (() => { const C = 48, pk = (window.PZ_PIJL ?? 100) / 100, pg = C * (window.PZ_PIJL_Y ?? 10) / 100, ph = C * 0.19 * pk, pw = C * 0.22 * pk, m = C / 2, F = 'fill="var(--plan-pijl,#E6EFFF)"';   /* v051: dezelfde verhoudingen als de witte pijltjes in de plattegrond (breed 0,22, hoog 0,19, 0,10 van het midden) */
      return `<svg class="pu-witp" viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="3" width="42" height="42" rx="7" fill="#0D1F3F"/><polygon points="${m},${m - pg - ph} ${m - pw / 2},${m - pg} ${m + pw / 2},${m - pg}" ${F}/><polygon points="${m},${m + pg + ph} ${m - pw / 2},${m + pg} ${m + pw / 2},${m + pg}" ${F}/></svg>`; })(),   /* v007; v054: nu één vak uit de echte plattegrond (pzPlanVakSvg) */
    reset: () => { const kp = kopie('reset', 60, 'klik'); if (kp) return kp; const m = mini('reset', 38), st = m ? miniStijl(m, 38) : 'height:38px;padding:0 12px;font-size:13px;gap:5px', sv = [...resetBtn.querySelectorAll('svg')].find(x => getComputedStyle(x).display !== 'none') || resetBtn.querySelector('svg'),
        ik = sv ? sv.outerHTML.replace('<svg ', `<svg style="width:${(m ? m.s : 15).toFixed(2)}px;height:${(m ? m.s : 15).toFixed(2)}px" `) : '';   /* v035: Nieuw (was Solve); v051: pictogram, letter en hoekradius zoals de echte knop */
      return `<b class="pu-k k-nieuw klik" style="${st}">${ik}<span>${T().nieuw}</span></b>`; },
    stappen: () => `<div class="pu-teller"><span class="st-l">${T().stapL.toUpperCase()}</span><b class="st-n">0</b></div>`,   /* v035: dezelfde opmaak als de teller rechtsboven in het spel (#pzStap) */
    fin: () => isoSvg('pu-iso pu-fin', vloerIso(-7, 7, -7, 7) + doos(-6, 6, -6, 6, 0, 12, KL3(36, '#00DF1A'), KL3(39, '#00A510'), KL3(42, '#00DF1A'), ' class="pu-finb"'), -7, 7, -7, 7, 12),   /* v042: finishblok (12 x 12 x 12 rasterstappen) op de vloer, zoals in 3D */
    band: () => bandIso(),   /* v042: zoals in 3D: punthoeken over twee vakken, ze lopen in de looprichting */
    wis: () => schijfIso('pu-wis2', `<path class="pu-knip" fill="${KLT}" d="${PZ_WIS_PAD}"/>`),   /* v042: wisselvak zoals in 3D (donkere schijf r 0,40 met twee pijlen) */
    cil: () => isoCil(),
    draaivak: () => schijfIso('pu-draai2', `<path d="${PZ_DRAAI_PAD.boog}" fill="none" stroke="${PZ_DRAAI_KL.aan}" stroke-width="${PZ_DV.w}"/><path d="${PZ_DRAAI_PAD.punt}" fill="${PZ_DRAAI_KL.aan}"/>`),   /* v042: zoals in 3D */
    /* v007: blok (zelfde isometrie en kleuren als in het spel), schuifvak (bovenaanzicht) en rond gat met de bal erin; v018: kleuren uit het basismodel; v019: geel blok, geel vak met gat, magenta schuifvak; v024: magenta blok */
    blok: () => { const f = v => v.toFixed(1), P = (...q) => q.map(p => ISO(...p)).map(p => f(p[0]) + ',' + f(p[1])).join(' ');
      return `<svg class="pu-blok" viewBox="-116 -181 232 282" aria-hidden="true"><polygon points="${P([-5, -5, 10], [5, -5, 10], [5, 5, 10], [-5, 5, 10])}" fill="${PZ_BLOK_KL.t}"/>` +
        `<polygon points="${P([5, -5, 0], [5, 5, 0], [5, 5, 10], [5, -5, 10])}" fill="${PZ_BLOK_KL.x}"/><polygon points="${P([-5, 5, 0], [5, 5, 0], [5, 5, 10], [-5, 5, 10])}" fill="${PZ_BLOK_KL.y}"/></svg>`; },
    tegel: () => schijfIso('pu-tegel2', `<rect x="-0.24" y="-0.24" width="0.48" height="0.48" fill="${PZ_TEGEL_KL}"/><path fill="${DKL}" d="${PZ_TEGEL_PIJL}"/>`, 0),   /* v042: schuifvak zoals in 3D */
    knop: () => `<svg class="pu-knop" viewBox="-0.5 -0.5 1 1" aria-hidden="true">${pzKnopSvg(0, 0, 3 / 7, 5 / 14, pzCijferSvg(1, 0, 0, 0.46))}</svg>`,   /* v022: nummerknop (isometrisch, cijfer met de onderkant naar linksonder zoals in 3D) */
    deur: () => `<svg class="pu-deur" viewBox="-1.08 -0.5 2.16 1" aria-hidden="true"><g class="pu-deksel"><rect x="-1.02" y="-0.07" width="0.66" height="0.14" fill="${PZ_KNOP_KL.t}"/></g><rect x="-1.08" y="-0.07" width="0.1" height="0.14" fill="#5C85FF"/><rect x="-0.4" y="-0.07" width="0.1" height="0.14" fill="#5C85FF"/>` +
      `${pzCijferSvg(1, -0.17, 0, 0.36, PZ_KNOP_KL.t)}${pzDeurPijlSvg([[0.3, 0.22], [0.06, -0.2], [0.54, -0.2]], 1, 2.1, 0).replace('pz-deksel', 'pu-deksel')}</svg>`,   /* v022: muur met nummer en afgedekt gat; v046: zoals de plattegrond: oranje muurtje (knippert) en een dicht gat als oranje omlijnd driehoekje; v047: het nummer altijd rechts ervan, puur oranje */
    gat: () => { const B = (window.PZ_GL_BAL || [[1, .53, .38], [.88, .22, 0], [.38, .1, 0]]).map(c => 'rgb(' + c.map(v => Math.round(v * 255)).join(',') + ')'), m = ISO(0, 0, 0);   /* v042: geel vloerdeel met rond gat en de bal erin, zoals in 3D */
      return isoSvg('pu-iso pu-gat2', vloerIso(-7, 7, -7, 7, [PZ_GAT_KL.t, PZ_GAT_KL.x, PZ_GAT_KL.y]) + `<g transform="${VLAK}"><circle r="0.37" fill="#050B18"/></g>` +
        `<defs><radialGradient id="pzGatBal" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${B[0]}"/><stop offset=".55" stop-color="${B[1]}"/><stop offset="1" stop-color="${B[2]}"/></radialGradient></defs><circle cx="${m[0]}" cy="${m[1] - 18}" r="62" fill="url(#pzGatBal)"/>`, -7, 7, -7, 7, 8); } };
  const kaart = document.createElement('div'); kaart.id = 'pzUitleg'; kaart.hidden = true;;
  kaart.innerHTML = '<div class="pu-kaart"><div class="pu-rij"><div class="pu-vis"></div><div class="pu-tekst"><div class="pu-titel"></div><div class="pu-zin"></div><div class="pu-toets"></div></div></div>' +
    '<div class="pu-nav"><button type="button" class="pu-skip"></button><span class="pu-stip"></span><span class="pu-knoppen"><button type="button" class="pu-terug"></button><button type="button" class="pu-volg"></button></span></div></div>';   /* v042: Back naast Next */
  /* v031: tijdens de uitleg zijn de knoppen onder de puzzel weg. De kaart krijgt daarom zelf een geluidsknop (rechtsboven): zelfde pictogram en hetzelfde menu als de
     geluidsknop van het basismodel (data-geluidknop), zodat de speler de muziek altijd uit kan zetten. */
  { const gk = document.getElementById('geluidKnop'); if (gk) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pu-geluid'; b.setAttribute('data-geluidknop', ''); b.setAttribute('data-ta', 'sound');
      b.setAttribute('aria-label', gk.getAttribute('aria-label')); b.title = gk.title; b.innerHTML = gk.innerHTML; kaart.firstChild.appendChild(b); }
    /* v031 (Duncan): het muzieknootje staat links; rechts een kruisje om het venster te sluiten (doet hetzelfde als Overslaan) */
    const x = document.createElement('button'); x.type = 'button'; x.className = 'pu-sluit'; x.setAttribute('data-geen-gloed', '');
    x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
    x.onclick = () => { if (!kaart.hidden && !kaart.classList.contains('uit')) uitlegKlaar(); }; kaart.firstChild.appendChild(x); }
  kaart.querySelector('.pu-terug').setAttribute('data-geen-gloed', '');   /* v036 (Duncan): Back heeft ook geen vulling: geen gloed */
  kaart.querySelector('.pu-skip').setAttribute('data-geen-gloed', '');   /* v022: Overslaan heeft geen vulling: geen gloed */
  document.body.appendChild(kaart); if (window.PZ_GELUID_TOON) PZ_GELUID_TOON();   /* v066: de geluidsknop op de kaart wisselt net als die onder de puzzel tussen muziek en effecten (pas in de pagina te vinden) */
  /* kaart op de plek van de knoppen; past hij daar niet (lage schermen), dan de compacte kaart, zodat het doolhof erboven zichtbaar blijft */
  /* v043: de knoppen blijven altijd staan; de kaart komt daarom niet meer op hun plek, maar op de eerste vrije plek waar hij het doolhof (en de plattegrond ernaast)
     niet bedekt: tussen doolhof en knoppen, rechts of links ernaast (onderaan, boven de knoppen), of bovenaan onder het label. Past dat nergens, dan de compacte
     kaart boven de knoppen. Op hele pixels. */
  /* v087 (Duncan): de kaart heeft bij elke stap dezelfde afmeting en blijft op dezelfde plek: de hoogte is die van de hoogste stap (van deze uitleg, taal en breedte) */
  /* v018 (Duncan): de kaart heeft één vaste maat: de breedte ligt vast per indeling en de hoogte is die van de hoogste stap van ALLE uitleg (in deze taal en breedte),
     dus hij wordt bij geen enkele stap hoger, lager, breder of smaller. Plek:
       desktop en telefoon liggend ('naast'): de kaart rechts, verticaal in het midden; het doolhof schuift naar links (--game-x = midden van de ruimte links van de kaart);
       telefoon staand (en een smal venster): de kaart onderaan, op de plek van de knoppen onder de puzzel. Die zijn dan weg (pz-knoppen-weg, basismodel v089); het
       doolhof houdt zijn gewone grootte. Is de kaart hoger dan de knoppen, dan gaat alleen de onderlijn zoveel omhoog (PZ_ONDER_RUIMTE).
     Het basismodel houdt het doolhof vrij van de kaart (PZ_KAART_VAK in PZ_VRIJ, website-knop.js). */
  let vasteKey = '', vasteMx = 0, indelingSig = '';
  /* v019: telefoon: het plaatje (de echte knop) op ware grootte; alleen kleiner als het niet in het vak (96 x 72 px) past */
  /* v022: op een groot scherm groeien de letters en knoppen mee met het venster (basismodel: alles in verhouding tot de kleinste zijde); de kaart en het vak van
     het plaatje groeien nu in dezelfde verhouding mee (600 px breed bij een venster van 880 px hoog), anders is de kaart daar te smal voor zijn tekst. */
  const kaartF = () => window.PZ_MOB ? 1 : Math.max(1, Math.min(innerWidth, innerHeight) / 880);
  const visZoom = vis => { vis.style.zoom = ''; const kort = kaart.classList.contains('kort'), VW = kort ? 96 : 150 * kaartF(), VH = kort ? 72 : 120 * kaartF(); kaart.style.setProperty('--pu-f', kaartF().toFixed(3));   /* v020: ook op desktop: het plaatje wordt kleiner als het niet in zijn vak (150 x 120 px) past */
    const e = vis.firstElementChild; if (!e) return;
    /* v021: gemeten in de opbouw (offset), niet op het scherm: tijdens de inschuif-animatie van de kaart is alles kleiner en klopte de maat niet. De schuine pijlen: de matrix van .grp-pijl. */
    const gp = e.querySelector('.grp-pijl'), ow = gp ? gp.offsetWidth : e.offsetWidth, oh = gp ? gp.offsetHeight : e.offsetHeight, w = gp ? ow * .8944 + oh * .5547 : ow, h = gp ? ow * .4472 + oh * .8321 : oh;
    const z = Math.min(1, w ? VW / w : 1, h ? VH / h : 1); if (z < 1) e.style.zoom = z.toFixed(3); };   /* op het plaatje zelf: het vak houdt zijn breedte */
  const stapTx = (L, soort) => soort === 'basis' ? L.b : soort === 'cil' ? L.c : soort === 'blok' ? L.k : soort === 'knop' ? L.q : L.e;
  const vasteH = () => { const k = kaart.querySelector('.pu-kaart'); if (!k) return 0;
    const key = taal + '|' + kaart.style.width + '|' + kaart.classList.contains('kort') + '|' + innerWidth + '|' + innerHeight + '|' + kaartF() + '|' + (document.fonts && document.fonts.status); if (key === vasteKey && vasteMx) return vasteMx; vasteKey = key;
    const was = kaart.hidden; if (was) { kaart.style.visibility = 'hidden'; kaart.hidden = false; }
    const vis = kaart.querySelector('.pu-vis'), ti = kaart.querySelector('.pu-titel'), zi = kaart.querySelector('.pu-zin'), to = kaart.querySelector('.pu-toets');
    const oud = [vis.innerHTML, ti.textContent, zi.textContent, to.textContent], L = T(); let mx = 0; k.style.minHeight = '';
    for (const soort of Object.keys(STAPPEN)) { const tx = stapTx(L, soort) || []; STAPPEN[soort].forEach((st, i) => { if (!tx[i]) return;
      try { vis.innerHTML = VIS[st.vis](); } catch (_) { vis.innerHTML = ''; } visZoom(vis); ti.textContent = tx[i][0]; zi.textContent = tx[i][1]; to.textContent = tx[i][2] || ''; mx = Math.max(mx, k.offsetHeight); }); }
    vis.innerHTML = oud[0]; visZoom(vis); ti.textContent = oud[1]; zi.textContent = oud[2]; to.textContent = oud[3]; if (mx) k.style.minHeight = mx + 'px';   /* v024: minimaal zo hoog als de hoogste stap; de inhoud valt dus nooit buiten de kaart (ook niet als het lettertype later laadt) */
    if (was) { kaart.hidden = true; kaart.style.visibility = ''; } vasteMx = mx; return mx; };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { vasteKey = ''; vasteMx = 0; });   /* v024: opnieuw meten als het lettertype geladen is */
  const kaartPlan = () => { const mob = !!window.PZ_MOB, m = mob ? (window.PZ_RAND || 12) : 24, naast = mob ? innerWidth > innerHeight : innerWidth >= 900;
    kaart.classList.toggle('kort', mob); kaart.classList.toggle('naast', naast);
    const w = Math.round(naast ? (mob ? Math.min(340, innerWidth * .42) : Math.max(380, Math.min(600 * kaartF(), innerWidth - (document.querySelector('.maze-controls') || {}).offsetWidth - 48 || 600)) /* v020 (Duncan): desktop: een vaste breedte van 600 px (alleen smaller als het venster te smal is) */) : Math.min(520, innerWidth - 2 * m));
    /* v044 (Duncan): desktop, plattegrond naast het 3D-doolhof: de kaart houdt zijn volle breedte tot ook de twee onder elkaar (minimaal 150 px breed) niet meer passen; pas dan wordt de kaart smaller (niet onder 380) */
    const wN = naast && !mob && window.PZ_NAAST_WIL ? Math.max(380, Math.min(Math.round(600 * kaartF()), innerWidth - 72 - 150)) : 0, wK = wN || w;
    kaart.style.width = wK + 'px'; if (wN) return { naast, mob, m, w: wN, h: vasteH() || 180, gx: Math.round((innerWidth - wN - 24) / 2), l: innerWidth - 24 - wN, t: Math.round(Math.max(Math.min((document.getElementById('pzStap') ? document.getElementById('pzStap').offsetTop + document.getElementById('pzStap').offsetHeight + 8 : m), innerHeight - m - (vasteH() || 180)), (innerHeight - (vasteH() || 180)) / 2)) };
    const h = vasteH() || 180, lv = document.getElementById('pzStap'), bov = lv ? lv.offsetTop + lv.offsetHeight + 8 : m;
    /* v019 (Duncan): desktop: de kaart staat horizontaal in het midden tussen het doolhof met zijn knoppen en de rechterrand van het venster: drie gelijke
       ruimtes g (links van het doolhof, tussen doolhof en kaart, rechts van de kaart). G = de breedte van het doolhof (volle raster) of van de knoppen. */
    if (naast && !mob) { const mc = document.querySelector('.maze-controls'), G = (mc ? mc.offsetWidth : 300) + 2 * Math.ceil(0.4 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kc')) || 0)) /* v027 (Duncan): plus de schuine pijlen in 3D (ca. 0,4 cel aan elke kant), zodat ze nooit tegen de schermrand komen en niet apart hoeven te verschuiven: dan bewegen alle knoppen samen terug */ /* v021: de kaart gaat voor: G = de knoppenbalk; het doolhof past zich aan de ruimte aan (basismodel, PZ_VRIJ) en wordt in een smal venster kleiner, de kaart niet smaller */, g = Math.max(16, Math.round((innerWidth - G - w) / 3));
      return { naast, mob, m, w, h, gx: Math.round(g + G / 2), l: innerWidth - g - w, t: Math.round(Math.max(Math.min(bov, innerHeight - m - h), (innerHeight - h) / 2)) }; }
    return { naast, mob, m, w, h, l: Math.round(naast ? innerWidth - m - w : (innerWidth - w) / 2), t: Math.round(naast ? Math.max(Math.min(bov, innerHeight - m - h), (innerHeight - h) / 2) : innerHeight - m - h) }; };
  const kaartIndeling = aan => { const g = document.getElementById('maze-game'), B = document.body;
    if (!aan) { window.PZ_NAAST_RECHTS = window.PZ_NAAST_ONDER = window.PZ_NAAST_WIL = false; window.PZ_MARGE_UIT = false; g.style.translate = ''; window.PZ_NAAST_KANT = ''; window.PZ_GRID_MAX = null; naastWil = false; window.PZ_BREED_MAX = 0; g.style.removeProperty('--game-y'); window.PZ_SCHAAL_VAST = false; wilMidden = false; if (!indelingSig) return; indelingSig = ''; window.PZ_KAART_VAK = null; B.classList.remove('pz-knoppen-weg', 'pz-kaart-naast'); g.style.removeProperty('--game-x'); window.PZ_ONDER_RUIMTE = 0; if (typeof kiesMaat === 'function') kiesMaat(); return; }
    const p = kaartPlan(), sig = [p.naast, p.w, p.h, p.l, p.t, p.gx, !!window.PZ_NAAST_RECHTS, !!window.PZ_NAAST_ONDER, !!window.PZ_NAAST_WIL, innerWidth, innerHeight].join(); if (sig === indelingSig) return p; indelingSig = sig;
    B.classList.toggle('pz-knoppen-weg', true);   /* v028 (Duncan): tijdens elke uitleg geen navigatieknoppen (was: alleen op de telefoon) */ B.classList.toggle('pz-kaart-naast', p.naast);
    if (p.naast) { window.PZ_KAART_VAK = { l: p.l, t: p.t, r: p.l + p.w, b: p.t + p.h }; g.style.setProperty('--game-x', (p.gx || Math.round(p.l / 2)) + 'px'); window.PZ_ONDER_RUIMTE = 0;
      if (window.PZ_NAAST_ONDER) { g.style.setProperty('--game-y', '35%'); window.PZ_BREED_MAX = Math.round(Math.min(innerHeight * 0.4, p.l - 40)); } else { g.style.removeProperty('--game-y'); window.PZ_BREED_MAX = 0; } }   /* v038: desktop: het doolhof kleiner en omhoog, de plattegrond eronder */   /* v037: plattegrond en 3D naast elkaar: het doolhof dichter bij de kaart */
    else { window.PZ_KAART_VAK = null; if (window.PZ_NAAST_RECHTS) { g.style.setProperty('--game-x', Math.round(innerWidth * 0.72) + 'px'); window.PZ_BREED_MAX = Math.round(innerWidth * 0.5); } else { window.PZ_BREED_MAX = 0; g.style.removeProperty('--game-x'); } const L = window.PZ_LAY;   /* v037: telefoon, plattegrond en 3D naast elkaar: het 3D-doolhof rechts */ window.PZ_ONDER_RUIMTE = L ? Math.max(0, Math.round(L.C - (window.PZ_M2PX ?? 19) - (p.t - 12))) : 0; }
    if (!window.PZ_NAAST_WIL) { window.PZ_NAAST_KANT = ''; window.PZ_GRID_MAX = null; g.style.translate = ''; }
    if (typeof kiesMaat === 'function') kiesMaat(); if (window.PZ_NAAST_WIL) naastPlek(p, g); return p; };
  /* v041 (Duncan): plattegrond en 3D-doolhof naast elkaar (ook op desktop; pas onder elkaar als het venster te smal is), allebei precies even groot:
     de buitenmaat van het volle 3D-raster in de vaste draaihoek, zonder spiegeling (PZ_GRID_U, basismodel v105). PZ_GRID_MAX begrenst die maat,
     PZ_NAAST_KANT zet de plattegrond links of onder het raster. naastOff = waar het midden van het raster ligt t.o.v. het midden van het spel (in U). */
  let naastOff = null, naastNat = 0;
  const gridDoos = () => { if (!passages || typeof PZ_ISO_KLIENT !== 'function') return null; const c = N - 1, zl = -PZ_OFS - 6, zh = 14 * N - PZ_OFS - 6; let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    for (const x of [-0.5, c + 0.5]) for (const y of [-0.5, c + 0.5]) for (const z of [zl, zh]) { const q = PZ_ISO_KLIENT(x, y, z); l = Math.min(l, q[0]); r = Math.max(r, q[0]); t = Math.min(t, q[1]); b = Math.max(b, q[1]); }
    return r - l > 1 ? { l, r, t, b, cx: (l + r) / 2, cy: (t + b) / 2 } : null; };
  const naastMeet = () => { const d = gridDoos(), g = document.getElementById('maze-game'); if (!d || !g || !(window.PZ_S > 0)) return; const r = g.getBoundingClientRect(), f = (devicePixelRatio || 1) / PZ_S;
    naastNat = d.r - d.l; naastOff = { x: (d.cx - (r.left + r.width / 2)) * f, y: (d.cy - (r.top + r.height / 2)) * f }; };
  let naastBezig = false;
  /* v043: elke keer dat het basismodel de maat opnieuw kiest (kiesMaat, ook later vanzelf), hoort de plek daar meteen bij: anders verspringt het doolhof achteraf */
  if (typeof kiesMaat === 'function') { const k0 = kiesMaat; kiesMaat = function () { const r = k0.apply(this, arguments); if (window.PZ_NAAST_WIL && !naastBezig && !kaart.hidden) { try { naastPlek(kaartPlan(), document.getElementById('maze-game')); } catch (e) { console.warn(e); } } return r; }; }
  const naastPlek = (p, g) => { if (typeof PZ_GRID_U !== 'function' || naastBezig) return; naastBezig = true; try { naastPlek2(p, g); } finally { naastBezig = false; } };
  const naastPlek2 = (p, g) => { const dpr = devicePixelRatio || 1, gap = 24, G = PZ_GRID_U(), rho = G.h / G.w;
    const lv = document.getElementById('pzStap'), boven = lv ? lv.getBoundingClientRect().bottom + 16 : 90;
    const A = p.mob ? { l: 12, r: innerWidth - 12, t: boven, b: p.t - 16 } : { l: 24, r: (p.naast ? p.l : innerWidth) - 24, t: boven, b: p.naast ? innerHeight - 24 : p.t - 16 };
    if (p.naast && !p.mob) { const cK = p.t + p.h / 2, hf = Math.max(100, Math.min(cK - A.t, A.b - cK)); A.t = cK - hf; A.b = cK + hf; }   /* v042 (Duncan): desktop: het midden van doolhof en plattegrond op het verticale midden van de kaart */
    const Aw = A.r - A.l, Ah = A.b - A.t;
    const nat = naastNat > 60 ? naastNat : 1e9, sZij = Math.min((Aw - gap) / 2, Ah / rho, nat), sOnder = Math.min(Aw, (Ah - gap) / 2 / rho, nat),   /* nat: niet groter dan het doolhof zonder plattegrond */ kant = p.mob || sZij >= 160 || sZij >= sOnder ? 'links' : 'onder', w = Math.max(60, kant === 'links' ? sZij : sOnder);
    window.PZ_NAAST_KANT = kant; window.PZ_NAAST_GAT = gap; window.PZ_GRID_MAX = { w: Math.floor(w), h: Math.floor(w * rho) };
    const zet = S0 => { const w1 = G.w * S0 / dpr, h1 = G.h * S0 / dpr, o = naastOff || { x: 0, y: 0 }, ox = o.x * S0 / dpr, oy = o.y * S0 / dpr;
      const cx = kant === 'links' ? A.l + (Aw - (2 * w1 + gap)) / 2 + w1 + gap + w1 / 2 : A.l + Aw / 2, cy = kant === 'links' ? A.t + Ah / 2 : A.t + (Ah - (2 * h1 + gap)) / 2 + h1 / 2;
      g.style.setProperty('--game-x', Math.round(cx - ox) + 'px'); if (!p.mob) g.style.setProperty('--game-y', ((cy - oy) / innerHeight * 100).toFixed(3) + '%'); zet.doel = { cx, cy }; };
    /* v043 (Duncan: bij verschalen sprong alles): de plek in één keer goed. De overgang van links/boven staat uit tijdens het meten (anders wordt
       halverwege het schuiven gemeten), en op desktop hangt het spel aan zijn bovenkant (translate 0 50% heft de -50% op): een hoogte die later
       nog verandert (knoppen weg) verschuift het doolhof dan niet meer. */
    const tr0 = g.style.transition, sg = document.getElementById('stage'), ts0 = sg ? sg.style.transition : ''; g.style.transition = 'none'; if (sg) sg.style.transition = 'none';   /* ook #stage schuift 0,8 s (transform): tijdens het meten meteen op zijn eindplek */ void g.offsetWidth;
    zet(Math.floor(w) * dpr / G.w); kiesMaat(); zet(PZ_S);
    if (typeof PZ_TEKEN_NU === 'function') for (let i = 0; i < 8; i++) { void g.offsetWidth; kiesMaat(); void g.offsetWidth; if (window.PZ_PLAATS) PZ_PLAATS();   /* --st-ty (kwam anders tot 250 ms later) */ void g.offsetWidth; PZ_TEKEN_NU(); const d = gridDoos(); if (!d) break;   /* meten en bijstellen: het raster precies op het doel (de kaart); vaste verschuivingen van het spel tellen zo mee */
      const ex = zet.doel.cx - d.cx, ey = zet.doel.cy - d.cy; if (Math.abs(ex) < .6 && Math.abs(ey) < .6) break;
      g.style.setProperty('--game-x', (parseFloat(g.style.getPropertyValue('--game-x')) + ex) + 'px'); if (!p.mob) g.style.setProperty('--game-y', (parseFloat(g.style.getPropertyValue('--game-y')) + ey / innerHeight * 100).toFixed(3) + '%'); }   /* eerst de plek voor de gewenste maat (anders past een groter raster niet), dan voor de echte */
    void g.offsetWidth; if (sg) { void sg.offsetWidth; sg.style.transition = ts0; } g.style.transition = tr0; };
  /* v028 (Duncan): het uitlegdoolhof valt meteen op zijn uiteindelijke (kleinere) schaal, maar eerst in het midden; daarna schuift het naar links (kaartLinks). */
  /* De schaal komt uit de indeling met de kaart (kaartIndeling). Na het laden van het doolhof (PZ_LAAD_HAAK, de schaal hoort bij zijn maat) houdt
     PZ_SCHAAL_VAST (basismodel v096) die schaal vast en gaat het doolhof naar het midden; kaartLinks schuift het terug en laat de schaal weer los. */
  let wilMidden = false;
  const kaartMidden = () => { const p = kaartIndeling(true); wilMidden = !!(p && p.naast && !p.mob); return p; };
  PZ_LAAD_HAAK.push(() => { if (!wilMidden) return; wilMidden = false; window.PZ_SCHAAL_VAST = true; document.getElementById('maze-game').style.setProperty('--game-x', Math.round(innerWidth / 2) + 'px'); });
  const kaartLinks = () => { if (!window.PZ_SCHAAL_VAST) return kaartIndeling(true); const p = kaartPlan(); document.getElementById('maze-game').style.setProperty('--game-x', (p.gx || Math.round(p.l / 2)) + 'px');
    setTimeout(() => { window.PZ_SCHAAL_VAST = false; }, 800); return p; };
  const plaatsKaart = () => { if (kaart.hidden) return; const p = indelingSig ? kaartIndeling(true) || kaartPlan() : kaartPlan();
    kaart.style.left = p.l + 'px'; kaart.style.top = p.t + 'px'; kaart.style.transform = 'none'; };
  addEventListener('resize', plaatsKaart); setInterval(plaatsKaart, 300);
  // v005: de uitleg is altijd isometrisch (ook als het spel in 2D staat); alleen het 3D/2D-label volgt de echte knop
  setInterval(() => { const m = kaart.querySelector('.k-modus span'), e = modeBtn.querySelector('span'); if (m && e && m.textContent !== e.textContent) m.textContent = e.textContent; }, 150);

  // stappen: vis + demo
  const STAPPEN = {
    basis: [
      { vis: 'pad', demo: async () => { terugNaarStart(); if (!await wacht(500)) return;
          for (;;) { for (const d of [[1, 0, 0], [0, 1, 0], [0, -1, 0], [-1, 0, 0]]) {   /* v007: alle vier de pijlen (ook vooruit en achteruit) */ const j = pijlVoor(d); if (j >= 0) knop('.k' + j); vrij(() => ga(d)); if (!await wacht(650)) return; } rondeKlaar(); if (!await wacht(500)) return; } } },
      { vis: 'laag', demo: async () => { terugNaarStart(); if (!await wacht(400)) return;
          if (!await loop([2, 0, 2], false, 420)) return; if (!await wacht(400)) return;
          for (;;) { knop('.k-neer', 320); vrij(() => ga([0, 0, -1])); if (!await wacht(1700)) return; knop('.k-op', 320); vrij(() => ga([0, 0, 1])); rondeKlaar(); if (!await wacht(1700)) return; } } },
      { vis: 'draai', klik: () => vrij(() => pzDraai(1)), demo: async () => { terugNaarStart(); if (!await wacht(600)) return;
          for (;;) { knop('.k-draai', 320); vrij(() => pzDraai(1)); if (!await wacht(2300)) return; } } },
      { vis: 'modus', klik: () => vrij(() => modeBtn.onclick()), demo: async () => { terugNaarStart(); if (!await wacht(900)) return;
          for (;;) { knop('.k-modus', 460); if (!await wacht(220)) return; vrij(() => modeBtn.onclick()); if (!await wacht(2480)) return;   // naar de plattegrond (eerst oplichten, dan schakelen)
            knopL(); if (!await wacht(220)) return; vrij(() => lagenKnop.onclick()); lagenKopieBij(); if (!await wacht(2400)) return; knopL(); if (!await wacht(220)) return; vrij(() => lagenKnop.onclick()); lagenKopieBij(); if (!await wacht(700)) return;   // alle lagen even tonen: de knop licht bij elke druk op
            knop('.k-modus', 460); if (!await wacht(220)) return; vrij(() => modeBtn.onclick()); if (!await wacht(2780)) return; } } },
      // v007: witte pijltjes: plattegrond links naast het 3D-doolhof; de demo tikt op een wit pijltje (omlaag, daarna omhoog)
      { vis: 'witpijl', naast: true, demo: async () => { for (let k = 0; k < 50 && pzMorphBezig; k++) if (!await wacht(100)) return;   /* een lopende 2D-overgang van de vorige stap eerst laten aflopen */
          for (;;) { terugNaarStart(); if (!await wacht(900)) return; if (document.getElementById('stage').classList.contains('mode-2d')) { vrij(() => wissel(false)); if (!await wacht(300)) return; }
          for (const [p, op, d] of [[[2, 0, 2], 0, -1], [[2, 0, 1], 1, 1]]) { naastRimpel(p, op); if (!await wacht(450)) return;
            if (await loop(p, false, 330) === false) return; if (!await wacht(220)) return; vrij(() => ga([0, 0, d])); if (!await wacht(1400)) return; }
          rondeKlaar(); if (!await wacht(700)) return; } } },
      { vis: 'tik', demo: async () => { terugNaarStart(); if (!await wacht(500)) return;
          for (;;) { for (const p of [[2, 1, 2], [0, 0, 2]]) { rimpel(p); if (!await wacht(350)) return; if (await loop(p, false, 260) === false) return; if (!await wacht(1100)) return; } rondeKlaar(); } } },
      { vis: 'reset', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(700)) return;   /* v035: Nieuw: een stukje lopen, de knop, dan begint het opnieuw (in de uitleg blijft het doolhof hetzelfde; in het spel komt er een nieuw) */
          const r = pzRoute(pos, exit, true) || []; for (const i of r.slice(0, 2)) { const w = worldDelta(i), id = demo.id; vrij(() => ga(w)); if (!await wacht(380) || id !== demo.id) return; }
          if (!await wacht(700)) return; knop('.k-nieuw', 320); PZ_GELUID('reset'); if (!await wacht(1400)) return; rondeKlaar(); } } },
      { vis: 'stappen', demo: async () => { for (;;) { terugNaarStart(); const el = () => document.querySelector('#pzUitleg .pu-teller .st-n'); if (el()) el().textContent = '0'; if (!await wacht(900)) return;   /* v035: stappentelling: de bal loopt, het getal telt mee (demo-stappen tellen niet echt) */
          const r = pzRoute(pos, exit, true) || []; let n = 0; for (const i of r) { const w = worldDelta(i), id = demo.id; vrij(() => ga(w)); n++; if (el()) el().textContent = n; if (!await wacht(420) || id !== demo.id) return; }
          PZ_GELUID('finish'); rondeKlaar(); if (!await wacht(1500)) return; } } },
      { vis: 'fin', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(700)) return; if (await loop(exit, true, 300) === false) return; PZ_GELUID('finish'); rondeKlaar(); if (!await wacht(1600)) return; } } }],
    een: [
      { vis: 'band', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(900)) return;
          const j = pijlVoor([1, 0, 0]); if (j >= 0) knop('.k' + j, 360, 'nee'); await botsing([1, 0, 0]); if (!await wacht(450)) return; await botsing([1, 0, 0]); rondeKlaar(); if (!await wacht(1100)) return; } } },
      { vis: 'wis', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(700)) return;
          for (const d of [[0, 1, 0], [0, 1, 0]]) { vrij(() => ga(d)); if (!await wacht(420)) return; }   // het zijpad in, op het wisselvak
          if (!await wacht(900)) return;
          for (const d of [[0, -1, 0], [0, -1, 0], [1, 0, 0], [1, 0, 0], [0, 1, 0], [0, 1, 0]]) { vrij(() => ga(d)); if (!await wacht(420)) return; }   // er weer uit, over de x-baan en over de y-baan (die is niet omgekeerd)
          rondeKlaar(); if (!await wacht(1400)) return; } } },
      { vis: 'band', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(800)) return; if (await loop(exit, true, 300) === false) return; PZ_GELUID('finish'); rondeKlaar(); if (!await wacht(1500)) return; } } }],   /* v007: finishgeluid */
    cil: [
      { vis: 'cil', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(800)) return;
          vrij(() => ga([1, 0, 0])); if (!await wacht(600)) return; vrij(() => ga([-1, 0, 0])); if (!await wacht(600)) return;
          const j = pijlVoor([0, 1, 0]); if (j >= 0) knop('.k' + j, 360, 'nee'); await botsing([0, 1, 0]); if (!await wacht(400)) return; await botsing([0, 1, 0]); rondeKlaar(); if (!await wacht(1000)) return; } } },
      { vis: 'draaivak', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(700)) return;   /* v030: grijze draaivakken */
          for (const d of [[1, 0, 0], [1, 0, 0]]) { vrij(() => ga(d)); if (!await wacht(520)) return; }   // op het eerste draaivak: kwartslag, het vak wordt grijs
          if (!await wacht(800)) return;
          for (const d of [[0, 1, 0], [0, 1, 0]]) { vrij(() => ga(d)); if (!await wacht(520)) return; }   // op het tweede draaivak: kwartslag, dat wordt grijs en het eerste is weer rood
          if (!await wacht(800)) return;
          for (const d of [[-1, 0, 0], [-1, 0, 0]]) { vrij(() => ga(d)); if (!await wacht(480)) return; }
          if (!await wacht(500)) return;
          for (const d of [[1, 0, 0], [1, 0, 0]]) { vrij(() => ga(d)); if (!await wacht(480)) return; }   // terug over het grijze draaivak: er gebeurt niets
          rondeKlaar(); if (!await wacht(1400)) return; } } },
      { vis: 'laag', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(800)) return; if (await loop(exit, true, 380) === false) return; PZ_GELUID('finish'); rondeKlaar(); if (!await wacht(1500)) return; } } }] };
  STAPPEN.blok = [   /* v007: grijze schuifblokken (BAK.blok) */
    { vis: 'blok', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(900)) return;
        const j = pijlVoor([1, 0, 0]); if (j >= 0) knop('.k' + j); vrij(() => ga([1, 0, 0])); if (!await wacht(1000)) return;   // het blok één vak opschuiven
        if (j >= 0) knop('.k' + j, 360, 'nee'); await botsing([1, 0, 0]); if (!await wacht(450)) return; await botsing([1, 0, 0]);   // verder kan niet: erachter staat een muur
        rondeKlaar(); if (!await wacht(1200)) return; } } },
    { vis: 'tegel', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(800)) return;
        for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0]]) { const j = pijlVoor(d); if (j >= 0) knop('.k' + j); vrij(() => ga(d)); if (!await wacht(600)) return; }   // duwen, terug, op het schuifvak: het blok glijdt over het gat naar de rand
        if (!await wacht(1500)) return; rondeKlaar(); if (!await wacht(500)) return; } } },
    { vis: 'gat', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(800)) return; if (await blokLoop(340) === false) return; PZ_GELUID('finish'); rondeKlaar(); if (!await wacht(1500)) return; } } }];
  STAPPEN.knop = [   /* v022: blokken met nummerknoppen (BAK.knop) */
    { vis: 'knop', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(900)) return;
        for (const d of [[1, 0, 0], [0, 1, 0]]) { const j = pijlVoor(d); if (j >= 0) knop('.k' + j); vrij(() => ga(d)); if (!await wacht(700)) return; }   // het blok op de knop: deur 1 gaat open
        if (!await wacht(1800)) return; rondeKlaar(); if (!await wacht(300)) return; } } },
    { vis: 'deur', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(800)) return;
        for (const d of [[1, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, -1]]) { const j = pijlVoor(d); if (j >= 0) knop('.k' + j); vrij(() => ga(d)); if (!await wacht(d[2] ? 1400 : 700)) return; }   // door de open muur en het open gat naar beneden
        rondeKlaar(); if (!await wacht(500)) return; } } },
    { vis: 'fin', demo: async () => { for (;;) { terugNaarStart(); if (!await wacht(800)) return; if (await blokLoop(340) === false) return; PZ_GELUID('finish'); rondeKlaar(); if (!await wacht(1500)) return; } } }];
  // v007: de oplossing van de schuifblokken lopen (duwen en schuifvakken tellen mee); na een schuifvak even wachten tot de blokken stilstaan
  const blokLoop = async ms => {   /* v013: zelfherstellend (zie loop): het plan komt steeds uit de actuele stand van bal en blokken */
    const id = demo.id; let fout = 0;
    for (let ronde = 0; ronde < 60; ronde++) {
      const r = pzBlokOplossing(); if (!r || !r.length) return true;
      for (const d of r) { const w = PZ_BLOKR.DIRS[d], n = [pos[0] + w[0], pos[1] + w[1], pos[2] + w[2]], tg = pzTegelOp(n); vrij(() => ga(w)); const j = pijlVoor(w);
        if (d >= 4) knop(d === 4 ? '.k-op' : '.k-neer'); else if (j >= 0) knop('.k' + j);
        if (!await wacht(tg ? ms + 650 : ms) || id !== demo.id) return false;
        if (key(pos) !== key(n)) { if (++fout > 6) return true; if (fout % 3 === 0) terugNaarStart(); break; } } }
    return true; };
  let uitlegSoort = null, uitlegStap = 0, naUitleg = null, hulp = false, hulpL = [], hulpI = 0;   /* v008: hulpL = alle uitlegstappen tot het huidige level ([soort, stap]), hulpI = de stap die nu open staat */
  const hulpZet = () => { uitlegSoort = hulpL[hulpI][0]; uitlegStap = hulpL[hulpI][1]; };   /* v002 (websiteversie): hulp = de knop How to play: alleen de kaarten van de basisuitleg, zonder demo's en zonder iets aan het doolhof te veranderen */
  /* v007: mini-knoppen op schaal van de echte: zelfde verhouding tussenruimte/knop en hoekradius/knop (30 px = één echte pijlknop) */
  const miniMaat = () => { const b = document.getElementById('dir0'), B = b && b.offsetWidth, G = window.PZ_SNAP_INFO && PZ_SNAP_INFO.G; if (!B || !(G >= 0)) return;
    const k = 30 / B; kaart.style.setProperty('--pu-gap', (G * k).toFixed(2) + 'px'); kaart.style.setProperty('--pu-r', ((parseFloat(getComputedStyle(b).borderTopLeftRadius) || 0) * k).toFixed(2) + 'px'); };
  /* v038 (Duncan): plattegrond en 3D-doolhof bij de uitleg 'witte pijltjes': desktop onder elkaar (het doolhof schaalt en gaat omhoog, dan verschijnt de
     plattegrond eronder); telefoon naast elkaar (het doolhof gaat naar rechts, dan verschijnt de plattegrond links). Bij de volgende stap omgekeerd. */
  const isoDoos = () => { if (!passages || !window.PZ_ISO_KLIENT) return null; const m = PZ_ISO_KLIENT(1, 1, 1), e = PZ_ISO_KLIENT(3, 1, 1); return { cx: m[0], cy: m[1], w: Math.hypot(e[0] - m[0], e[1] - m[1]) }; };   /* v040: het beeld zelf meten (midden en maat van het getekende doolhof), niet het vak eromheen */
  let naastWil = false, naastT = 0;
  const naastLay = (wil, nW) => { if (wil && !(nW > 40)) { const c = document.getElementById('gl3d'); if (!c || c.getBoundingClientRect().width < 1 || !isoDoos() || isoDoos().w < 1) { requestAnimationFrame(() => { if (naastWil) naastLay(wil, (nW || 0) + 1); }); return; } }   /* v040: wacht tot het 3D-doolhof zichtbaar is: dan schuift het vanaf waar het staat */
    if (wil) naastMeet(); window.PZ_NAAST_ONDER = window.PZ_NAAST_RECHTS = false; window.PZ_NAAST_WIL = wil; window.PZ_MARGE_UIT = wil; if (kaart.hidden) return;   /* v041: zie naastPlek */
    /* v039 (Duncan): het doolhof schuift en schaalt met een beweging naar zijn nieuwe plek (FLIP: de nieuwe indeling meteen, het beeld animeert van de oude plek en maat) */
    const g = document.getElementById('maze-game'), b0 = isoDoos(), gr0 = g.getBoundingClientRect(); g.style.transition = 'none'; kaartIndeling(true); void g.offsetWidth; setTimeout(() => { g.style.transition = ''; g.style.transformOrigin = ''; }, 900);
    if (!b0 || b0.w < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    /* v041: meteen tekenen op de nieuwe maat (PZ_TEKEN_NU, basismodel v105) en dan vanaf het oude beeld bewegen: geen tussenbeeld meer */
    if (window.PZ_TEKEN_NU) PZ_TEKEN_NU(); const b1 = isoDoos(); if (!b1 || b1.w < 1) return;
    const k = b0.w / b1.w, tx = b0.cx - b1.cx, ty = b0.cy - b1.cy, gr = g.getBoundingClientRect(), mx = new DOMMatrix(getComputedStyle(g).transform); g.style.transformOrigin = `${b1.cx - gr.left + mx.m41}px ${b1.cy - gr.top + mx.m42}px`;   /* de vaste verschuiving (transform) van het vak schaalt mee: daarvoor de + m41/m42 */
    if (Math.abs(k - 1) < .01 && Math.abs(tx) < 1 && Math.abs(ty) < 1) return;
    const tb = g.style.translate ? ['0px', '50%'] : ['0px', '0px']; g.animate([{ translate: `calc(${tb[0]} + ${tx}px) calc(${tb[1]} + ${ty}px)`, scale: String(k) }, { translate: `${tb[0]} ${tb[1]}`, scale: '1' }], { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)' }); };
  const naastVolg = wil => { if (wil === naastWil) return; naastWil = wil; clearTimeout(naastT);
    if (wil) { naastLay(true); naastT = setTimeout(() => { if (naastWil) naastZet(true); }, 900); }
    else { naastZet(false); naastT = setTimeout(() => { if (!naastWil) naastLay(false); }, 350); } };
  const toonStap = () => { miniMaat(); const L = T(), S = STAPPEN[uitlegSoort], st = S[uitlegStap], NN = hulp ? hulpL.length : S.length, II = hulp ? hulpI : uitlegStap;
    naastVolg(!hulp && !!st.naast);   /* v038 (Duncan): eerst het doolhof verplaatsen, dan pas de plattegrond; bij de volgende stap omgekeerd */ const tx = (uitlegSoort === 'basis' ? L.b : uitlegSoort === 'cil' ? L.c : uitlegSoort === 'blok' ? L.k : uitlegSoort === 'knop' ? L.q : L.e)[uitlegStap];
    const vis = kaart.querySelector('.pu-vis'); vis.innerHTML = VIS[st.vis](); visZoom(vis);
    const kl = vis.querySelector('.klik'); if (kl && st.klik && !hulp) kl.onclick = () => { if (kl.closest('.pz-kopie') && window.pzKnopDruk) pzKnopDruk(kl, 220); else { kl.classList.add('druk'); setTimeout(() => kl.classList.remove('druk'), 220); } st.klik(); };
    kaart.querySelector('.pu-titel').textContent = tx[0]; kaart.querySelector('.pu-zin').textContent = tx[1]; kaart.querySelector('.pu-toets').textContent = tx[2] || '';
    const tk = kaart.querySelector('.pu-tekst'); tk.classList.remove('pu-stap'); void tk.offsetWidth; tk.classList.add('pu-stap');
    kaart.querySelector('.pu-skip').textContent = L.skip; { const x = kaart.querySelector('.pu-sluit'); if (x) { const t = (window.PZ_HULP_SLUIT && PZ_HULP_SLUIT[window.PZ_TAAL || 'en']) || 'Close'; x.setAttribute('aria-label', t); x.title = t; } }   /* v031 */ kaart.querySelector('.pu-volg').textContent = II === NN - 1 ? ((hulp && window.PZ_HULP_SLUIT && PZ_HULP_SLUIT[window.PZ_TAAL || 'en']) || L.start) : L.volg;
    kaart.querySelector('.pu-skip').style.visibility = II === NN - 1 ? 'hidden' : '';
    { const tg = kaart.querySelector('.pu-terug'); tg.textContent = L.terug; tg.hidden = II === 0; }   /* v042: Back (niet bij de eerste stap) */
    kaart.querySelector('.pu-stip').innerHTML = NN > 9 || kaart.classList.contains('kort') /* v018: telefoon: teller in plaats van stippen, zo passen de knoppen op één rij */ ? `<b class="pu-tel">${II + 1} / ${NN}</b>` : (hulp ? hulpL : S).map((_, i) => `<i class="${i === II ? 'aan' : ''}"></i>`).join('');
    window.PZ_UITLEG_STAP = uitlegSoort + ':' + uitlegStap;
    stopDemo(); const idD = demo.id; let nogmaals = 5;
    const startDemo = () => { Promise.resolve(st.demo()).catch(e => { try { console.warn('[v013] demo hervat na fout', e); } catch (_) {} if (nogmaals-- > 0) setTimeout(() => { if (idD === demo.id) startDemo(); }, 800); }); };   /* v013 */
    if (!hulp) startDemo(); };
  /* v032/v033 (Duncan): het uitlegdoolhof schuift altijd naar links weg (niet omhoog: dat ging achter het logo langs). PZ_WEG_AN (met dx) houdt het daar
     vast: overgang() (basismodel v099) laat het dan op die plek en laat het volgende doolhof vallen. */
  const doolhofLinks = klaar => { if (window.PZ_ALLE) PZ_ALLE.uit(); const els = [document.getElementById('gl3d'), document.getElementById('plan')].filter(Boolean);
    window.PZ_WEG_AN = els.map(el => { const r = el.getBoundingClientRect(), dx = -Math.ceil(Math.max(r.right, 0) + 40), b0 = el.style.transform || '';
      return { el, dx, dy: 0, a: el.animate([{ transform: `translate3d(0,0,0) ${b0}` }, { transform: `translate3d(${dx}px,0,0) ${b0}` }], { duration: 520, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }) }; });
    document.body.classList.add('pz-doolhof-weg'); setTimeout(klaar, 520); };
  const uitlegKlaar = () => { if (hulp) { hulpDicht(); return; }   /* v002: How to play sluiten; v028: terug naar het spel (hulpDicht) */
    stopDemo(); naastZet(false); kaart.classList.remove('in'); kaart.classList.add('uit'); terugNaarStart();
    stand.gezien[uitlegSoort] = 1; bewaar(); window.PZ_UITLEG_STAP = null;
    setTimeout(() => { kaart.hidden = true; kaart.classList.remove('uit'); }, 430);
    const f = naUitleg; naUitleg = null;
    if (f && document.body.classList.contains('uitleg') && document.getElementById('gl3d') && !(window.PZ_BEZIG && PZ_BEZIG())) doolhofLinks(f);   /* v033 (Duncan): ook na de eerste uitleg schuift het uitlegdoolhof naar links weg */
    else if (f) f(); };
  kaart.querySelector('.pu-volg').onclick = () => { if (kaart.hidden || kaart.classList.contains('uit')) return; if (hulp && hulpI < hulpL.length - 1) { hulpI++; hulpZet(); toonStap(); return; } if (hulp) { uitlegKlaar(); return; } if (uitlegStap < STAPPEN[uitlegSoort].length - 1) { uitlegStap++; toonStap(); } else uitlegKlaar(); };
  kaart.querySelector('.pu-skip').onclick = () => { if (!kaart.hidden && !kaart.classList.contains('uit')) uitlegKlaar(); };
  kaart.querySelector('.pu-terug').onclick = () => { if (kaart.hidden || kaart.classList.contains('uit') || (hulp ? hulpI : uitlegStap) <= 0) return; if (hulp) { hulpI--; hulpZet(); } else uitlegStap--; toonStap(); };   /* v042: terug naar de vorige stap */
  /* v072 (Playables: Esc sluit een venster, en Esc nooit tegenhouden met preventDefault): Esc = Overslaan (op de laatste stap: Start). Niet als het taalmenu open is. */
  addEventListener('keydown', e => { if (e.key !== 'Escape' || e.repeat || kaart.hidden || kaart.classList.contains('uit') || !document.body.contains(kaart)) return;
    const tw = document.getElementById('pzTaalW'); if (tw && tw.classList.contains('open')) return; uitlegKlaar(); });
  const startKaart = (soort, klaar) => { uitlegSoort = soort; uitlegStap = 0; naUitleg = klaar; rotStart = rot;
    kaart.hidden = false; kaart.classList.remove('uit'); kaart.classList.add('in'); plaatsKaart(); toonStap(); };

  /* v028 (Duncan): Instructions tijdens het spel. Eerst schuiven de knoppen weg, dan het doolhof naar beneden het beeld uit; dan valt het uitlegdoolhof
     van boven in het midden en schuift het naar links voor de kaart, net als bij de eerste uitleg. De Instructions-knop blijft staan: nog eens klikken
     (of Sluiten, of Esc) brengt je terug naar het spel, precies waar je was (plek van de bal, blokken, banen, rolas: hulpTerug). */
  let hulpTerug = null, herstelNa = null; window.PZ_HULP_OPEN = false;
  const standNu = () => ({ d: window.PZ_LEVEL_D, pos: [...pos], rot, viewZ, won, i: huidig, een: { par: PZ_EEN.par, grijs: PZ_EEN.grijs }, cil: { o: PZ_CIL.o, grijs: PZ_CIL.grijs, psi: PZ_CIL.psi },
    blok: PZ_BLOK.aan ? PZ_BLOK.blokken.map(c => c.slice()) : null });
  PZ_LAAD_HAAK.push(() => { const h = herstelNa; if (!h) return; herstelNa = null;
    pos = [...h.pos]; rot = h.rot; viewZ = h.viewZ; won = h.won;
    if (PZ_EEN.aan) { PZ_EEN.par = h.een.par; PZ_EEN.grijs = h.een.grijs; PZ_EEN.vorm++; PZ_EEN.id++; }
    if (PZ_CIL.aan) { PZ_CIL.o = h.cil.o; PZ_CIL.grijs = h.cil.grijs; PZ_CIL.psi = PZ_CIL.psiVan = h.cil.psi; PZ_CIL.vorm++; PZ_CIL.id++; }
    if (PZ_BLOK.aan && h.blok) { const B = PZ_BLOK; B.blokken = h.blok.map(c => c.slice()); B.anim = B.blokken.map(() => null); B.m = B.mZicht = pzGedrukt(); B.mId++; B.vorm++; pzBlokNieuw(); } });
  const doolhofOmlaag = klaar => { if (window.PZ_ALLE) PZ_ALLE.uit(); document.body.classList.add('pz-doolhof-weg');
    window.PZ_WEG_AN = [document.getElementById('gl3d'), document.getElementById('plan')].filter(Boolean).map(el => { const r = el.getBoundingClientRect(), dy = Math.ceil(Math.max(innerHeight - r.top, 0) + 40), b0 = el.style.transform || '';
      return { el, dy, a: el.animate([{ transform: `translate3d(0,0,0) ${b0}` }, { transform: `translate3d(0,${dy}px,0) ${b0}` }], { duration: 560, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }) }; });
    setTimeout(klaar, 560); };
  /* v028 (Duncan): bij de instructies tijdens het spel schuiven alle knoppen als één geheel recht naar beneden weg en later recht omhoog terug (sneller dan
     één voor één). De pijltjes op het canvas volgen de groep vanzelf (na-motor.html meet de groep elk beeld). */
  let blokWeg = null;   /* de weg-animatie blijft staan (buiten beeld) tot de knoppen terugkomen: geen flits tussendoor */
  const knoppenBlok = (weg, klaar) => { const mc = document.querySelector('.maze-controls'), B = document.body; if (!mc) { if (klaar) klaar(); return; }
    const oud = blokWeg; blokWeg = null; if (!weg && oud) oud.cancel();   /* eerst terug op de plek meten (zelfde beeld, geen flits) */
    const dy = Math.ceil(Math.max(innerHeight - mc.getBoundingClientRect().top, 0) + 40);
    const a = mc.animate(weg ? [{ transform: 'none' }, { transform: `translateY(${dy}px)` }] : [{ transform: `translateY(${dy}px)` }, { transform: 'none' }],
      { duration: weg ? 380 : 520, easing: weg ? 'cubic-bezier(.5,0,.9,.6)' : 'cubic-bezier(.2,.7,.3,1)', fill: weg ? 'forwards' : 'backwards' });
    if (weg) blokWeg = a; else B.classList.remove('pz-knoppen-uit');
    /* de schuine pijltjes staan op een eigen canvas dat met het 3D-beeld wordt bijgewerkt; tijdens deze beweging elk beeld zelf bijwerken, anders lopen ze achter */
    const tot = performance.now() + (weg ? 380 : 520) + 400; const volg = () => { if (window.PZ_RASTER_NU) PZ_RASTER_NU(); if (performance.now() < tot) requestAnimationFrame(volg); }; requestAnimationFrame(volg);
    a.onfinish = () => { if (weg && blokWeg === a) { B.classList.add('pz-knoppen-uit');   /* weg: verborgen (ook de pijltjes) tot ze terugkomen */
        /* blijven 'lopen' buiten beeld: zolang er een animatie loopt, meet het basismodel (snap) de knoppen niet; anders trok het de pijltjes het beeld in */
        blokWeg = mc.animate([{ transform: `translateY(${dy}px)` }, { transform: `translateY(${dy}px)` }], { duration: 1e9 }); a.cancel(); } if (klaar) klaar(); }; };
  const hulpOpen = () => { const B = document.body, s = REEKS[huidig];
    if (!kaart.hidden || B.classList.contains('uitleg') || !B.classList.contains('gespeeld') || (window.PZ_BEZIG && PZ_BEZIG()) || !s || !s.n || window.PZ_EINDE) return false;
    hulp = true; hulpL = []; REEKS.forEach((r, i) => { if (r.uitleg && i <= Math.max(huidig, 0) && STAPPEN[r.uitleg]) STAPPEN[r.uitleg].forEach((_, k) => hulpL.push([r.uitleg, k])); }); if (!hulpL.length) STAPPEN.basis.forEach((_, k) => hulpL.push(['basis', k])); hulpI = 0; hulpZet();
    hulpTerug = standNu(); window.PZ_HULP_OPEN = true; verbergLvl(); B.classList.add('uitleg');   /* uitleg: de speeltijd en de stappen staan stil */
    const later = !kaartPlan().mob && kaartPlan().naast;
    const verder = () => doolhofOmlaag(() => overgang(() => { if (later) kaartMidden(); else ruimteKaart(true); return { ...BAK[hulpL[0][0]] }; }, null,
      { knoppenIn: false, samen: true, stil: true, geland: () => { if (!hulp) return; toonLvl(T().uitleg, '', '');   /* v034: tijdens het spel vallen doolhof, bal en finish tegelijk */
        const kaartOpen = () => { if (hulp) startKaart(uitlegSoort, null); };
        if (later) setTimeout(() => { if (!hulp) return; kaartLinks(); setTimeout(kaartOpen, 750); }, 400); else kaartOpen(); } }));
    knoppenBlok(true, verder); return true; };
  const hulpDicht = () => { if (!window.PZ_HULP_OPEN || (window.PZ_BEZIG && PZ_BEZIG())) return; hulp = false; window.PZ_HULP_OPEN = false; stopDemo(); naastZet(false);
    kaart.classList.remove('in'); kaart.classList.add('uit'); window.PZ_UITLEG_STAP = null; setTimeout(() => { kaart.hidden = true; kaart.classList.remove('uit'); }, 430); verbergLvl();
    const h = hulpTerug; hulpTerug = null; if (!h || !h.d) { kaartIndeling(false); document.body.classList.remove('uitleg'); return; }
    /* v028 (Duncan): het speldoolhof wordt niet opnieuw gemaakt en valt niet opnieuw: het uitlegdoolhof gaat omhoog weg en het speldoolhof (zoals je het
       liet, hulpTerug) schuift van onder terug omhoog. Daarna komen de knoppen. */
    window.PZ_NIEUW = true;   /* niet bewegen en geen stap tellen tot het doolhof staat */
    doolhofLinks(() => { const B = document.body, g = document.getElementById('maze-game'); g.style.transition = 'none'; ruimteKaart(false); void g.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = ''; }));   /* recht omhoog: geen schuiven naar het midden */ B.classList.remove('uitleg'); herstelNa = h; pzLaadDoolhof(h.d);
      if (window.PZ_VAL_TOON) PZ_VAL_TOON(); if (window.PZ_FIN_IN) PZ_FIN_IN(1);
      const weg = window.PZ_WEG_AN || []; window.PZ_WEG_AN = null; B.classList.remove('pz-doolhof-weg'); weg.forEach(x => x.a.cancel());
      /* v033 (Duncan): het speldoolhof wacht eerst onder het beeld tot de indeling (positie naar het midden, schaal) klaar is, en schuift dan pas omhoog */
      const els = [document.getElementById('gl3d'), document.getElementById('plan')].filter(Boolean), onder = els.map(el => { const b0 = el.style.transform || '';
        return el.animate([{ transform: `translate3d(0,${innerHeight + 200}px,0) ${b0}` }, { transform: `translate3d(0,${innerHeight + 200}px,0) ${b0}` }], { duration: 1e9 }); });
      const t0 = performance.now(); let x0 = null, vast = 0;
      const wacht = () => { const g = document.getElementById('gl3d'), x = g ? Math.round(g.offsetLeft * 2 + g.offsetWidth) : 0; vast = x === x0 ? vast + 1 : 0; x0 = x;
        if ((vast >= 8 && performance.now() - t0 > 250) || performance.now() - t0 > 1500) { omhoog(); return; } requestAnimationFrame(wacht); };
      const omhoog = () => { onder.forEach(a => a.cancel());
        els.forEach(el => { const r = el.getBoundingClientRect(), dy = Math.ceil(Math.max(innerHeight - r.top, 0) + 40), b0 = el.style.transform || '';
          el.animate([{ transform: `translate3d(0,${dy}px,0) ${b0}` }, { transform: `translate3d(0,0,0) ${b0}` }], { duration: 650, easing: 'cubic-bezier(.2,.7,.3,1)' }); });
        setTimeout(klaarNa, 680); };
      requestAnimationFrame(wacht);
      const klaarNa = () => { window.PZ_NIEUW = false; knoppenBlok(false); const s = REEKS[h.i];
        if (s && s.n) { const L = T(); toonLvl(L.lv + ' ' + levelNr(h.i), `${s.n}×${s.n}×${s.n}`, [s.een && 'een', s.cil && 'cil', s.knop && 'knop', s.blok && 'blok'].filter(Boolean).join(' ')); } tekenStap(); }; }); };
  window.PZ_HULP = () => { if (window.PZ_HULP_OPEN) { hulpDicht(); return true; } return hulpOpen(); };   /* v028: de knop opent en sluit */

  /* ---------- ontgrendeld ---------- */
  const ontg = document.createElement('div'); ontg.id = 'pzOntgrendel'; ontg.hidden = true; document.body.appendChild(ontg);
  let ontgId = 0;
  const toonOntgrendel = (naam, klaar) => { const L = T(), id = ++ontgId; ontg.innerHTML = `<div class="on-k">🔓 ${L.ontg}</div><div class="on-t">${naam}</div>`; ontg.hidden = false;
    ontg.classList.remove('aan'); void ontg.offsetWidth; ontg.classList.add('aan'); PZ_GELUID('unlock');
    setTimeout(() => { if (id !== ontgId) return; ontg.hidden = true; ontg.classList.remove('aan'); if (klaar) klaar(); }, 2400); };

  /* ---------- verloop ---------- */
  let huidig = -1;
  /* v043: telefoon: tijdens de uitleg houdt de indeling ruimte vrij boven de knoppen voor de (compacte) kaart, zodat hij het doolhof niet bedekt (PZ_ONDER_RUIMTE, basismodel).
     Het doolhof krijgt die indeling al bij het opbouwen (in de overgang), dus het verspringt niet. */
  const ruimteKaart = aan => kaartIndeling(aan);   /* v018: zie kaartIndeling (was: PZ_ONDER_RUIMTE voor de compacte kaart) */
  let naarId = 0;   /* v045: springt de ontwikkelbalk naar een andere stap terwijl een doolhof nog valt, dan opent de oude overgang geen uitlegkaart of levellabel meer */
  let minLaad;   /* v025 (Duncan): na Play staat de laadtekst minstens 3 s, ook als het doolhof al klaar is (langzame telefoons) */
  const naar = (i, knop = false) => {   /* v020: knop = de knoppen schuiven in als het doolhof geland is (eerste level na Play of na een uitleg) */
    if (i >= REEKS.length) i = REEKS.length - 1;
    const id = ++naarId; if (blokWeg) { blokWeg.cancel(); blokWeg = null; }   /* v028 */
    if (window.PZ_AUTO) PZ_AUTO.stop();   /* zelf oplossen (ontwikkelbalk) stoppen */
    huidig = i; stand.stap = i; bewaar(); window.PZ_STAP = i;
    const s = REEKS[i], ml = minLaad; minLaad = undefined;
    if (s.uitleg) {
      if (stand.gezien[s.uitleg] && stand.overslaan) { naar(i + 1, knop); return; }
      knoppenUit(); verbergLvl(); PZ_MUZIEK_STOP(900);   /* v031: tijdens de uitleg de muziek zonder slagwerk; v082: eerst uitvagen, na het landen een nieuw rustig muziekje */
      /* v027 (Duncan): naast elkaar (desktop) valt het doolhof eerst in het midden, dan komen de knoppen en het menu, en dan schuiven doolhof en knoppen
         samen naar links voor de uitlegkaart. Op de telefoon (kaart eronder) blijft het zoals het was. */
      const later = !kaartPlan().mob && kaartPlan().naast;
      if (window.PZ_KNOPPEN_UIT) PZ_KNOPPEN_UIT();   /* v028 (Duncan): navigatieknoppen pas na de uitleg, als je speelt */
      overgang(() => { document.body.classList.add('uitleg'); if (later) kaartMidden(); else ruimteKaart(true); return { ...BAK[s.uitleg] }; }, null,
        { knoppenIn: false, minLaad: ml, geland: () => { if (id !== naarId) return; muziekNa(id, 0, true); const naam = s.uitleg === 'een' ? T().een : s.uitleg === 'cil' ? T().cil : s.uitleg === 'blok' ? T().blok : s.uitleg === 'knop' ? T().knop : '';
          toonLvl(T().uitleg, naam, s.uitleg === 'basis' ? '' : s.uitleg);   // kaart zodra de bal geland is (finish schuift nog in)
          const verder0 = () => { if (id === naarId) startKaart(s.uitleg, () => naar(i + 1, true)); };
          const verder = !later ? verder0 : () => { if (id !== naarId) return; setTimeout(() => { if (id !== naarId) return; kaartLinks(); setTimeout(verder0, 750); }, 1000); };   /* v027: eerst het menu, dan naar links (0,7 s), dan de kaart; v028: zonder knoppen, schaal blijft gelijk */
          if (s.uitleg !== 'basis') toonOntgrendel(naam, verder); else verder(); } });
      return; }
    if (s.einde) { einde(); return; }
    PZ_MUZIEK_STOP(900);   /* v031; v082: het oude muziekje vaagt uit, na het landen komt een nieuw */
    overgang(() => { ruimteKaart(false); return maakLevel(s); }, () => { window.PZ_STUITER_PLAN && PZ_STUITER_PLAN(); },
      { knoppenIn: true, minLaad: ml, bijStart: () => { if (knop) document.body.classList.remove('uitleg'); }, geland: () => { if (id !== naarId) return; muziekNa(id, AANTAL_LV > 1 ? (levelNr(i) - 1) / (AANTAL_LV - 1) : 0, false); const L = T(); toonLvl(L.lv + ' ' + levelNr(i), `${s.n}×${s.n}×${s.n}`, [s.een && 'een', s.cil && 'cil', s.knop && 'knop', s.blok && 'blok'].filter(Boolean).join(' ')); window.PZ_INTRO_BEZIG = false; tekenStap(); } });
  };
  const winVak = () => { let w = document.getElementById('pzWin'); if (!w) { w = document.createElement('div'); w.id = 'pzWin'; document.getElementById('done').appendChild(w); } return w; };   // originele inhoud van #done blijft (renderAll gebruikt #code)
  /* ---------- v035: stappen en tijd (levens en timer zijn weg). Rechtsboven staat het aantal stappen; na het laatste level zie je je tijd en stappen.
     Een stap = één vak verder (ook omhoog/omlaag), met toets, knop, tikken of slepen. Niet geteld: de demo's in de uitleg en zelf oplossen (ontwikkelbalk).
     De tijd loopt alleen als je speelt (niet in de uitleg, tijdens laden, bij pauze of als de pagina verborgen is). Een nieuw doolhof (knop Nieuw) telt gewoon door.
     Bewaard met de rest van de voortgang (stand.sc) en de beste score (stand.beste: stappen, ms); een scorebord komt later. ---------- */
  const sc = { st: 0, ms: 0, pauze: false };
  const stapEl = document.createElement('div'); stapEl.id = 'pzStap'; stapEl.setAttribute('aria-hidden', 'true'); stapEl.innerHTML = '<span class="st-l"></span><b class="st-n">0</b>'; document.body.appendChild(stapEl);
  /* v081 (Duncan): onder de stappen je beste score (minste stappen voor het hele spel, uit de opgeslagen voortgang); alleen als die er is */
  const besteEl = document.createElement('div'); besteEl.id = 'pzBest'; besteEl.setAttribute('aria-hidden', 'true'); besteEl.innerHTML = '<span class="st-l"></span><b class="st-n"></b>'; document.body.appendChild(besteEl);
  const inLevelNu = () => { const s = REEKS[huidig], B = document.body; return !!(s && s.n) && B.classList.contains('gespeeld') && !B.classList.contains('uitleg') && !window.PZ_EINDE; };
  const tijdTekst = ms => { const t = Math.floor(ms / 1000), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), q = String(t % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${q}` : `${m}:${q}`; };
  const tekenStap = () => { const l = stapEl.querySelector('.st-l'), n = stapEl.querySelector('.st-n'), tl = T().stapL.toUpperCase();
    stapEl.classList.toggle('aan', inLevelNu()); if (l.textContent !== tl) l.textContent = tl; if (n.textContent !== String(sc.st)) n.textContent = sc.st;
    const be = Array.isArray(stand.beste) ? stand.beste[0] : null, bl = T().besteH.toUpperCase(), bl0 = besteEl.querySelector('.st-l'), bn = besteEl.querySelector('.st-n');   /* v081 */
    besteEl.classList.toggle('aan', inLevelNu() && be != null); if (be != null) { if (bl0.textContent !== bl) bl0.textContent = bl; if (bn.textContent !== String(be)) bn.textContent = be; } };
  let lastP = null;
  PZ_LAAD_HAAK.push(() => { lastP = key(pos); });   // een nieuw doolhof: de bal staat weer op de start, dat is geen stap
  PZ_NA_RENDER.push(() => { const k = key(pos); if (k === lastP) return; lastP = k;
    if (!window.PZ_DEMO && !window.PZ_AUTO && inLevelNu() && !PZ_BEZIG() && !window.PZ_NIEUW) { sc.st++; tekenStap(); } });
  let scT = performance.now();
  setInterval(() => { const nu = performance.now(), dt = Math.min(250, nu - scT); scT = nu;
    if (inLevelNu() && !won && !sc.pauze && !window.PZ_GEPAUZEERD && !PZ_BEZIG() && !window.PZ_NIEUW && !window.PZ_VALT && !window.PZ_AUTO) sc.ms += dt; tekenStap(); }, 250);
  const scNul = () => { sc.st = 0; sc.ms = 0; delete stand.sc; tekenStap(); };
  const scBewaar = () => { stand.sc = [sc.st, Math.round(sc.ms)]; };
  const scHerstel = () => { if (Array.isArray(stand.sc) && stand.sc.length === 2) { sc.st = +stand.sc[0] || 0; sc.ms = +stand.sc[1] || 0; } };
  window.PZ_SCORE = sc;   // voor tests
  /* v053: eindscherm in stappen (Duncan): eerst schuift het doolhof omhoog weg, dan gaan de knoppen één voor één weg (andersom dan ze kwamen);
     pas als alles weg is valt het venster omlaag. Daarna: Congratulations! van links en de zin van rechts (tegelijk); Time van links en dan de tijd
     getypt; Steps van links en dan het aantal getypt; Best van links en dan de beste score getypt; als laatste schuift Play again van onder in. */
  let eindId = 0;
  const einde = () => { const B = document.body, mijn = ++eindId; B.classList.add('pz-einde'); window.PZ_EINDE = true; verbergLvl(); tekenStap();
    const L = T(), d = document.getElementById('done'), b = stand.beste, nieuwBeste = !Array.isArray(b) || sc.st < b[0];
    if (nieuwBeste) stand.beste = [sc.st, Math.round(sc.ms)]; scBewaar(); bewaar();   // beste = de minste stappen
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const tik = w => [...String(w)].map(c => `<span class="pz-t">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');   // elk teken staat al op zijn plek (onzichtbaar): typen verschuift niets
    const rij = (k, w, kl) => `<span class="pz-w-r${kl ? ' ' + kl : ''}"><i>${esc(k)}</i><b>${tik(w)}</b></span>`;
    winVak().innerHTML = `<span class="pz-w-t">${esc(L.eind)}</span><span class="pz-w-s">${esc(L.eind2)}</span><span class="pz-w-sc">${rij(L.tijdL, tijdTekst(sc.ms))}${rij(L.stapL, sc.st)}${rij(L.besteL, stand.beste[0] + ' ' + L.stapL.toLowerCase(), nieuwBeste ? 'nw' : '')}</span><span class="pz-w-k"><button type="button" id="pzWeer">${esc(L.weer)}</button></span>`;
    d.classList.add('pz-eind'); d.style.display = 'none';
    const w = document.getElementById('pzWin'), wacht = ms => new Promise(r => setTimeout(r, ms)), nog = () => mijn === eindId && window.PZ_EINDE;
    const weg = [w.querySelector('.pz-w-t'), w.querySelector('.pz-w-s'), ...w.querySelectorAll('.pz-w-r i'), w.querySelector('.pz-w-k')]; weg.forEach(e => e.style.visibility = 'hidden');
    const schuif = (el, van) => { el.style.visibility = ''; return el.animate([{ transform: van, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'backwards' }).finished; };
    const typ = async el => { for (const t of el.querySelectorAll('.pz-t')) { if (!nog()) return; t.classList.add('zicht'); await wacht(70); } };
    (async () => {
      await new Promise(r => PZ_DOOLHOF_WEG(r)); if (!nog()) return;
      await new Promise(r => PZ_KNOPPEN_WEG(r)); if (!nog()) return; await wacht(150); if (!nog()) return;
      d.style.display = 'block'; B.classList.add('gewonnen');
      await d.animate([{ transform: 'translate(-50%, calc(-50% - 100vh))' }, { transform: 'translate(-50%, -50%)' }], { duration: 650, easing: 'cubic-bezier(.3,1.25,.55,1)', fill: 'backwards' }).finished; if (!nog()) return;
      const bw = d.offsetWidth, rijen = [...w.querySelectorAll('.pz-w-r')];
      await Promise.all([schuif(weg[0], `translateX(${-bw}px)`), schuif(weg[1], `translateX(${bw}px)`)]);
      for (const r of rijen) { if (!nog()) return; await schuif(r.querySelector('i'), `translateX(${-bw}px)`); await typ(r.querySelector('b')); await wacht(120); }
      if (!nog()) return; await schuif(weg[weg.length - 1], `translateY(${d.offsetHeight}px)`);
    })();
    document.getElementById('pzWeer').onclick = () => { eindId++; d.style.display = 'none'; d.classList.remove('pz-eind'); document.body.classList.remove('gewonnen', 'pz-einde'); won = false; window.PZ_EINDE = false; stand.overslaan = true; scNul(); bewaar(); naar(1); }; };
  // winst: na renderAll() kijken of de bal op de finish staat (v017: haak; de omhulling van renderAll zit in het basismodel)
  PZ_NA_RENDER.push(() => { if (won && !winGemeld && !window.PZ_DEMO && huidig >= 0 && REEKS[huidig] && REEKS[huidig].n) { winGemeld = true; gewonnen(); } });
  const gewonnen = () => { const L = T(), nr = levelNr(huidig), d = document.getElementById('done'); d.style.animation = ''; d.style.transition = '';
    scBewaar();   /* v035: stappen en tijd mee bewaren met de voortgang */
    if (REEKS[huidig + 1] && REEKS[huidig + 1].einde) { stand.best = Math.max(stand.best || 0, nr); stand.stap = huidig + 1; bewaar(); if (YT) yt(() => YT.engagement.sendScore({ value: stand.best }).catch(() => {})); huidig++; PZ_GELUID('finish'); const hE = huidig; setTimeout(() => { if (huidig === hE) einde(); }, 400); return; }   /* v021: niet als er intussen een andere stap gekozen is */
    stand.best = Math.max(stand.best || 0, nr); stand.stap = huidig + 1; bewaar();
    if (YT) yt(() => YT.engagement.sendScore({ value: stand.best }).catch(() => {}));
    PZ_GELUID('finish'); window.PZ_LEVEL_KLAAR = nr;
    winVak().innerHTML = `<span class="pz-w-t">${L.klaar.replace('{n}', nr)}</span><button type="button" id="pzVolgende">${L.verder} ›</button>`;
    document.getElementById('pzVolgende').onclick = e => { const kn = e && e.currentTarget; if (!kn || kn.dataset.weg) return; kn.dataset.weg = '1'; if (kn.blur) kn.blur();
      /* v019 (Duncan): de gloed van het indrukken duurt even (--lamp-t); ging de knop meteen weg, dan bleef de gloed als een schaduw staan. Eerst de gloed af, dan pas weg. */
      const t = parseFloat(getComputedStyle(kn).getPropertyValue('--lamp-t')) || 600;
      setTimeout(() => { d.style.animation = 'none'; d.style.transition = 'none'; d.style.display = 'none'; winVak().innerHTML = ''; document.body.classList.remove('gewonnen'); won = false; naar(huidig + 1); }, t + 60); }; };   /* v008 (Duncan: na OK blijft een donkere rechthoek van de knop achter): de knop en de kaart direct weg, zonder animatie of overgang, en de focus van de knop af */

  /* ---------- 2D: alle lagen tegelijk en 'naast' (v017: zit in het basismodel, alle-lagen.js) ---------- */
  const inLevel = () => { const s = REEKS[huidig]; if (window.PZ_UITLEG_STAP === 'basis:3' && !PZ_BEZIG()) return true;   // ook in de uitlegstap '3D of plattegrond'
    return !!(s && s.n) && !PZ_BEZIG() && !window.PZ_NIEUW && !document.body.classList.contains('uitleg') && document.body.classList.contains('gespeeld'); };
  const twee = () => document.getElementById('stage').classList.contains('mode-2d');
  /* v029: alle lagen beginnen onder de kop (logo, menu, level en stappen), niet eronder door */
  window.PZ_ALLE_TOP = () => { let b = 0; for (const id of ['pzLogo', 'pzRij', 'pzLvl', 'pzStap']) { const e = document.getElementById(id), r = e && e.getBoundingClientRect(); if (r && r.width && r.top < innerHeight / 3) b = Math.max(b, r.bottom); } return Math.max(b + 12, 12 + 34 + 48 + 12 - 48); };
  /* v029: in de uitleg (kaart rechts naast het doolhof) blijven alle lagen links van de kaart */
  window.PZ_ALLE_RECHTS = () => { const k = document.getElementById('pzUitleg'), r = k && document.body.classList.contains('uitleg') && k.getBoundingClientRect(); return r && r.width && r.left > innerWidth / 3 ? r.left - 16 : innerWidth; };
  window.PZ_ALLE_ONDER = () => { const k = document.getElementById('pzUitleg'), r = k && document.body.classList.contains('uitleg') && k.getBoundingClientRect(); return r && r.width && r.left <= innerWidth / 3 && r.top > innerHeight / 3 ? r.top - 12 : innerHeight; };   /* v029: telefoon: kaart onderaan, lagen erboven */
  const ALLE = pzAlleLagen({ mag: () => inLevel(), tekst: k => T()[k] });
  const { knop: lagenKnop, knopTekst: lagenKnopTekst, naastZet, naastRimpel } = ALLE;


  /* ---------- opstarten: startscherm met het ingebakken 5x5x5-doolhof ---------- */
  resetAsync = function (klaar) { laadDoolhof({ ...BAK.show }); klaar(); };   // het eerste doolhof is ingebakken: geen rekenwerk tijdens het tekenen van het logo
  const play = document.getElementById('pzPlay');
  play.onclick = () => {
    const B = document.body; if (!B.classList.contains('speelklaar') || PZ_BEZIG()) return; B.classList.remove('speelklaar');
    window.PZ_START_VAST = true;   /* v026 (Duncan): de schaal van het startdoolhof blijft gelijk tot het omhoog schuift */
    document.documentElement.classList.add('pz-gespeeld'); B.classList.add('gespeeld');
    if (window.pzLogo && pzLogo.naarHoek) pzLogo.naarHoek();   /* v039: pas nu gaat het logo naar linksboven */
    const t = document.querySelector('.pz-start-titel'); if (t) { t.style.transition = 'opacity .45s'; t.style.opacity = '0'; }
    window.PZ_INTRO_BEZIG = true;
    /* v025: de knoppen weg en de startindeling (wacht) blijft staan tot de overgang begint (PZ_OVERGANG haalt wacht en start-titel weg): zo verspringt het
       startdoolhof niet terwijl het logo naar linksboven gaat. De titel krijgt zijn stijl pas terug als hij weg is. */
    if (window.PZ_KNOPPEN_UIT) PZ_KNOPPEN_UIT();
    const herstel = () => { if (B.classList.contains('start-titel')) { setTimeout(herstel, 100); return; } if (t) { t.style.opacity = ''; t.style.transition = ''; } };
    setTimeout(herstel, 560);
    let i = 0; if (IN_YT && stand.stap > 0 && stand.stap < REEKS.length && stand.gezien.basis) { i = stand.stap; if (REEKS[i].uitleg && stand.gezien[REEKS[i].uitleg]) i++; if (REEKS[i].einde) i = 1; }
    /* v025 (Duncan, langzame telefoons): eerst gaat het logo naar linksboven; pas daarna gaat het startdoolhof weg en wordt het eerste doolhof geladen,
       met de laadtekst (drie puntjes) minstens 3 s in beeld. */
    const lg = document.getElementById('pzLogo'), dur = lg ? Math.max(...getComputedStyle(lg).transitionDuration.split(',').map(x => parseFloat(x) * (x.includes('ms') ? 1 : 1000) || 0)) : 0, id0 = naarId;
    window.PZ_LOGO_BEZIG = true; setTimeout(() => { window.PZ_LOGO_BEZIG = false; }, dur + 80);   /* v026: de menuknoppen wachten op het logo */
    setTimeout(() => { if (naarId !== id0) return; minLaad = 3000; naar(i, i > 0); }, dur + 80);
  };
  // de laadtekst onder het logo: met puntjes, meteen zichtbaar (niet pas na het logo)
  { const it = document.querySelector('#intro .intro-titel'); if (it) { it.classList.remove('intro-knipper'); it.classList.add('pz-laad'); it.innerHTML = laadHtml(); } }

  /* ---------- YouTube: eerste beeld, klaar om te spelen, pauze, geluid, taal ---------- */
  { let gemeld = false; const meld = () => { if (gemeld) return; gemeld = true; window.PZ_FIRST_FRAME = performance.now(); yt(YT && YT.game.firstFrameReady); };
    requestAnimationFrame(() => requestAnimationFrame(meld)); (self.PZ_ECHT_TIMEOUT || setTimeout)(meld, 1000); }   /* v072: ook als er (nog) geen beeld komt, bv. in een verborgen WebView */
  let klaarGemeld = false;
  new MutationObserver(() => { if (!klaarGemeld && document.body.classList.contains('speelklaar')) { klaarGemeld = true; window.PZ_GAME_READY = performance.now(); yt(YT && YT.game.gameReady); } })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const pauze = aan => { if (aan) bewaar(); sc.pauze = aan;   /* v035: de speeltijd staat stil */ PZ_GELUID_PAUZE(aan);   /* v017: geluid zit in het basismodel */ if (window.PZ_ZET_PAUZE) PZ_ZET_PAUZE(aan); document.querySelectorAll('svg').forEach(s => { try { aan ? s.pauseAnimations() : s.unpauseAnimations(); } catch (_) {} });
    };
  window.PZ_TEST_PAUZE = pauze;
  if (YT) { yt(() => YT.system.onPause(() => pauze(true))); yt(() => YT.system.onResume(() => pauze(false)));
    PZ_YT_AUDIO(yt(() => YT.system.isAudioEnabled()) ?? true); yt(() => YT.system.onAudioEnabledChange(a => PZ_YT_AUDIO(a))); }
  /* v007: startscherm: grote titel en lokzin boven het doolhof (zichtbaar zolang Play zichtbaar is) */
  const kop = document.createElement('div'); kop.id = 'pzKop'; kop.setAttribute('aria-hidden', 'true'); kop.innerHTML = '<span class="k0"></span><span class="k1"></span><span class="k2"></span>'; document.body.appendChild(kop);
  /* v039: het logo is onderdeel van de titel (logo + THE GAME, daaronder de lokzin) en gaat pas na Play naar linksboven */
  /* v041: eerst schuift het logo naar zijn plek, dan komt THE GAME van rechts het beeld in, pas daarna valt het doolhof (PZ_TITEL_IN, basismodel).
     Logo en THE GAME vallen nooit over de draaiende puzzel: eerst schuift de titel omhoog (telefoon: tot onder de taalknop), dan wordt het logo kleiner (tot KOP_MIN),
     en is dat nog te groot, dan maakt het basismodel de puzzel kleiner (PZ_START_BOVEN). De lokzin eronder mag over de puzzel, met een donkere schaduw (CSS). */
  const KOP_MIN = 64, KOP_M = 12, LV = 768.3 / 936.1;   // kleinste logobreedte (css-px), marge tot de puzzel, hoogte/breedte van het logo
  const startTitel = () => !document.body.classList.contains('gespeeld');
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top)'; document.body.appendChild(probe);
  const kopGrens = () => { const sv = parseFloat(getComputedStyle(probe).paddingTop) || 0, mob = !!window.PZ_MOB, tk = document.getElementById('pzTaalW');
    let min = sv + (mob ? (window.PZ_RAND || 12) : Math.round(0.025 * innerHeight));   /* v024: telefoon: 5% van de kortste zijde */ if (mob && tk) { const r = tk.getBoundingClientRect(), e = parseFloat(tk.style.getPropertyValue('--ro')) + parseFloat(tk.style.getPropertyValue('--tR')) || 0; min = Math.max(min, r.top + (tk.querySelector('.taalKnop').offsetHeight || r.height) + e + 10); }   /* onder de taalknop (met zijn dubbele rand) */
    return { min: Math.round(min), wens: Math.round(mob ? Math.max(min, sv + 0.14 * innerHeight) : min) }; };
  const puzzelBoven = () => { const st = document.getElementById('stage'); if (!st || !window.PZ_GL) return Infinity; const r = st.getBoundingClientRect(); return r.width ? r.top + (946 - 27.65 * (PZ_OFS + 6)) * r.width / 1920 : Infinity; };   // hoogste punt van de draaiende puzzel (zie pzDoel)
  /* v065 (Duncan): logo + THE GAME is leidend voor de breedte: de draaiende puzzel eronder wordt even breed (PZ_START_BREED, basismodel). Bij een breed
     venster dus een grotere titel en een kleinere puzzel dan vroeger. De titel wordt zo groot als past: niet breder dan het venster (12 px aan elke kant),
     en titel + puzzel (met zijn hoogste punt tijdens het draaien) passen boven de onderlijn van de puzzel. De lokzin eronder mag breder zijn en over de
     puzzel vallen (donkere schaduw, CSS). F = breedte van logo + ruimte (.26) + THE GAME, als veelvoud van de logobreedte (hangt van de taal af). */
  let kopPlan = null;
  /* v086 (Duncan): in elke taal dezelfde logogrootte, fontsize en regelafstand: F is de breedte van de breedste titel van alle talen (niet van de huidige taal) */
  const titelF = () => { const k1 = kop.querySelector('.k1'), w0 = kop.querySelector('.k0').offsetWidth || 88, was = k1.textContent; let b = 0;
    for (const t in TT) { if (!TT[t] || !TT[t].kop1) continue; k1.textContent = TT[t].kop1; b = Math.max(b, k1.offsetWidth); }
    k1.textContent = was; return 1.26 + (b || 2.2 * w0) / w0; };
  const titelMaat = onder => { const g = kopGrens(), F = titelF();
    const D = isFinite(onder) ? null : window.pzDoel && pzDoel(), yb = isFinite(onder) ? onder : D ? D.target : 0.8 * innerHeight, E = 54.65 * (PZ_OFS + 6) / PZ_MW();   // E: hoogte van de draaiende puzzel / zijn breedte
    if (window.PZ_MOB) return kopPlan = { w: Math.max(KOP_MIN, Math.floor((innerWidth - 2 * (window.PZ_RAND || 12)) / F)), F, t: g.wens, g };   /* v024 (Duncan): telefoon: logo + THE GAME over de volle breedte met de vaste marge (5%); de draaiende puzzel eronder past zich aan */
    const w = Math.max(KOP_MIN, Math.min((innerWidth - 2 * (window.PZ_RAND || 12)) / F, (yb - g.wens - KOP_M) / (E * F + LV)));
    return kopPlan = { w, F, t: g.wens, g }; };
  window.PZ_START_BREED = onder => { if (!startTitel()) return NaN; const m = titelMaat(onder); return m.w * m.F; };
  window.PZ_START_BOVEN = () => startTitel() ? (kopPlan ? kopPlan.t + kopPlan.w * LV + KOP_M : kopGrens().min + KOP_MIN * LV + KOP_M) : NaN;
  const puzzelBreed = () => { const st = document.getElementById('stage'); if (!st || !window.PZ_GL) return Infinity; return PZ_MW() * st.getBoundingClientRect().width / 1920; };   // breedte van de puzzel in rust
  const pasKop = () => { const P = puzzelBoven() - KOP_M, m = titelMaat(), g = m.g; if (window.PZ_MOB) { kop.style.setProperty('--kopL', Math.floor(m.w) + 'px'); kop.style.top = Math.round(m.t) + 'px'; return; } let w = Math.min(m.w, puzzelBreed() / m.F), t = g.wens;   /* v065: past de puzzel net niet (hele stappen), dan wordt de titel even breed als de puzzel */
    if (t + w * LV > P) t = Math.max(g.min, P - w * LV);
    if (t + w * LV > P) w = Math.max(KOP_MIN, (P - t) / LV);
    kop.style.setProperty('--kopL', Math.floor(w) + 'px'); kop.style.top = Math.round(t) + 'px'; };
  const kopPlek = () => { pasKop(); const r = kop.querySelector('.k0').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; };
  window.PZ_LOGO_KOP = kopPlek;
  window.PZ_TITEL_IN = (verder, tempo = 1) => { if (typeof kiesMaat === 'function') kiesMaat();   /* v073: tempo van de opening (basismodel, PZ_INTRO_TEMPO) */   /* v065: de puzzel krijgt de breedte van de titel (lettertype nu zeker geladen) */ pasKop(); kop.classList.add('zicht'); void kop.offsetWidth; kop.classList.add('k1-in'); setTimeout(verder, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750 / tempo); };
  const kopVolg = () => { if (startTitel() && kop.classList.contains('zicht') && window.pzLogo && pzLogo.naarKop) pzLogo.naarKop(kopPlek()); };
  addEventListener('resize', () => { kopVolg(); setTimeout(kopVolg, 320); });   // de puzzel krijgt zijn plek iets later (basismodel, elke 250 ms)
  const zetKop = () => { kop.querySelector('.k1').textContent = T().kop1; kop.querySelector('.k2').textContent = T().kop2; if (startTitel() && kop.classList.contains('zicht') && typeof kiesMaat === 'function') kiesMaat();   /* v065: andere taal = andere titelbreedte = andere puzzelmaat */ kopVolg(); };   /* taalwissel: logo schuift mee */
  const zetTaal = t => { if (!TT[t] || !window.PZ_TEKST || !PZ_TEKST[t]) return; taal = t; window.PZ_TAAL = t; document.documentElement.lang = t; if (window.pzTaalToepassen) pzTaalToepassen(); zetResetKnop(); lagenKnopTekst(); zetKop(); };
  /* v039: taalknop rechtsboven met menu EN/NL/DE/FR/ES; alleen op het startscherm.
     v041: precies de taalknop van de website (repo website: src/partials/kop-nav.html, assets/css/sitekop.css, assets/js/sitekop.js): één licht vlak met
     één dikke dubbele rand (wit; open of aanwijzen: groen) die bij openklappen meerekt, menu-items magenta bij aanwijzen, de huidige taal onderstreept.
     Maten uit het mm-systeem van de website (desktop: maat t.o.v. vmin 1080, telefoon: t.o.v. 390), in hele apparaatpixels. Eerste keer: de rand tekent in (taalRing). */
  const tk = document.createElement('div'); tk.id = 'pzTaalW'; tk.className = 'taal';
  tk.innerHTML = '<button class="taalKnop" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="Language"><span>EN</span><svg width=".8em" height=".8em" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.6 5 6.6 8 3.6" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>' +
    '<div class="taalMenu" role="listbox">' + ['en', 'nl', 'de', 'fr', 'es'].map(c => `<button type="button" data-t="${c}">${c.toUpperCase()}</button>`).join('') + '</div>';
  document.body.appendChild(tk);
  const tkK = tk.querySelector('.taalKnop'), tkM = tk.querySelector('.taalMenu');
  const tkMaat = () => { const dpr = devicePixelRatio || 1, vw = document.documentElement.clientWidth, vh = innerHeight, mob = vw < 760 || (matchMedia('(pointer: coarse)').matches && Math.min(vw, vh) < 600), vmin = Math.min(vw, vh);
    const ref = mob ? { pxmm: 6.04, vmin: 390 } : { pxmm: 3.714, vmin: 1080 }, z = mob ? { marge: 3.5, knopH: 7, knopF: 2.2, rand: .36, randAf: .21, radius: 1.46 } : { marge: 8, knopH: 10.6, knopF: 3.45, rand: .65, randAf: .45, radius: 1.4 };
    const pxF = mm => mm * ref.pxmm / ref.vmin * vmin * dpr, px = (mm, mn = 1) => Math.max(mn, Math.round(pxF(mm))), css = v => v / dpr + 'px';
    const f = Math.max(1, 48 * dpr / pxF(z.knopH)), pxK = (mm, mn = 1) => Math.max(mn, Math.round(pxF(mm) * f));   /* v075: de knop is minstens 48 css-px hoog (Google/YouTube: aanraakdoelen); letter, hoekradius en rand schalen mee, de marge tot de rand niet */
    const marge = px(z.marge), rw = pxK(z.rand, 1), ro = pxK(z.randAf, 0), rad = pxK(z.radius, 0), kH = Math.max(Math.round(48 * dpr), pxK(z.knopH, 12)), kF = Math.max(9, pxF(z.knopF) * f / dpr), tR = Math.max(1, Math.round(rw * 3)), eT = ro + tR;
    const S = tk.style; S.setProperty('--knopH', css(kH)); S.setProperty('--kf', kF.toFixed(2) + 'px'); S.setProperty('--ro', css(ro)); S.setProperty('--tR', css(tR)); S.setProperty('--kr', css(rad));
    S.width = ''; const tW = Math.max(Math.round(kH * 1.75), Math.round(tkK.scrollWidth * dpr)); S.width = css(tW); S.setProperty('--tX', css(marge + eT)); S.setProperty('--tY', css(marge + eT)); };
  const tkZet = () => { tkK.querySelector('span').textContent = (taal || 'en').toUpperCase(); tkM.querySelectorAll('button').forEach(b => b.classList.toggle('nu', b.dataset.t === taal)); tkMaat(); };
  const tkOpen = o => { tk.classList.toggle('open', o); tkK.setAttribute('aria-expanded', o ? 'true' : 'false'); };
  tkK.addEventListener('click', () => tkOpen(!tk.classList.contains('open')));
  tkM.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; zetTaal(b.dataset.t); tkOpen(false); tkZet(); });
  document.addEventListener('pointerdown', e => { if (!tk.contains(e.target)) tkOpen(false); }); tk.addEventListener('keydown', e => { if (e.key === 'Escape') { tkOpen(false); tkK.focus(); } });
  addEventListener('resize', tkMaat); if (document.fonts && document.fonts.ready) document.fonts.ready.then(tkMaat);
  { const ring = () => { if (document.body.classList.contains('speelklaar') && !tk.dataset.ring) { tk.dataset.ring = '1'; tk.classList.add('ring'); setTimeout(() => tk.classList.remove('ring'), 1000); } };
    new MutationObserver(ring).observe(document.body, { attributes: true, attributeFilter: ['class'] }); }
  zetResetKnop(); lagenKnopTekst(); zetKop(); tkZet();
  if (typeof kiesMaat === 'function') kiesMaat();   /* v041: startscherm opnieuw indelen nu PZ_START_BOVEN en de taalknop er zijn */
  /* v041: Enter = de knop die nu verder gaat: Volgende (na een level), Opnieuw (einde), Next/Start in de uitleg, of Play op het startscherm */
  addEventListener('keydown', e => { if (e.key !== 'Enter' || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = document.activeElement; if (a && a.closest && a.closest('input, textarea, select, #vspPaneel')) return;
    const zicht = b => { if (!b || b.disabled || !b.getClientRects().length) return false; const c = getComputedStyle(b); return c.visibility !== 'hidden' && +c.opacity > 0.05; };
    const u = document.getElementById('pzUitleg'), B = document.body;
    const b = [document.getElementById('pzVolgende'), document.getElementById('pzWeer'), u && !u.hidden && !u.classList.contains('uit') ? u.querySelector('.pu-volg') : null,
      B.classList.contains('speelklaar') && !B.classList.contains('gespeeld') ? document.getElementById('pzPlay') : null].find(zicht);
    if (!b) return; e.preventDefault(); e.stopPropagation(); b.click(); }, true);
  new MutationObserver(tkZet).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  (async () => { await laad(); scHerstel();   /* v035: stappen en tijd uit de opgeslagen voortgang */
    if (stand.geluid) PZ_GELUID_ZET({ muziek: !!stand.geluid[0], effecten: !!stand.geluid[1] });   /* v031: de keuze van de speler (geluidsknop) */
    window.PZ_GELUID_HAAK = g => { stand.geluid = [g.muziek ? 1 : 0, g.effecten ? 1 : 0]; bewaar(); };
    if (YT) { try { const l = await YT.system.getLanguage(); const k = (l || 'en').slice(0, 2).toLowerCase(); zetTaal(k); } catch (_) {} }
    else { try { const q = new URLSearchParams(location.search).get('lang'); if (q) zetTaal(q.slice(0, 2).toLowerCase()); } catch (_) {} }
    const it = document.querySelector('#intro .pz-laad span[data-t]'); if (it) it.textContent = T().laad; })();

  /* ---------- playable-ontwikkelpaneel (alleen lokaal, niet in YouTube) ---------- */
  const pd = document.createElement('div'); pd.id = 'pdev'; pd.className = 'dicht';
  pd.innerHTML = '<button type="button">⚙ Playable</button><div><label>Stap <select></select></label><button type="button" class="pd-ga">Ga</button> <button type="button" class="pd-begin">Opnieuw vanaf begin</button><div class="pd-info"></div></div>';
  document.body.appendChild(pd);
  pd.firstChild.onclick = () => pd.classList.toggle('dicht');
  const stapNaam = (s, i) => s.uitleg ? 'Uitleg: ' + s.uitleg : s.einde ? 'Einde' : `Level ${levelNr(i)}: ${s.n}×${s.n}×${s.n}${s.een && s.cil ? ' + eenrichting + cilinder' : s.een ? ' + eenrichting' : s.cil ? ' + cilinder' : s.knop ? ' + nummerknoppen' : s.blok ? ' + schuifblokken' : ''}`;
  const sel = pd.querySelector('select'); REEKS.forEach((s, i) => sel.add(new Option(stapNaam(s, i), i)));
  const vanStart = i => { if (document.body.classList.contains('wacht')) { document.documentElement.classList.add('pz-gespeeld'); document.body.classList.add('gespeeld'); document.body.classList.remove('wacht', 'start-titel', 'speelklaar'); if (window.pzLogo && pzLogo.naarHoek) pzLogo.naarHoek(); }   /* v043: ook het logo naar de hoek */
    document.body.classList.remove('pz-einde');
    if (!kaart.hidden) { stopDemo(); kaart.hidden = true; naUitleg = null; } document.getElementById('done').style.display = 'none'; document.getElementById('done').classList.remove('pz-eind'); eindId++; document.body.classList.remove('gewonnen'); won = false; window.PZ_EINDE = false;
    naar(i, !REEKS[i].uitleg); };
  pd.querySelector('.pd-ga').onclick = () => vanStart(+sel.value);
  pd.querySelector('.pd-begin').onclick = () => { stand = { v: 4, stap: 0, best: stand.best || 0, gezien: {}, beste: stand.beste }; scNul(); vanStart(0); };
  /* ---------- TIJDELIJK (PZ_SKIP_KNOP): ontwikkelbalk linksboven: naar een stap, Oplossen (alleen hier), Opnieuw (nieuw doolhof); v035: levens en timer-schuif weg ---------- */
  if (PZ_SKIP_KNOP) {
    const db = document.createElement('div'); db.id = 'pzDev';
    db.innerHTML = '<select title="Ga naar stap"></select><button type="button" data-a="los">Oplossen</button><button type="button" data-a="nw">Opnieuw</button><div class="d-i"></div>';
    document.body.appendChild(db);
    const ds = db.querySelector('select'), inf = db.querySelector('.d-i'); let melding = '', meldTot = 0;
    REEKS.forEach((s, i) => ds.add(new Option(stapNaam(s, i), i)));
    const meld = t => { melding = t; meldTot = performance.now() + 3500; };
    const gaNaar = (i, k = 0) => { if (PZ_BEZIG() || window.PZ_NIEUW || window.PZ_VALT) { if (k < 60) setTimeout(() => gaNaar(i, k + 1), 150); return; }
      if (window.PZ_AUTO) PZ_AUTO.stop(); ontgId++; ontg.hidden = true; ontg.classList.remove('aan'); vanStart(i); };
    ds.onchange = () => { gaNaar(+ds.value); ds.blur(); };
    db.onclick = e => { const k = e.target.closest && e.target.closest('[data-a]'), a = k && k.dataset.a; if (!a) return; k.blur();   /* v059: ook een klik op de tekst (sinds v052 een span in de knop) */
      if (a === 'los') { if (!magOplossen()) meld('Oplossen kan nu niet (geen level of bezig).'); else if (!losOp()) meld('Geen oplossing vanaf hier!'); }
      else if (a === 'nw') { if (nieuwDoolhof()) PZ_GELUID('reset'); } };
    setInterval(() => { if (document.activeElement !== ds && huidig >= 0 && +ds.value !== huidig) ds.value = huidig;
      const Z = window.PZ_LEVEL_INFO; inf.textContent = performance.now() < meldTot ? melding : `stappen ${sc.st} · tijd ${tijdTekst(sc.ms)}` + (Z && Z.kortst ? ` · kortste oplossing ${Z.kortst}` : ''); }, 250);
  }
  setInterval(() => { const I = window.PZ_LEVEL_INFO; pd.querySelector('.pd-info').textContent = `SDK: ${YT ? 'geladen' : 'niet geladen (lokaal)'} · in Playables: ${IN_YT}\nN=${N} stap=${huidig}` +
    (I ? `\nmaken: ${I.ms} ms` + (I.minW != null ? ` · min. wissels/draaiingen ${I.minW} · route ${I.kortst ?? I.stappen} stappen` : '') : '') +
    (PZ_EEN.aan ? `\nbanen ${PZ_EEN.paden.length} · wisselvakken ${PZ_EEN.wissels.length} · stand x${PZ_EEN.par & 1} y${PZ_EEN.par >> 1 & 1}` : '') + (PZ_CIL.aan ? `\ndraaivakken ${PZ_CIL.draai.length} · rolas ${PZ_CIL.o ? 'y' : 'x'} · grijs ${PZ_CIL.grijs < 0 ? '-' : PZ_CIL.draai[PZ_CIL.grijs].join('')}` : '') + (PZ_BLOK.aan ? `\nblokken ${PZ_BLOK.blokken.length} · schuifvakken ${PZ_BLOK.tegels.length} · keuze uit ${I && I.keuze}` : ''); }, 500);
  /* v005: cilinder: eerst de kwartslag van een draaivak afmaken voordat hij naar het volgende vak mag; zetten die in die tijd binnenkomen wachten in een korte rij */
  { const t0 = tryMove, q = []; let t = 0;
    const rest = () => PZ_CIL.psiT0 + PZ_CIL.DUUR - performance.now();
    const leeg = () => { t = 0; while (q.length) { const r = rest(); if (r > 0) { t = setTimeout(leeg, r + 6); return; } t0(q.shift()); } };
    tryMove = function (i) { if (!(window.PZ_CIL && PZ_CIL.aan) || window.PZ_DEMO) return t0(i);
      if (q.length || rest() > 0) { if (q.length < 6) q.push(i); if (!t) t = setTimeout(leeg, Math.max(0, rest()) + 6); return; }
      return t0(i); };
    window.PZ_CIL_WACHT = () => q.length; }
  window.PZ_NAAR = vanStart; window.PZ_BAK = BAK; window.PZ_LAAD = laadDoolhof; window.PZ_RESET_LEVEL = () => resetBtn.onclick();   // voor tests
})();

