/*
  Linga тесті: нәтижелерді Google кестеге жазады. Екі парақты өзі ашады: «Нәтижелер» және «Санақ».

  Қосу (бір рет), ескі тесттің кестесіне:
  1. Ескі нәтижелер түсетін Google кестені аш → Кеңейтімдер (Extensions) → Apps Script.
  2. Files жанындағы «+» → Script. Осы файлды толық қой, сақта. Ескі кодқа тиме.
  3. Deploy → Manage deployments → Edit (қарындаш). Version: New version. Execute as: Me.
     Who has access: Anyone. Deploy, рұқсат бер. Сілтеме сол күйі қалады.
  4. Кестені Алмасқа бөліс (Share).

  Сілтеме өзгерсе, жаңасын assets/common.js ішіндегі API_URL-ға қой.
*/
var TZ = 'Asia/Almaty';
var SHEET_ID = '';   // бос болса, скрипт қосылған кестенің өзі. Нақты ID тек Google-дағы көшірмеде тұрады
var HEAD = ['Уақыты', 'Аты', 'WhatsApp', 'Кімге', 'Не үшін', 'Өзі қиын дегені', 'Грамматика / Сөздік қор / Ойлау',
  'Деңгейі', 'Ең әлсіз жері', '12 жауабы', 'Тестке кеткен уақыт', 'WhatsApp батырмасын басты ма', 'ID'];
var COUNT = ['Күні', '1. Тест бетін ашты', '2. Тестті бастады', '3. 12 сұрақты бітірді', '4. Нөмірін қалдырды',
  '5. «Тегін видеоны WhatsApp-та алу» басты', '6. Видео бетін ашты', '7. Видеоның соңына жетті (батырма шықты)',
  '8. «Тегін 1-сабақты WhatsApp-та алу» басты'];

function doPost(e) {
  var out = { ok: false }, lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    lock.waitLock(25000);
    if (d.t === 'ev') count_(d.n);
    else if (d.t === 'res') save_(d);
    else throw new Error('type');
    SpreadsheetApp.flush();
    out.ok = true;
  } catch (err) {
    out.error = String(err);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_(name, head) {
  var ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
function now_(f) { return Utilities.formatDate(new Date(), TZ, f); }
/* Мәтін формула болып кетпесін, тым ұзын болмасын */
function txt_(v, max) { return String(v == null ? '' : v).replace(/^[=+\-@\s]+/, '').slice(0, max || 60); }

function find_(sh, col, value) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  var v = sh.getRange(2, col, n, 1).getDisplayValues();
  for (var i = n - 1; i >= 0; i--) if (v[i][0] === value) return i + 2;
  return 0;
}

/* Бір адамға бір жол: дерек қайта келсе, жаңа жол қосылмайды */
function save_(d) {
  var id = txt_(d.id, 40), p = String(d.phone || '').replace(/\D/g, '');
  if (!/^[a-z0-9]{10,40}$/.test(id)) throw new Error('id');
  if (!/^7\d{10}$/.test(p)) throw new Error('phone');
  var sh = sheet_('Нәтижелер', HEAD), row = find_(sh, HEAD.length, id);
  if (!row) {
    row = sh.getLastRow() + 1;
    if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 100);
    var phone = '+7 ' + [p.slice(1, 4), p.slice(4, 7), p.slice(7, 9), p.slice(9)].join(' ');
    sh.getRange(row, 1, 1, HEAD.length).setNumberFormat('@').setValues([[now_('dd.MM.yyyy HH:mm'), txt_(d.name), phone,
      txt_(d.who), txt_(d.why), txt_(d.hard), txt_(d.points), txt_(d.level), txt_(d.weak), txt_(d.answers, 1500), txt_(d.spent), '', id]]);
  }
  var wa = sh.getRange(row, 12);
  if (d.wa && !wa.getDisplayValue()) wa.setValue('Иә, ' + now_('HH:mm'));
}

function count_(n) {
  n = Number(n);
  if (!(n >= 1 && n <= 8 && n % 1 === 0)) throw new Error('n');
  var sh = sheet_('Санақ', COUNT), day = now_('dd.MM.yyyy'), row = find_(sh, 1, day);
  if (!row) {
    row = sh.getLastRow() + 1;
    if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 100);
    sh.getRange(row, 1).setNumberFormat('@').setValue(day);
    sh.getRange(row, 2, 1, 8).setValues([[0, 0, 0, 0, 0, 0, 0, 0]]);
  }
  var c = sh.getRange(row, n + 1);
  c.setValue(Number(c.getValue()) + 1);
}
