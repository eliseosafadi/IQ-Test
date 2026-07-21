/* Unit-Checks für die psychometrische Auswertung: node tests/scoring.test.js */
'use strict';

const items = require('../questions.js');
const Scoring = require('../scoring.js');

let failures = 0;
function check(name, cond, detail) {
  if (cond) {
    console.log('  ✓ ' + name);
  } else {
    failures++;
    console.error('  ✗ ' + name + (detail ? ' — ' + detail : ''));
  }
}

console.log('Items:');
check('15 Items vorhanden', items.length === 15);
check('Schwierigkeiten aufsteigend', items.every((it, i) => i === 0 || it.b >= items[i - 1].b));
check('correct-Index gültig', items.every(it => it.correct >= 0 && it.correct < it.options.length));
check('Erklärung vorhanden', items.every(it => typeof it.explain === 'string' && it.explain.length > 10));

const cats = {};
items.forEach(it => { cats[it.category] = (cats[it.category] || 0) + 1; });
check('5 Kategorien', Object.keys(cats).length === 5, JSON.stringify(cats));

console.log('Scoring:');
const allRight = items.map(() => true);
const allWrong = items.map(() => false);

const rTop = Scoring.scoreTest(items, allRight);
const rBottom = Scoring.scoreTest(items, allWrong);
check('alle richtig → hoher IQ (>= 125)', rTop.iq >= 125, 'iq=' + rTop.iq);
check('alle falsch → niedriger IQ (<= 75)', rBottom.iq <= 75, 'iq=' + rBottom.iq);
check('IQ im erlaubten Bereich', rTop.iq <= 145 && rBottom.iq >= 55);

// Ungefähr durchschnittliche Leistung: die leichteren ~8 Items richtig
const avgFlags = items.map(it => it.b <= 0.5);
const rAvg = Scoring.scoreTest(items, avgFlags);
check('mittlere Leistung → IQ nahe 100 (90–110)', rAvg.iq >= 90 && rAvg.iq <= 110, 'iq=' + rAvg.iq);
check('Prozentrang(≈100) nahe 50', rAvg.percentile >= 35 && rAvg.percentile <= 65, 'p=' + rAvg.percentile);

// Monotonie: mehr richtige (von leicht nach schwer aufgefüllt) → nie niedrigerer IQ
let prev = -Infinity, monotone = true;
for (let k = 0; k <= 15; k++) {
  const flags = items.map((it, i) => i < k);
  const r = Scoring.scoreTest(items, flags);
  if (r.iq < prev) monotone = false;
  prev = r.iq;
}
check('IQ monoton im Rohwert', monotone);

check('Konfidenzintervall umschließt IQ', rAvg.ciLow <= rAvg.iq && rAvg.iq <= rAvg.ciHigh);
const halfWidth = (rAvg.ciHigh - rAvg.ciLow) / 2;
check('KI-Halbweite plausibel (8–20 Punkte)', halfWidth >= 8 && halfWidth <= 20, '±' + halfWidth);

check('Normal-CDF: Φ(0) ≈ 0.5', Math.abs(Scoring.normalCdf(0) - 0.5) < 1e-6);
check('Normal-CDF: Φ(1.96) ≈ 0.975', Math.abs(Scoring.normalCdf(1.96) - 0.975) < 1e-3);

check('Klassifikation 100 = durchschnittlich', Scoring.classify(100) === 'durchschnittlich');
check('Klassifikation 130 = weit überdurchschnittlich', Scoring.classify(130) === 'weit überdurchschnittlich');

console.log(rTop.iq === undefined ? '' :
  '\nKennwerte: alle richtig → IQ ' + rTop.iq + ', alle falsch → IQ ' + rBottom.iq +
  ', mittel → IQ ' + rAvg.iq + ' (KI ' + rAvg.ciLow + '–' + rAvg.ciHigh + ', PR ' + rAvg.percentile + ')');

if (failures > 0) {
  console.error('\n' + failures + ' Test(s) fehlgeschlagen.');
  process.exit(1);
}
console.log('\nAlle Tests bestanden.');
