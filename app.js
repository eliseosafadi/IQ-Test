/* Steuerung des Testablaufs: Start → 15 Aufgaben (nur vorwärts, Zeitlimit) → Auswertung */
(function () {
  'use strict';

  var TIME_LIMIT_MS = 20 * 60 * 1000; // 20 Minuten, wie bei Power-Tests mit Zeitdeckel

  var items = window.IQ_ITEMS;
  var state = {
    index: 0,
    answers: new Array(items.length).fill(null), // null = unbeantwortet/übersprungen
    selected: null,
    deadline: 0,
    startedAt: 0,
    timerId: null,
    finished: false
  };

  function $(id) { return document.getElementById(id); }

  var screens = {
    start: $('screen-start'),
    test: $('screen-test'),
    result: $('screen-result')
  };

  function showScreen(name) {
    Object.keys(screens).forEach(function (k) {
      screens[k].classList.toggle('active', k === name);
    });
    window.scrollTo(0, 0);
  }

  // ---------- Timer (deadline-basiert, damit Tab-Drosselung nichts verfälscht) ----------

  function formatTime(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function tick() {
    var left = state.deadline - Date.now();
    var el = $('timer');
    el.textContent = formatTime(left);
    el.classList.toggle('timer-warn', left < 5 * 60 * 1000);
    if (left <= 0) finishTest();
  }

  // ---------- Aufgaben-Darstellung ----------

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  function renderQuestion() {
    var item = items[state.index];
    state.selected = null;

    $('progress-text').textContent = 'Aufgabe ' + (state.index + 1) + ' / ' + items.length;
    $('progress-fill').style.width = ((state.index) / items.length) * 100 + '%';
    $('category-chip').textContent = item.category;
    $('question-prompt').textContent = item.prompt;

    var stim = $('stimulus');
    if (item.cells) {
      var html = '<div class="matrix-grid">';
      item.cells.forEach(function (c) { html += '<div class="matrix-cell">' + c + '</div>'; });
      html += '<div class="matrix-cell missing">?</div></div>';
      stim.innerHTML = html;
    } else {
      stim.innerHTML = item.stimulusHtml || '';
    }

    var opts = $('options');
    opts.innerHTML = '';
    opts.className = 'options ' + (item.optionType === 'svg' ? 'options-svg' : 'options-text');
    item.options.forEach(function (opt, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      if (item.optionType === 'svg') {
        btn.innerHTML = '<span class="option-letter">' + LETTERS[i] + '</span>' + opt;
      } else {
        btn.innerHTML = '<span class="option-letter">' + LETTERS[i] + '</span><span class="option-text">' + opt + '</span>';
      }
      btn.addEventListener('click', function () {
        state.selected = i;
        Array.prototype.forEach.call(opts.children, function (c, j) {
          c.classList.toggle('selected', j === i);
        });
        $('btn-next').disabled = false;
      });
      opts.appendChild(btn);
    });

    $('btn-next').disabled = true;
    $('btn-next').textContent = state.index === items.length - 1 ? 'Auswerten' : 'Weiter';
  }

  function advance() {
    if (state.index >= items.length - 1) {
      finishTest();
    } else {
      state.index++;
      renderQuestion();
    }
  }

  // ---------- Auswertung ----------

  function finishTest() {
    if (state.finished) return;
    state.finished = true;
    clearInterval(state.timerId);

    var correctFlags = items.map(function (item, i) {
      return state.answers[i] === item.correct;
    });
    var result = window.IQScoring.scoreTest(items, correctFlags);
    var elapsed = Math.min(Date.now() - state.startedAt, TIME_LIMIT_MS);

    $('result-iq').textContent = result.iq;
    $('result-ci').textContent =
      '95%-Konfidenzintervall: ' + result.ciLow + '–' + result.ciHigh +
      ' · Einstufung: ' + result.label;
    $('result-percentile').textContent = result.percentile + ' %';
    $('result-raw').textContent = result.raw + ' / ' + result.total;
    $('result-time').textContent = formatTime(elapsed).replace(':', ' min ') + ' s';

    $('result-interpretation').textContent =
      'Dein geschätzter IQ liegt bei ' + result.iq + ' (Bereich „' + result.label + '“). ' +
      'Das bedeutet: Etwa ' + result.percentile + ' % der Erwachsenen erreichen ein niedrigeres Ergebnis. ' +
      'Aufgrund der Testlänge ist die Schätzung mit einer Unsicherheit von etwa ±' +
      Math.round((result.ciHigh - result.ciLow) / 2) + ' Punkten verbunden.';

    // Ergebnis nach Bereich
    var byCat = {};
    items.forEach(function (item, i) {
      if (!byCat[item.category]) byCat[item.category] = { correct: 0, total: 0 };
      byCat[item.category].total++;
      if (correctFlags[i]) byCat[item.category].correct++;
    });
    var catHtml = '';
    Object.keys(byCat).forEach(function (cat) {
      var c = byCat[cat];
      var pct = (c.correct / c.total) * 100;
      catHtml += '<div class="cat-row">' +
        '<span class="cat-name">' + cat + '</span>' +
        '<span class="cat-bar"><span class="cat-bar-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="cat-score">' + c.correct + ' / ' + c.total + '</span></div>';
    });
    $('result-categories').innerHTML = catHtml;

    // Antwortübersicht mit Erklärungen
    var revHtml = '';
    items.forEach(function (item, i) {
      var given = state.answers[i];
      var ok = correctFlags[i];
      var givenText = given === null ? 'übersprungen' :
        LETTERS[given] + (item.optionType === 'text' ? ' – ' + stripHtml(item.options[given]) : '');
      var correctText = LETTERS[item.correct] +
        (item.optionType === 'text' ? ' – ' + stripHtml(item.options[item.correct]) : '');
      revHtml += '<details class="review-item ' + (ok ? 'ok' : 'fail') + '">' +
        '<summary><span class="review-mark">' + (ok ? '✓' : '✗') + '</span> ' +
        'Aufgabe ' + (i + 1) + ' (' + item.category + '): ' +
        (ok ? 'richtig' : 'falsch') + '</summary>' +
        '<div class="review-body">' +
        '<p><strong>Deine Antwort:</strong> ' + givenText + '</p>' +
        '<p><strong>Richtige Antwort:</strong> ' + correctText + '</p>' +
        '<p>' + item.explain + '</p>' +
        '</div></details>';
    });
    $('result-review').innerHTML = revHtml;

    showScreen('result');
  }

  function stripHtml(s) {
    var d = document.createElement('div');
    d.innerHTML = s;
    return d.textContent;
  }

  // ---------- Ereignisse ----------

  $('btn-start').addEventListener('click', function () {
    state.startedAt = Date.now();
    state.deadline = state.startedAt + TIME_LIMIT_MS;
    state.timerId = setInterval(tick, 250);
    tick();
    renderQuestion();
    showScreen('test');
  });

  $('btn-next').addEventListener('click', function () {
    if (state.selected === null) return;
    state.answers[state.index] = state.selected;
    advance();
  });

  $('btn-skip').addEventListener('click', function () {
    state.answers[state.index] = null;
    advance();
  });

  $('btn-restart').addEventListener('click', function () {
    window.location.reload();
  });
})();
