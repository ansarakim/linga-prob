(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'linga_video', V = load(KEY) || { t: 0, cta: 0 };
  var pl = $('pl'), shield = $('shield'), bar = $('bar'), seek = $('seek'), cta = $('cta'), cover = $('cover');
  var player, ready = false, begun = false, ended = false, dragging = false, state = -1, dur = 0;

  /* ── Батырма ── */
  cta.href = waLink('Linga-ның 1-сабағын тегін бастап көргім келеді.');
  cta.onclick = function () { track(8); };
  function showCta() {
    if (!cta.hidden) return;
    cta.hidden = false; V.cta = 1; store(KEY, V); track(7);
  }
  track(6);
  if (V.cta) cta.hidden = false;

  /* ── Толық экран ── */
  function isFull() { return document.fullscreenElement || document.webkitFullscreenElement || pl.classList.contains('full'); }
  function fake() { pl.classList.add('full'); document.body.style.overflow = 'hidden'; }
  function enterFull() {
    var fn = pl.requestFullscreen || pl.webkitRequestFullscreen;
    if (!fn) return fake();
    try {
      var p = fn.call(pl);
      if (p && p.then) p.then(function () {
        try { screen.orientation.lock('landscape').catch(function () {}); } catch (e) {}
      }, fake);
    } catch (e) { fake(); }
  }
  function exitFull() {
    pl.classList.remove('full'); document.body.style.overflow = '';
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else if (document.webkitFullscreenElement) document.webkitExitFullscreen();
  }
  $('fs').onclick = function () { if (isFull()) exitFull(); else enterFull(); };

  /* ── Ойнату ── */
  function toggle() { if (state === 1 || state === 3) player.pauseVideo(); else player.playVideo(); }
  $('play').onclick = shield.onclick = function () { if (ended) replay(); else toggle(); };
  function replay() {
    ended = false; cover.hidden = true; $('below').appendChild(cta);
    player.seekTo(0, true); player.playVideo();
  }
  $('again').onclick = replay;

  function finish() {
    if (ended) return;
    ended = true; player.pauseVideo(); exitFull(); showCta();
    /* YouTube-тың ұсынған видеоларының үстін біздің батырма жабады */
    cover.hidden = false; cover.insertBefore(cta, cover.firstChild);
    V.t = 0; store(KEY, V);
  }

  function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function paint(t) { if (!dragging) seek.value = t; $('time').textContent = fmt(dragging ? +seek.value : t) + ' / ' + fmt(dur); }
  seek.oninput = function () { dragging = true; paint(0); };
  seek.onchange = function () {
    dragging = false;
    if (ended) { ended = false; cover.hidden = true; $('below').appendChild(cta); }
    player.seekTo(+seek.value, true);
    if (+seek.value >= CFG.CTA_AT) showCta();
  };

  var lastT = -1, stillSince = 0, savedAt = 0;
  function tick() {
    if (!ready || ended) return;
    var t = player.getCurrentTime() || 0, now = Date.now();
    dur = player.getDuration() || dur;
    if (dur) seek.max = Math.floor(dur);
    if (t !== lastT) { stillSince = now; }
    /* Алғашқы басу тікелей YouTube-қа түседі (iPhone соны талап етеді), содан кейін біздің басқару */
    if (!begun && state === 1 && lastT >= 0 && t > lastT) { begun = true; shield.hidden = bar.hidden = false; }
    /* Ойнап тұр, бірақ уақыт жүрмейді: жарнама. «Өткізіп жіберу» басылуы үшін жол ашамыз */
    var stuck = begun && state !== 2 && now - stillSince > 1500;
    shield.style.pointerEvents = stuck ? 'none' : '';
    lastT = t;
    if (!begun) return;
    paint(t);
    if (state === 1 && now - savedAt > 2000) { savedAt = now; V.t = t; store(KEY, V); }
    if (t >= CFG.CTA_AT) showCta();
    if (dur && t >= dur - 0.6) finish();
  }

  function onState(e) {
    state = e.data;
    $('pico').setAttribute('d', state === 1 || state === 3 ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z');
    shield.classList.toggle('paused', state === 2);
    if (state === 2 && begun && !ended) { V.t = player.getCurrentTime(); store(KEY, V); }
    if (state === 0) finish();
  }

  window.onYouTubeIframeAPIReady = function () {
    if (failed) return;
    player = new YT.Player('yt', {
      width: '100%', height: '100%', videoId: CFG.VIDEO_ID,
      playerVars: { playsinline: 1, rel: 0, controls: 0, fs: 0, disablekb: 1, iv_load_policy: 3, start: Math.floor(V.t || 0), origin: location.origin },
      events: {
        onReady: function () { ready = true; clearTimeout(guard); setInterval(tick, 250); },
        onStateChange: onState,
        onError: function () { showCta(); }          // видео ашылмаса, адам тұйықта қалмасын
      }
    });
  };
  [].forEach.call(document.querySelectorAll('.strip'), function (s) { s.onclick = function () { if (ready) player.playVideo(); }; });

  /* Уақытты оқу мүмкін болмаса: кәдімгі плеер, батырма видеоның ұзақтығымен шығады */
  var failed = false, guard = setTimeout(fallback, 15000);
  function fallback() {
    if (ready || failed) return;
    failed = true;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + CFG.VIDEO_ID + '?playsinline=1&rel=0';
    f.allow = 'autoplay; encrypted-media; fullscreen'; f.allowFullscreen = true;
    var old = $('scr').querySelector('iframe') || $('yt');
    old.parentNode.replaceChild(f, old);
    [].forEach.call(document.querySelectorAll('.strip'), function (s) { s.remove(); });
    var sec = 0, iv = setInterval(function () { if (!document.hidden && ++sec >= CFG.CTA_AT) { clearInterval(iv); showCta(); } }, 1000);
  }
  var api = document.createElement('script');
  api.src = 'https://www.youtube.com/iframe_api'; api.onerror = fallback;
  document.head.appendChild(api);
})();
