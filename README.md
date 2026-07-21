# IQ-Test – 15 Aufgaben

Ein eigenständiger Online-IQ-Test (reines HTML/CSS/JavaScript, keine Abhängigkeiten), der mit 15 Aufgaben und einer echten psychometrischen Auswertung eine IQ-Schätzung liefert.

## Starten

Einfach `index.html` im Browser öffnen – es ist kein Server und kein Build-Schritt nötig. Alternativ lässt sich das Repository direkt über GitHub Pages veröffentlichen (Settings → Pages → Branch auswählen).

## Aufgaben

Die 15 Aufgaben stammen aus Aufgabenfamilien, die in etablierten Testverfahren verwendet werden, und werden im Testverlauf schwieriger:

| Bereich | Anzahl | Vorbild |
|---|---|---|
| Figurale Matrizen (3×3, fehlendes Feld) | 5 | Raven's Progressive Matrices, WAIS-IV Matrizentest |
| Zahlenreihen | 3 | IST-2000R |
| Verbale Analogien | 3 | klassische Intelligenztests |
| Logisches Schließen (Syllogismen mit Kunstwörtern) | 2 | deduktives Schließen, kulturfair |
| Räumliches Denken (mentale Rotation, Würfelzählen) | 2 | Shepard/Metzler-Paradigma, CFT |

Alle Figuren werden programmatisch als Inline-SVG erzeugt – es gibt keine Bild-Assets.

## Auswertung (Methodik)

Die Auswertung in `scoring.js` folgt dem Vorgehen professioneller Testverfahren:

1. **Rasch-Modell (1PL-Item-Response-Theorie):** Jede Aufgabe trägt einen Schwierigkeitsparameter *b* in Logits (von ca. −2,0 bis +2,1). Die Lösungswahrscheinlichkeit einer Person mit Fähigkeit θ ist P = 1 / (1 + e^−(θ−b)).
2. **EAP-Fähigkeitsschätzung:** Aus dem Antwortmuster wird θ per Expected-a-posteriori-Schätzer mit Standardnormal-Prior geschätzt (numerische Integration) – das Standardverfahren computergestützter adaptiver Tests. Es liefert auch bei 0 oder 15 richtigen Antworten stabile Werte.
3. **Abweichungs-IQ:** IQ = 100 + 15·θ̂ (Populationsmodell: Mittelwert 100, Standardabweichung 15), begrenzt auf 55–145.
4. **Messgenauigkeit:** Aus der Posterior-Streuung werden ein 95%-Konfidenzintervall und aus der Normalverteilung der Prozentrang berechnet; die Einstufung folgt der Wechsler-Klassifikation.
5. **Zeitlimit:** 20 Minuten als globaler Zeitdeckel (Power-Test-Prinzip wie bei Raven). Die Bearbeitungszeit beeinflusst den Score nicht; nicht beantwortete Aufgaben zählen als falsch.

## Grenzen (wichtig)

Ein Kurztest mit 15 Aufgaben und ohne echte Normstichprobe kann einen professionell durchgeführten, normierten IQ-Test (z. B. WAIS-IV unter Aufsicht) **nicht ersetzen**. Die Schwierigkeitsparameter sind plausibel gesetzt, aber nicht empirisch kalibriert; das Ergebnis ist eine Orientierungsschätzung mit einer Unsicherheit von grob ±10–18 IQ-Punkten. Das kommuniziert die App vor dem Start und im Ergebnis ausdrücklich.

## Struktur & Tests

```
index.html     – die drei Screens (Start, Test, Ergebnis)
style.css      – Layout (responsiv)
questions.js   – die 15 Items inkl. SVG-Generatoren und Erklärungen
scoring.js     – psychometrische Auswertung (auch in Node ladbar)
app.js         – Testablauf, Timer, Ergebnisdarstellung
tests/scoring.test.js – Unit-Checks der Auswertung: node tests/scoring.test.js
```
