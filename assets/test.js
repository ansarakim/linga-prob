(function () {
  /* ── Мазмұны ───────────────────────────────────────────── */
  var PARTS = [
    { k: 'g', name: 'Грамматика', low: 'грамматика', short: 'грамматика',
      weak: 'Сөйлем құрағанда қате кетеді. Айтқың келген ой басқаша шығады. Бірақ тек грамматика жаттау жеткіліксіз.',
      near: 'Негізің жақсы, бірақ күрделі сөйлемде әлі қате кетеді. Ал тек грамматика жаттау жеткіліксіз.',
      acc: 'Грамматикаңды' },
    { k: 'v', name: 'Сөздік қор', low: 'сөздік қор', short: 'сөздік қор',
      weak: 'Айтар ойың бар, ал керек сөз шықпайды. Бірақ тек сөз жаттау жеткіліксіз.',
      near: 'Негізің жақсы, бірақ кейде керек сөз шықпай қалады. Ал тек сөз жаттау жеткіліксіз.',
      acc: 'Сөздік қорыңды' },
    { k: 't', name: 'Ағылшынша ойлау', low: 'ағылшынша ойлау', short: 'ойлау',
      weak: 'Іштей қазақшадан аударасың, сондықтан жауабың кешігеді. Бірақ тек көп сөйлеу жеткіліксіз.',
      near: 'Негізің жақсы, бірақ кейде іштей аударып, жауабың кешігеді. Ал тек көп сөйлеу жеткіліксіз.',
      acc: 'Ағылшынша ойлауыңды' }
  ];
  var WHY = ['Жұмысқа', 'IELTS-ке', 'Оқуға', 'Саяхатқа', 'Өзім үшін'];
  var HARD = ['Сөйлем құрасам, қате кетеді', 'Керек сөз шықпайды', 'Жауабым кешігеді'];
  var IDK = 'Білмеймін';
  var BUILD = 'Сөздерді ретімен басып, ағылшынша сөйлем құра', GAP = 'Бос орынға не қойылады?';
  var Q = [
    { p: 'g', build: 1, task: BUILD, q: 'Ол (ер) Алматыда тұрады.', a: 'He lives in Almaty', x: ['live'] },
    { p: 'g', build: 1, task: BUILD, q: 'Оның (ер) бойы ағасынан ұзын.', a: 'He is taller than his brother', x: ['tall'] },
    { p: 'g', task: GAP, q: 'I have lived here ___ 2020.', a: 'since', x: ['for', 'from'] },
    { p: 'g', task: GAP, q: 'If I had known, I ___ you.', a: 'would have called', x: ['will call', 'had called'] },
    { p: 'v', img: 'assets/bread.svg', q: 'Суретте не бар?', a: 'bread', x: ['egg', 'cake'] },
    { p: 'v', q: '«Ауа райы» ағылшынша қалай?', a: 'weather', x: ['winter', 'water'] },
    { p: 'v', q: '"Can I borrow your pen?" деген не?', a: 'Қаламыңды бере тұрасың ба?', x: ['Қаламыңды сатасың ба?', 'Қаламың қайда?'] },
    { p: 'v', q: '"I can\'t afford it." деген не?', a: 'Оған ақшам жетпейді.', x: ['Оны қаламаймын.', 'Оны таба алмаймын.'] },
    { p: 't', q: 'Where do you live?', a: 'In Almaty', x: ['At five o\'clock', 'Yes, I do'] },
    { p: 't', q: 'How old are you?', a: 'I\'m twenty', x: ['I\'m fine', 'I\'m a student'] },
    { p: 't', q: 'What time is it?', a: 'It\'s seven', x: ['It\'s Monday', 'It\'s cold'] },
    { p: 't', q: 'Do you want some tea?', a: 'Yes, please', x: ['Yes, I am', 'At home'] }
  ];
  var LEVELS = [['A1', 'бастапқы деңгей'], ['A2', 'қарапайым деңгей'], ['B1', 'орта деңгей'], ['B2', 'ортадан жоғары']];

  /* ── Күй: әр қадам сақталады, бет жабылса сол жерден жалғасады ── */
  var KEY = 'linga_test';
  if (/[?&]new=1/.test(location.search)) {          // тексеруге: ?new=1 тестті басынан ашады
    store(KEY, null); history.replaceState(null, '', location.pathname);
  }
  var S = load(KEY);
  if (!S || !S.step) S = { id: newId(), step: 'start', hard: [], ans: {}, ms: 0 };
  function save() { store(KEY, S); }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }

  function steps() {
    var a = ['start', 'who'];
    if (S.who === 'kid') a.push('kid');
    a.push('why', 'hard', 1, 2, 3, 4, 5, 6, 7, 8, 'warn', 9, 10, 11, 12, 'form', 'result');
    return a;
  }

  /* Тестке кеткен уақыт: бет көрініп тұрған кез ғана саналады */
  var last = Date.now();
  function clock() {
    var now = Date.now();
    if (!document.hidden || clock.hiding) {
      if (S.step !== 'start' && S.step !== 'form' && S.step !== 'result') S.ms += Math.max(0, now - last);
    }
    last = now;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { clock.hiding = true; clock(); clock.hiding = false; save(); } else last = Date.now();
  });
  window.addEventListener('pagehide', function () { clock(); save(); });

  /* ── Көмекші ──────────────────────────────────────────── */
  var app = document.getElementById('app'), timer = 0, readyAt = 0;
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* Екі рет басып қалса, келесі сұраққа кездейсоқ жауап кетпесін */
  function tooSoon() { return Date.now() < readyAt; }

  function next() {
    clearTimeout(timer); clock();
    var a = steps(); S.step = a[a.indexOf(S.step) + 1];
    save(); render();
  }

  /* Басылған нұсқа сәл көрініп тұрады да, келесіге өтеді */
  function pick(b, fn) {
    if (tooSoon()) return;
    readyAt = Infinity; clearTimeout(timer);
    b.classList.add('on');
    setTimeout(function () { fn(); next(); }, 140);
  }

  /* ── Экрандар ─────────────────────────────────────────── */
  function render() {
    app.textContent = '';
    readyAt = Date.now() + 250;
    var s = S.step, order = ['who', 'why', 'hard', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], at = order.indexOf(s);
    if (s === 'warn') at = 11;
    if (s === 'kid') at = 1;
    if (at >= 0) {
      var p = el('div', 'prog'), f = el('i');
      f.style.width = ((at + 1) / order.length * 100) + '%';
      app.appendChild(add(p, f));
    }
    if (typeof s === 'number') question(Q[s - 1], s); else VIEW[s]();
    window.scrollTo(0, 0);
    var h = app.querySelector('h1');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }

  var VIEW = {
    start: function () {
      var logo = el('img', 'logo');
      logo.src = 'assets/favicon.png'; logo.alt = 'Linga'; logo.width = logo.height = 52;
      add(app, logo, add(el('div', 'hero'), ladder(-1)),
        add(el('div', 'start'), el('h1', '', 'Ағылшының қай деңгейде?'),
          el('p', 'lead', '2–3 минутта деңгейіңді және қай жерің әлсіз екенін біл.'),
          btn('btn', 'Тестті бастау', function () { track(2); next(); })));
    },
    who: function () {
      choices('Ағылшын кімге керек?', ['Өзіме', 'Балама'], function (v) { S.who = v === 'Балама' ? 'kid' : 'me'; });
    },
    kid: function () {
      app.appendChild(add(el('div', 'mid'), el('h1', '', 'Онда тестті балаң тапсырсын'), el('div', 'gap'),
        btn('btn', 'Әрі қарай', function () { if (!tooSoon()) next(); })));
    },
    why: function () { choices('Не үшін керек?', WHY, function (v) { S.why = v; }); },
    hard: function () {
      var box = el('div', 'opts'), rows = [];
      var go = btn('btn gap', 'Әрі қарай', function () { if (!tooSoon()) next(); });
      function paint() {
        rows.forEach(function (r, i) {
          var on = i < 3 ? S.hard.indexOf(i) >= 0 : S.hard.length === 3;
          r.classList.toggle('on', on); r.setAttribute('aria-checked', on);
        });
        go.disabled = !S.hard.length;
      }
      HARD.concat('Үшеуі де қиын').forEach(function (t, i) {
        var b = btn('opt chk', null, function () {
          if (i === 3) S.hard = S.hard.length === 3 ? [] : [0, 1, 2];
          else if (S.hard.indexOf(i) >= 0) S.hard = S.hard.filter(function (x) { return x !== i; });
          else S.hard = S.hard.concat(i).sort();
          save(); paint();
        });
        b.setAttribute('role', 'checkbox');
        var c = el('span', 'box');
        c.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.8"/></svg>';
        rows.push(b); box.appendChild(add(b, c, el('span', '', t)));
      });
      add(app, el('h1', '', 'Саған қайсысы қиын?'), el('p', 'note', 'Бірнешеуін таңдауға болады'), box, go);
      paint();
    },
    warn: function () {
      app.appendChild(add(el('div', 'mid'), el('h1', '', 'Соңғы бөлім: тез жауап бер'),
        el('p', 'lead', '4 оңай сұрақ, әрқайсысына ' + CFG.SPEED_SECONDS + ' секунд. Аударма, бірден жауап бер.'),
        btn('btn', 'Дайынмын', function () { if (!tooSoon()) next(); })));
    },
    form: form,
    result: result
  };

  /* Төрт деңгейдің баспалдағы: бірінші экранда және нәтижеде */
  function ladder(upTo) {
    var s = el('div', 'steps'); s.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 4; i++) s.appendChild(el('i', i <= upTo ? 'f' : ''));
    return s;
  }

  function choices(title, list, set) {
    var box = el('div', 'opts');
    list.forEach(function (t) { var b = btn('opt', t, function () { pick(b, function () { set(t); }); }); box.appendChild(b); });
    add(app, el('h1', '', title), box);
  }

  function answer(n, text) { S.ans[n] = { v: text, ok: text === Q[n - 1].a ? 1 : 0 }; if (n === 12) track(3); }

  function question(q, n) {
    if (q.build) return builder(q, n);
    var speed = q.p === 't', bar;
    if (speed) app.appendChild(add(el('div', 'time'), bar = el('i')));
    if (q.task) app.appendChild(el('p', 'task', q.task));
    if (q.img) { var im = el('img', 'pic'); im.src = q.img; im.alt = 'Сурет'; app.appendChild(im); }
    var h = el('h1', '', q.q), box = el('div', 'opts'), end = Infinity;
    if (speed || q.task) h.lang = 'en';
    shuffle([q.a].concat(q.x)).concat(speed ? [] : IDK).forEach(function (t) {
      var b = btn('opt' + (t === IDK ? ' idk' : ''), t, function () {
        if (Date.now() < end) pick(b, function () { answer(n, t); });
      });
      box.appendChild(b);
    });
    add(app, h, box);
    if (!speed) return;
    /* Уақыт сұрақ экранға толық салынғаннан кейін басталады */
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      if (S.step !== n) return;
      var ms = CFG.SPEED_SECONDS * 1000;
      end = Date.now() + ms;
      bar.style.animation = 'run ' + ms + 'ms linear forwards';
      timer = setTimeout(function () { readyAt = Infinity; answer(n, 'үлгермеді'); next(); }, ms);
    }); });
  }

  function builder(q, n) {
    var right = q.a.split(' '), words, placed = [];
    do { words = shuffle(right.concat(q.x)); } while (words.join(' ').indexOf(q.a) === 0);
    var line = el('div', 'line'), bank = el('div', 'bank');
    line.lang = bank.lang = 'en';
    var done = btn('btn', 'Дайын', function () { finish(placed.map(function (i) { return words[i]; }).join(' ')); });
    function finish(text) { if (tooSoon()) return; readyAt = Infinity; answer(n, text); next(); }
    function paint() {
      line.textContent = '';
      placed.forEach(function (i) {
        line.appendChild(btn('w', words[i], function () { placed.splice(placed.indexOf(i), 1); paint(); }));
      });
      [].forEach.call(bank.children, function (b, i) { b.classList.toggle('used', placed.indexOf(i) >= 0); });
      done.disabled = !placed.length;
    }
    words.forEach(function (w, i) {
      bank.appendChild(btn('w', w, function () { if (placed.indexOf(i) < 0) { placed.push(i); paint(); } }));
    });
    add(app, el('p', 'task', q.task), el('h1', '', q.q), line, bank,
      add(el('div', 'two'), done, btn('ghost', IDK, function () { finish(IDK); })));
    paint();
  }

  /* ── Аты мен нөмірі ───────────────────────────────────── */
  function group(d) { return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8)].filter(Boolean).join(' '); }

  function form() {
    var kid = S.who === 'kid', f = el('form'); f.noValidate = true;
    function field(label, type, prefix) {
      var l = el('label', '', label), w = el('div', 'inp'), i = el('input');
      i.type = type; i.id = 'f-' + type; l.htmlFor = i.id;
      if (prefix) w.appendChild(el('b', '', prefix));
      w.appendChild(i); add(f, l, w);
      return { i: i, w: w };
    }
    add(f, el('h1', '', 'Нәтижең дайын!'), el('p', 'lead', kid
      ? 'Балаңның аты мен өзіңнің WhatsApp нөміріңді жаз, деңгейі мен әлсіз жері осы бетте бірден шығады.'
      : 'Атың мен WhatsApp нөміріңді жаз, деңгейің мен әлсіз жерің осы бетте бірден шығады.'));
    f.querySelector('.lead').style.marginBottom = '4px';
    var name = field(kid ? 'Балаңның аты:' : 'Атың:', 'text'), tel = field(kid ? 'Өзіңнің WhatsApp нөмірің:' : 'WhatsApp нөмірің:', 'tel', '+7');
    name.i.maxLength = 40; name.i.autocomplete = kid ? 'off' : 'given-name'; tel.i.autocomplete = 'tel'; tel.i.inputMode = 'tel';
    var err = el('p', 'err', 'Нөмірді тексерші, 10 сан болуы керек'); err.hidden = true; err.setAttribute('role', 'alert');
    var go = el('button', 'btn gap', 'Нәтижемді көру'); go.type = 'submit';
    add(f, err, go, el('p', 'small', 'Нөміріңе Linga командасы жазуы мүмкін.'));
    app.appendChild(f);

    var prev = '';
    tel.i.oninput = function () {
      var raw = tel.i.value, caret = tel.i.selectionStart;
      if (raw.trim() === '+') return;
      var before = raw.slice(0, caret).replace(/\D/g, '').length, d = raw.replace(/\D/g, ''), n = d.length;
      if (/^\s*\+\s*7/.test(raw) || d[0] === '8') d = d.slice(1);                 // «+7…», «8…»
      else if (n === 11 && d[0] === '7' && n - prev.length > 1) d = d.slice(1);   // «7701…» болып қойылған не автотолтырылған
      /* «+7» тұрса да, 7-ні қайта жазған: 770…, 774… деген код жоқ, сондықтан бірінші 7 артық */
      else if (n > 10 && /^7(70|74)/.test(d)) d = d.slice(1);
      before = Math.max(0, before - (n - d.length));
      var extra = d.length > 10;
      d = d.slice(0, 10);                                                        // 10 саннан артық жазылмайды
      prev = d;
      var out = group(d), pos = 0;
      for (var c = 0; pos < out.length && c < before; pos++) if (/\d/.test(out[pos])) c++;
      tel.i.value = out;
      tel.i.setSelectionRange(pos, pos);
      err.hidden = !extra; tel.w.classList.toggle('bad', extra);
    };
    /* Атқа цифр мен таңба жазылмайды */
    name.i.oninput = function () {
      var raw = name.i.value, bad = /[0-9_+=<>@#$%^&*(){}\[\]|\\\/:;"!?,~`№]/g, ok = raw.replace(bad, '');
      if (ok !== raw) {
        var at = raw.slice(0, name.i.selectionStart).replace(bad, '').length;
        name.i.value = ok; name.i.setSelectionRange(at, at);
      }
      name.w.classList.remove('bad');
    };

    f.onsubmit = function (e) {
      e.preventDefault();
      if (S.step !== 'form') return;
      var nm = name.i.value.trim().replace(/\s+/g, ' '), d = tel.i.value.replace(/\D/g, '');
      var okN = /[^\s.'’-]/.test(nm), okT = d.length === 10;
      name.w.classList.toggle('bad', !okN); tel.w.classList.toggle('bad', !okT); err.hidden = okT;
      if (!okN) return name.i.focus();
      if (!okT) return tel.i.focus();
      S.name = nm; S.phone = '+7 ' + group(d);
      track(4); next(); sync();
    };
  }

  /* ── Ұпай ─────────────────────────────────────────────── */
  function calc() {
    var sc = { g: 0, v: 0, t: 0 };
    Q.forEach(function (q, i) { if (S.ans[i + 1]) sc[q.p] += S.ans[i + 1].ok; });
    var pts = PARTS.map(function (p) { return sc[p.k]; }), sum = sc.g + sc.v;
    var min = Math.min.apply(null, pts);
    var tied = [0, 1, 2].filter(function (i) { return pts[i] === min; });
    var marked = tied.filter(function (i) { return S.hard.indexOf(i) >= 0; });
    return { pts: pts, level: LEVELS[sum <= 2 ? 0 : sum <= 4 ? 1 : sum <= 6 ? 2 : 3], weak: min === 4 ? -1 : (marked.length ? marked : tied)[0] };
  }
  function word(pts, weak) {
    if (weak) return pts === 3 ? 'осыны көтеру керек' : 'ең әлсіз жерің';
    return pts < 2 ? 'әлсіз' : ['орташа', 'жақсы', 'өте жақсы'][pts - 2];
  }

  /* ── Кестеге сақтау ───────────────────────────────────── */
  function record() {
    var r = calc(), sec = Math.round(S.ms / 1000);
    var hard = S.hard.map(function (i) { return PARTS[i].short; }).join(', ');
    return {
      t: 'res', id: S.id, name: S.name, phone: S.phone,
      who: S.who === 'kid' ? 'Балама' : 'Өзіме', why: S.why, hard: hard.charAt(0).toUpperCase() + hard.slice(1),
      points: r.pts.join(' / '), level: r.level[0], weak: r.weak < 0 ? '–' : PARTS[r.weak].name,
      answers: Q.map(function (q, i) { var a = S.ans[i + 1] || {}; return (i + 1) + ') ' + a.v + (a.ok ? ' ✓' : ' ✗'); }).join('\n'),
      spent: Math.floor(sec / 60) + ' мин ' + (sec % 60) + ' с', wa: S.wa ? 1 : 0
    };
  }
  /* Нәтиже экраны мұны күтпейді; жетпей қалса, бет келесі ашылғанда қайта жіберіледі */
  function sync() {
    if (S.step !== 'result' || (S.saved && (!S.wa || S.waSaved))) return;
    var wa = S.wa;
    send(record(), function () { S.saved = 1; if (wa) S.waSaved = 1; save(); }, true);
  }
  window.addEventListener('online', sync);
  window.addEventListener('pageshow', function (e) { if (e.persisted) sync(); });

  /* ── Нәтиже ───────────────────────────────────────────── */
  function result() {
    var r = calc(), kid = S.who === 'kid';
    app.appendChild(add(el('div', 'res'), el('h1', '', S.name + ', деңгейің шамамен ' + r.level[0] + ' (' + r.level[1] + ')'), ladder(LEVELS.indexOf(r.level))));
    var ol = el('ol', 'scores');
    PARTS.forEach(function (p, i) {
      var li = el('li', i === r.weak ? 'weak' : ''), b = el('div', 'bar4');
      li.appendChild(document.createTextNode(p.name + ': ' + r.pts[i] + '/4, ' + word(r.pts[i], i === r.weak)));
      for (var j = 0; j < 4; j++) b.appendChild(el('i', j < r.pts[i] ? 'f' : ''));
      ol.appendChild(add(li, b));
    });
    var t = el('div', 'txt');
    if (r.weak < 0) {
      t.appendChild(el('p', '', 'Үш бөлігің де жақсы, негізің бар. Енді оларды бірге әрі қарай дамыту керек. Мұны қалай істейтініңді 8 минуттық видеода көрсетемін.'));
    } else {
      var w = PARTS[r.weak], p2 = el('p'), p3 = el('p');
      add(p2, el('b', '', 'Нәтиже үшеуі бірге өскенде ғана болады.'), el('br'),
        document.createTextNode('Мен де нөлден бастадым. Грамматиканы, сөздік қорды және ағылшынша ойлауды бірге дамытқанда ғана IELTS 7.5-ке жеттім.'));
      add(p3, el('b', '', 'Енді сенің кезегің.'),
        document.createTextNode(' ' + w.acc + ' немен күшейтетініңді және қалған екеуімен қалай бірге дамытатыныңды 8 минуттық видеода көрсетемін.'));
      add(t, el('p', '', r.pts[r.weak] === 3 ? w.near : w.weak), p2, p3);
    }
    var who = el('div', 'who'), im = el('img');
    im.alt = 'Әкім Аңсар'; im.width = im.height = 64;
    im.onerror = function () { im.remove(); };       // сурет файлы әлі қойылмаса, тек аты тұрады
    im.src = 'assets/ansar.jpg';
    add(who, im, el('div', '', 'Әкім Аңсар, Linga-ның негізін қалаушы'));

    var line = PARTS.map(function (p, i) { return (i ? p.low : p.name) + ' ' + r.pts[i] + '/4'; }).join(', ');
    var a = el('a', 'btn', 'Тегін видеоны WhatsApp-та алу');
    a.href = waLink(kid
      ? 'Сәлем! 8 минуттық видеоны алғым келеді.\nБаламның тест нәтижесі: ' + S.name + ', ' + r.level[0] + '\n' + line
      : 'Сәлем! Мен ' + S.name + ', 8 минуттық видеоны алғым келеді.\nДеңгейім: ' + r.level[0] + '\n' + line);
    a.onclick = function () { S.wa = 1; save(); sync(); track(5); };
    add(app, ol, t, who, add(el('div', 'stick'), a));
  }

  track(1);
  save();
  render();
  sync();
})();
