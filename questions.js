/*
 * 15 Aufgaben nach dem Vorbild etablierter Testverfahren:
 *  - Figurale Matrizen (Raven's Progressive Matrices / WAIS-IV Matrizentest)
 *  - Zahlenreihen (IST-2000R)
 *  - Verbale Analogien (IST / klassische Intelligenztests)
 *  - Syllogismen mit Kunstwörtern (deduktives Schließen, kulturfair)
 *  - Räumliches Denken (mentale Rotation nach Shepard/Metzler, Würfelzählen)
 *
 * Jedes Item trägt einen Rasch-Schwierigkeitsparameter b (Logits),
 * aufsteigend über den Test verteilt (ca. -2.0 bis +2.1).
 */
(function (global) {
  'use strict';

  // ---------- SVG-Hilfsfunktionen ----------

  function svgBox(inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img">' + inner + '</svg>';
  }

  function fillAttrs(style) {
    if (style === 'filled') return 'fill="#1e293b" stroke="#1e293b" stroke-width="3"';
    if (style === 'gray') return 'fill="#94a3b8" stroke="#1e293b" stroke-width="3"';
    return 'fill="none" stroke="#1e293b" stroke-width="3"';
  }

  function circle(x, y, r, style) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + fillAttrs(style) + '/>';
  }

  function square(x, y, r, style) {
    return '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" ' + fillAttrs(style) + '/>';
  }

  function triangle(x, y, r, style) {
    var h = r * 1.15;
    return '<polygon points="' + x + ',' + (y - h) + ' ' + (x - h) + ',' + (y + h * 0.8) + ' ' + (x + h) + ',' + (y + h * 0.8) + '" ' + fillAttrs(style) + '/>';
  }

  function fig(kind, style, x, y, r) {
    x = x === undefined ? 50 : x;
    y = y === undefined ? 50 : y;
    r = r === undefined ? 26 : r;
    if (kind === 'circle') return circle(x, y, r, style);
    if (kind === 'square') return square(x, y, r, style);
    return triangle(x, y, r, style);
  }

  function rowOf(kind, n, style) {
    style = style || 'filled';
    var r = 9, gap = 26, x0 = 50 - ((n - 1) * gap) / 2, s = '';
    for (var i = 0; i < n; i++) s += fig(kind, style, x0 + i * gap, 50, r);
    return s;
  }

  function line(x1, y1, x2, y2) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>';
  }

  var V = line(50, 14, 50, 86);
  var H = line(14, 50, 86, 50);
  var D1 = line(18, 18, 82, 82);
  var D2 = line(18, 82, 82, 18);
  var O = circle(50, 50, 30, 'outline');

  // "F"-förmige, asymmetrische Figur für die mentale Rotation
  var F_POINTS = '30,15 70,15 70,30 45,30 45,45 65,45 65,60 45,60 45,85 30,85';
  function flagF(transform) {
    var g = transform ? '<g transform="' + transform + '">' : '<g>';
    return g + '<polygon points="' + F_POINTS + '" ' + fillAttrs('filled') + '/></g>';
  }

  // Isometrische Würfeldarstellung für die Würfelzähl-Aufgabe
  function isoCubes(cubes) {
    var dx = 16, dy = 8, dz = 14, cx = 50, cy = 52;
    function pt(i, j, k) {
      return (cx + (i - j) * dx) + ',' + (cy + (i + j) * dy - k * dz);
    }
    var sorted = cubes.slice().sort(function (a, b) {
      return (a[0] + a[1]) - (b[0] + b[1]) || a[2] - b[2];
    });
    var s = '';
    sorted.forEach(function (c) {
      var i = c[0], j = c[1], k = c[2];
      var st = 'stroke="#334155" stroke-width="1.5" stroke-linejoin="round"';
      // Deckfläche
      s += '<polygon points="' + pt(i, j, k + 1) + ' ' + pt(i + 1, j, k + 1) + ' ' + pt(i + 1, j + 1, k + 1) + ' ' + pt(i, j + 1, k + 1) + '" fill="#e2e8f0" ' + st + '/>';
      // rechte Fläche (+i)
      s += '<polygon points="' + pt(i + 1, j, k) + ' ' + pt(i + 1, j + 1, k) + ' ' + pt(i + 1, j + 1, k + 1) + ' ' + pt(i + 1, j, k + 1) + '" fill="#94a3b8" ' + st + '/>';
      // linke Fläche (+j)
      s += '<polygon points="' + pt(i, j + 1, k) + ' ' + pt(i + 1, j + 1, k) + ' ' + pt(i + 1, j + 1, k + 1) + ' ' + pt(i, j + 1, k + 1) + '" fill="#cbd5e1" ' + st + '/>';
    });
    return s;
  }

  // ---------- Die 15 Items (aufsteigende Schwierigkeit b) ----------

  var ITEMS = [

    // 1) Matrize, sehr leicht: Latein-Quadrat der Formen
    {
      id: 1, category: 'Matrizen', b: -2.0,
      prompt: 'Welche Figur vervollständigt das Muster?',
      cells: [
        svgBox(fig('circle', 'filled')), svgBox(fig('square', 'filled')), svgBox(fig('triangle', 'filled')),
        svgBox(fig('square', 'filled')), svgBox(fig('triangle', 'filled')), svgBox(fig('circle', 'filled')),
        svgBox(fig('triangle', 'filled')), svgBox(fig('circle', 'filled'))
      ],
      optionType: 'svg',
      options: [
        svgBox(fig('circle', 'filled')),
        svgBox(fig('triangle', 'filled')),
        svgBox(fig('square', 'outline')),
        svgBox(fig('square', 'filled')),
        svgBox(fig('circle', 'outline')),
        svgBox(fig('triangle', 'outline'))
      ],
      correct: 3,
      explain: 'In jeder Zeile und Spalte kommt jede Form (Kreis, Quadrat, Dreieck) genau einmal vor. Unten rechts fehlt das ausgefüllte Quadrat.'
    },

    // 2) Analogie, leicht
    {
      id: 2, category: 'Analogien', b: -1.6,
      prompt: 'Vogel verhält sich zu „fliegen“ wie Fisch zu … ?',
      optionType: 'text',
      options: ['fliegen', 'schwimmen', 'Wasser', 'Flosse', 'angeln'],
      correct: 1,
      explain: 'Die Beziehung ist „Tier : typische Fortbewegungsart“. Der Fisch schwimmt, wie der Vogel fliegt.'
    },

    // 3) Zahlenreihe, leicht
    {
      id: 3, category: 'Zahlenreihen', b: -1.3,
      prompt: 'Wie lautet die nächste Zahl der Reihe?',
      stimulusHtml: '<div class="series">3&nbsp;&nbsp;6&nbsp;&nbsp;9&nbsp;&nbsp;12&nbsp;&nbsp;<span class="qmark">?</span></div>',
      optionType: 'text',
      options: ['13', '14', '15', '16', '18'],
      correct: 2,
      explain: 'Die Reihe steigt in konstanten Schritten von +3: 3, 6, 9, 12, 15.'
    },

    // 4) Matrize: Anzahl steigt pro Spalte, Form pro Zeile konstant
    {
      id: 4, category: 'Matrizen', b: -1.0,
      prompt: 'Welche Figur vervollständigt das Muster?',
      cells: [
        svgBox(rowOf('circle', 1)), svgBox(rowOf('circle', 2)), svgBox(rowOf('circle', 3)),
        svgBox(rowOf('square', 1)), svgBox(rowOf('square', 2)), svgBox(rowOf('square', 3)),
        svgBox(rowOf('triangle', 1)), svgBox(rowOf('triangle', 2))
      ],
      optionType: 'svg',
      options: [
        svgBox(rowOf('triangle', 2)),
        svgBox(rowOf('triangle', 3)),
        svgBox(rowOf('circle', 3)),
        svgBox(rowOf('triangle', 4)),
        svgBox(rowOf('square', 3)),
        svgBox(rowOf('triangle', 1))
      ],
      correct: 1,
      explain: 'Pro Zeile bleibt die Form gleich, pro Spalte steigt die Anzahl von 1 auf 3. Gesucht sind drei Dreiecke.'
    },

    // 5) Syllogismus, leicht-mittel
    {
      id: 5, category: 'Logik', b: -0.6,
      prompt: 'Alle Pflanzen brauchen Wasser. Alle Rosen sind Pflanzen. Welche Aussage folgt zwingend?',
      optionType: 'text',
      options: [
        'Alles, was Wasser braucht, ist eine Pflanze.',
        'Rosen brauchen mehr Wasser als andere Pflanzen.',
        'Alle Rosen brauchen Wasser.',
        'Alle Pflanzen sind Rosen.',
        'Manche Rosen brauchen kein Wasser.'
      ],
      correct: 2,
      explain: 'Aus „Alle Rosen sind Pflanzen“ und „Alle Pflanzen brauchen Wasser“ folgt zwingend: Alle Rosen brauchen Wasser (klassischer Kettenschluss).'
    },

    // 6) Matrize: Größe pro Spalte, Füllung pro Zeile
    {
      id: 6, category: 'Matrizen', b: -0.2,
      prompt: 'Welche Figur vervollständigt das Muster?',
      cells: [
        svgBox(fig('square', 'outline', 50, 50, 10)), svgBox(fig('square', 'outline', 50, 50, 18)), svgBox(fig('square', 'outline', 50, 50, 26)),
        svgBox(fig('square', 'gray', 50, 50, 10)), svgBox(fig('square', 'gray', 50, 50, 18)), svgBox(fig('square', 'gray', 50, 50, 26)),
        svgBox(fig('square', 'filled', 50, 50, 10)), svgBox(fig('square', 'filled', 50, 50, 18))
      ],
      optionType: 'svg',
      options: [
        svgBox(fig('square', 'filled', 50, 50, 18)),
        svgBox(fig('square', 'gray', 50, 50, 26)),
        svgBox(fig('square', 'outline', 50, 50, 26)),
        svgBox(fig('square', 'filled', 50, 50, 10)),
        svgBox(fig('square', 'filled', 50, 50, 26)),
        svgBox(fig('square', 'gray', 50, 50, 18))
      ],
      correct: 4,
      explain: 'Zwei Regeln gleichzeitig: Die Größe wächst pro Spalte, die Füllung wird pro Zeile dunkler. Gesucht ist das große, ausgefüllte Quadrat.'
    },

    // 7) Zahlenreihe, mittel
    {
      id: 7, category: 'Zahlenreihen', b: 0.1,
      prompt: 'Wie lautet die nächste Zahl der Reihe?',
      stimulusHtml: '<div class="series">2&nbsp;&nbsp;3&nbsp;&nbsp;5&nbsp;&nbsp;8&nbsp;&nbsp;12&nbsp;&nbsp;<span class="qmark">?</span></div>',
      optionType: 'text',
      options: ['15', '16', '17', '18', '20'],
      correct: 2,
      explain: 'Die Differenzen wachsen um jeweils 1: +1, +2, +3, +4, also +5 → 17.'
    },

    // 8) Analogie, mittel (Teil-Ganzes)
    {
      id: 8, category: 'Analogien', b: 0.4,
      prompt: 'Wort verhält sich zu Satz wie Note zu … ?',
      optionType: 'text',
      options: ['Klavier', 'Notenschlüssel', 'Ton', 'Melodie', 'Konzert'],
      correct: 3,
      explain: 'Beziehung „Baustein : Ganzes“: Aus Wörtern wird ein Satz gebildet, aus Noten eine Melodie.'
    },

    // 9) Mentale Rotation
    {
      id: 9, category: 'Räumliches Denken', b: 0.7,
      prompt: 'Welche Figur zeigt dieselbe Form wie die Vorlage – nur gedreht, nicht gespiegelt?',
      stimulusHtml: '<div class="single-figure">' + svgBox(flagF('')) + '</div>',
      optionType: 'svg',
      options: [
        svgBox(flagF('translate(100,0) scale(-1,1)')),
        svgBox(flagF('rotate(90 50 50)')),
        svgBox(flagF('rotate(90 50 50) translate(100,0) scale(-1,1)')),
        svgBox(flagF('rotate(180 50 50) translate(100,0) scale(-1,1)'))
      ],
      correct: 1,
      explain: 'Nur Option B ist eine reine Drehung (90°) der Vorlage. Die übrigen Figuren sind gespiegelt und lassen sich durch Drehen allein nicht zur Deckung bringen.'
    },

    // 10) Matrize: Überlagerung (dritte Zelle = Vereinigung der ersten beiden)
    {
      id: 10, category: 'Matrizen', b: 1.0,
      prompt: 'Welche Figur vervollständigt das Muster?',
      cells: [
        svgBox(V), svgBox(H), svgBox(V + H),
        svgBox(D1), svgBox(D2), svgBox(D1 + D2),
        svgBox(O), svgBox(D1 + D2)
      ],
      optionType: 'svg',
      options: [
        svgBox(O + V + H),
        svgBox(O),
        svgBox(D1 + D2),
        svgBox(O + D1),
        svgBox(V + H + D1 + D2),
        svgBox(O + D1 + D2)
      ],
      correct: 5,
      explain: 'In jeder Zeile ist die dritte Figur die Überlagerung der ersten beiden. Kreis + Diagonalkreuz ergibt den Kreis mit Diagonalkreuz.'
    },

    // 11) Analogie, schwer (Gegensatzrelation)
    {
      id: 11, category: 'Analogien', b: 1.2,
      prompt: '„verbergen“ verhält sich zu „offenbaren“ wie „zerstreuen“ zu … ?',
      optionType: 'text',
      options: ['verlieren', 'verteilen', 'sammeln', 'suchen', 'verstecken'],
      correct: 2,
      explain: 'Die Beziehung ist das Gegenteil: verbergen ↔ offenbaren, zerstreuen ↔ sammeln.'
    },

    // 12) Würfelzählen (auch verdeckte Würfel)
    {
      id: 12, category: 'Räumliches Denken', b: 1.4,
      prompt: 'Aus wie vielen Würfeln besteht der Körper? Zähle auch die verdeckten Würfel mit – jeder Würfel steht auf dem Boden oder auf einem anderen Würfel.',
      stimulusHtml: '<div class="single-figure large">' + svgBox(isoCubes([
        [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
        [0, 0, 1], [1, 0, 1],
        [1, 0, 2]
      ])) + '</div>',
      optionType: 'text',
      options: ['5', '6', '7', '8', '9'],
      correct: 2,
      explain: 'Untere Ebene: 4 Würfel (2×2, einer davon verdeckt). Mittlere Ebene: 2 Würfel. Oben: 1 Würfel. Zusammen 4 + 2 + 1 = 7.'
    },

    // 13) Zahlenreihe, schwer
    {
      id: 13, category: 'Zahlenreihen', b: 1.6,
      prompt: 'Wie lautet die nächste Zahl der Reihe?',
      stimulusHtml: '<div class="series">5&nbsp;&nbsp;8&nbsp;&nbsp;14&nbsp;&nbsp;26&nbsp;&nbsp;50&nbsp;&nbsp;<span class="qmark">?</span></div>',
      optionType: 'text',
      options: ['74', '86', '96', '98', '102'],
      correct: 3,
      explain: 'Die Differenzen verdoppeln sich: +3, +6, +12, +24, also +48 → 98.'
    },

    // 14) Syllogismus mit Kunstwörtern, schwer
    {
      id: 14, category: 'Logik', b: 1.8,
      prompt: 'Alle Bloks sind Trins. Kein Trin ist ein Flim. Welche Aussage folgt zwingend?',
      optionType: 'text',
      options: [
        'Einige Flims sind Bloks.',
        'Alle Trins sind Bloks.',
        'Einige Trins sind Flims.',
        'Kein Blok ist ein Flim.',
        'Keine der Aussagen folgt zwingend.'
      ],
      correct: 3,
      explain: 'Jeder Blok ist ein Trin, und kein Trin ist ein Flim – also kann auch kein Blok ein Flim sein. Die Kunstwörter verhindern, dass Vorwissen statt Logik entscheidet.'
    },

    // 15) Matrize, sehr schwer: zwei Latein-Quadrate gleichzeitig (Form + Füllung)
    {
      id: 15, category: 'Matrizen', b: 2.1,
      prompt: 'Welche Figur vervollständigt das Muster?',
      cells: [
        svgBox(fig('circle', 'filled')), svgBox(fig('square', 'outline')), svgBox(fig('triangle', 'gray')),
        svgBox(fig('square', 'gray')), svgBox(fig('triangle', 'filled')), svgBox(fig('circle', 'outline')),
        svgBox(fig('triangle', 'outline')), svgBox(fig('circle', 'gray'))
      ],
      optionType: 'svg',
      options: [
        svgBox(fig('square', 'gray')),
        svgBox(fig('triangle', 'filled')),
        svgBox(fig('square', 'filled')),
        svgBox(fig('circle', 'filled')),
        svgBox(fig('square', 'outline')),
        svgBox(fig('triangle', 'gray'))
      ],
      correct: 2,
      explain: 'Zwei Regeln gleichzeitig: In jeder Zeile und Spalte kommt jede Form genau einmal vor – und ebenso jede Füllung (ausgefüllt, grau, Umriss). Es fehlt das ausgefüllte Quadrat.'
    }
  ];

  global.IQ_ITEMS = ITEMS;
  if (typeof module !== 'undefined' && module.exports) module.exports = ITEMS;
})(typeof window !== 'undefined' ? window : globalThis);
