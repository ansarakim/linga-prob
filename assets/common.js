/* Екі бетке ортақ баптаулар. Өзгертетін нәрсенің бәрі осы жерде. */
var CFG = {
  // Google Apps Script сілтемесі (ескі тесттегі кесте). apps-script/Code.gs ішіндегі нұсқауды қара
  API_URL: 'https://script.google.com/macros/s/AKfycbzeDIFMbkxuAf8n1lxXgIuSeHBZnWiLjYBgMx4U4wgbN987Z2bPXtVgHzniSVMGUJLPgw/exec',
  WA: '77080094916',
  SPEED_SECONDS: 8,          // тез жауап беретін 4 сұраққа берілетін уақыт
  VIDEO_ID: 'Pjcz52Gx8Ug',
  CTA_AT: 8 * 60 + 14        // видео бетіндегі батырма шығатын сәт (секунд)
};

/* localStorage жабық болса да (кейбір ішкі браузер) бет жұмыс істей береді */
function load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

function waLink(text) { return 'https://wa.me/' + CFG.WA + '?text=' + encodeURIComponent(text); }

/* POST: деректер сілтемеде көрінбейді. true = кесте қабылдады. */
function post(data) {
  if (!CFG.API_URL) return Promise.resolve(false);
  return fetch(CFG.API_URL, { method: 'POST', body: JSON.stringify(data), keepalive: true })
    .then(function (r) { return r.json(); })
    .then(function (j) { return !!j.ok; })
    .catch(function () { return false; });
}
/* Бет WhatsApp-қа ауысып жатқанда да жетеді */
function beacon(data) {
  if (!CFG.API_URL) return;
  var ok = false;
  try { ok = navigator.sendBeacon(CFG.API_URL, JSON.stringify(data)); } catch (e) {}
  if (!ok) post(data);
}

/* 3-бөлімдегі 8 санақ. Бір адам бір күнде әр қадамда бір рет саналады. */
var trackMem = {};
function track(n) {
  var d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  var s = load('linga_count');
  if (!s || s.day !== day) s = { day: day, sent: {} };
  if (s.sent[n] || trackMem[day + n]) return;
  s.sent[n] = trackMem[day + n] = 1;
  store('linga_count', s);
  beacon({ t: 'ev', n: n });
}
