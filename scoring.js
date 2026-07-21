/*
 * Psychometrische Auswertung nach dem Vorgehen echter Testverfahren:
 *
 * 1. Rasch-Modell (1PL-Item-Response-Theorie): Jedes Item hat einen
 *    Schwierigkeitsparameter b (Logits). Die Lösungswahrscheinlichkeit einer
 *    Person mit Fähigkeit θ ist P(θ, b) = 1 / (1 + e^-(θ - b)).
 * 2. Fähigkeitsschätzung per EAP (Expected A Posteriori) mit Standard-
 *    normal-Prior θ ~ N(0, 1) – das Standardverfahren computergestützter
 *    Tests. Es liefert auch bei 0 oder 15 richtigen Antworten endliche,
 *    stabile Schätzwerte samt Posterior-Streuung als Messfehler.
 * 3. Abweichungs-IQ: IQ = 100 + 15·θ̂ (Population: Mittel 100, SD 15),
 *    begrenzt auf den für Kurztests seriösen Bereich 55–145.
 * 4. 95%-Konfidenzintervall aus der Posterior-Standardabweichung und
 *    Prozentrang über die Normalverteilung – wie im Testmanual eines
 *    normierten Verfahrens.
 */
(function (global) {
  'use strict';

  var IQ_MIN = 55;
  var IQ_MAX = 145;

  // Lösungswahrscheinlichkeit im Rasch-Modell
  function rasch(theta, b) {
    return 1 / (1 + Math.exp(-(theta - b)));
  }

  // EAP-Schätzung von θ über numerische Integration des Posteriors
  function estimateAbility(items, correctFlags) {
    var step = 0.02;
    var grid = [];
    var maxLog = -Infinity;
    for (var t = -4; t <= 4 + 1e-9; t += step) {
      var logL = -0.5 * t * t; // log des N(0,1)-Priors (bis auf Konstante)
      for (var i = 0; i < items.length; i++) {
        var p = rasch(t, items[i].b);
        logL += Math.log(correctFlags[i] ? p : 1 - p);
      }
      grid.push([t, logL]);
      if (logL > maxLog) maxLog = logL;
    }
    var num = 0, den = 0;
    grid.forEach(function (g) {
      var w = Math.exp(g[1] - maxLog);
      num += g[0] * w;
      den += w;
    });
    var mean = num / den;
    var varSum = 0;
    grid.forEach(function (g) {
      var w = Math.exp(g[1] - maxLog);
      varSum += (g[0] - mean) * (g[0] - mean) * w;
    });
    return { theta: mean, sd: Math.sqrt(varSum / den) };
  }

  // Standardnormalverteilung (Abramowitz & Stegun 26.2.17)
  function normalCdf(z) {
    var t = 1 / (1 + 0.2316419 * Math.abs(z));
    var d = 0.3989422804014327 * Math.exp((-z * z) / 2);
    var p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z >= 0 ? 1 - p : p;
  }

  function clamp(x, lo, hi) {
    return Math.min(hi, Math.max(lo, x));
  }

  // Klassifikation nach Wechsler-Konvention
  function classify(iq) {
    if (iq < 70) return 'weit unterdurchschnittlich';
    if (iq < 80) return 'sehr niedrig';
    if (iq < 90) return 'unterdurchschnittlich';
    if (iq < 110) return 'durchschnittlich';
    if (iq < 120) return 'oberer Durchschnitt';
    if (iq < 130) return 'überdurchschnittlich';
    return 'weit überdurchschnittlich';
  }

  function scoreTest(items, correctFlags) {
    var est = estimateAbility(items, correctFlags);
    var iq = clamp(Math.round(100 + 15 * est.theta), IQ_MIN, IQ_MAX);
    var margin = 1.96 * 15 * est.sd;
    var ciLow = clamp(Math.round(100 + 15 * est.theta - margin), 40, 160);
    var ciHigh = clamp(Math.round(100 + 15 * est.theta + margin), 40, 160);
    var percentile = clamp(Math.round(normalCdf((iq - 100) / 15) * 100), 1, 99);
    var raw = correctFlags.reduce(function (s, c) { return s + (c ? 1 : 0); }, 0);
    return {
      raw: raw,
      total: items.length,
      theta: est.theta,
      posteriorSd: est.sd,
      iq: iq,
      ciLow: ciLow,
      ciHigh: ciHigh,
      percentile: percentile,
      label: classify(iq)
    };
  }

  var api = {
    rasch: rasch,
    estimateAbility: estimateAbility,
    normalCdf: normalCdf,
    classify: classify,
    scoreTest: scoreTest
  };

  global.IQScoring = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
