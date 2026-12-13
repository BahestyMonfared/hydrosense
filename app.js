/* HydroSense — project website interactions */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var REPO = 'BahestyMonfared/hydrosense';

  /* ---------- nav, progress, parallax, to-top ---------- */
  var nav = $('#nav'), prog = $('#progress'), toTop = $('#toTop');
  var heroBg = $('#heroBg'), bandBg = $('#bandBg'), band = $('.band');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    nav.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('on', y > 900);
    if (!reduce) {
      if (y < window.innerHeight * 1.2) heroBg.style.transform = 'translate3d(0,' + (y * 0.35) + 'px,0)';
      var r = band.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        bandBg.style.transform = 'translate3d(0,' + (p * 80) + 'px,0)';
      }
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  var burger = $('#burger');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#navLinks a').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });
  });

  // active link
  var links = $$('#navLinks a');
  var secObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id); });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(function (l) { var s = $(l.getAttribute('href')); if (s) secObs.observe(s); });

  /* ---------- reveal on scroll ---------- */
  var revObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(function (el) { revObs.observe(el); });

  /* ---------- count-up stats ---------- */
  var cntObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      cntObs.unobserve(e.target);
      var el = e.target, end = +el.dataset.count, t0 = null, dur = 1600;
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(function (el) { cntObs.observe(el); });

  /* ---------- hero rotator ---------- */
  var words = ['terraced farms.', 'hill-slope fields.', 'smallholder growers.', 'Bangladesh.'];
  var rot = $('#rotator'), wi = 0, ci = words[0].length, del = false;
  function typeLoop() {
    var w = words[wi];
    if (!del) {
      ci++;
      rot.textContent = w.slice(0, ci);
      if (ci >= w.length) { del = true; return setTimeout(typeLoop, 2200); }
      return setTimeout(typeLoop, 70);
    }
    ci--;
    rot.textContent = w.slice(0, ci);
    if (ci <= 0) { del = false; wi = (wi + 1) % words.length; return setTimeout(typeLoop, 300); }
    setTimeout(typeLoop, 35);
  }
  rot.textContent = words[0];
  if (!reduce) setTimeout(function () { del = true; typeLoop(); }, 2600);

  /* ---------- hero rain ripples ---------- */
  var cv = $('#rain'), ctx = cv.getContext('2d'), ripples = [], drops = [], heroOn = true, W = 0, H = 0;
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.offsetWidth; H = cv.offsetHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  window.addEventListener('resize', size);
  new IntersectionObserver(function (e) { heroOn = e[0].isIntersecting; if (heroOn) requestAnimationFrame(draw); }).observe($('.hero'));
  var last = 0;
  function draw(t) {
    if (!heroOn || reduce) return;
    ctx.clearRect(0, 0, W, H);
    if (t - last > 260) {
      last = t;
      drops.push({ x: Math.random() * W, y: -20, v: 7 + Math.random() * 6, ty: H * (0.45 + Math.random() * 0.5) });
    }
    ctx.strokeStyle = 'rgba(186,230,253,.45)';
    ctx.lineWidth = 1.2;
    drops = drops.filter(function (d) {
      d.y += d.v;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 1.5, d.y - 14); ctx.stroke();
      if (d.y >= d.ty) { ripples.push({ x: d.x, y: d.y, r: 1, a: 0.5 }); return false; }
      return true;
    });
    ripples = ripples.filter(function (r) {
      r.r += 0.9; r.a -= 0.008;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r * 2, r.r * 0.6, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(186,230,253,' + Math.max(r.a, 0) + ')';
      ctx.stroke();
      return r.a > 0;
    });
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  /* ---------- hero phone live data ---------- */
  var hz = { A: 33, B: 27.4 }, hMin = 360, hWater = 5.8, hRun = 0;
  function hTick() {
    hMin++;
    var hh = Math.floor(hMin / 60) % 24, mm = hMin % 60;
    $('#hClock').textContent = (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    ['A', 'B'].forEach(function (k) { hz[k] = Math.max(22, hz[k] - (0.15 + Math.random() * 0.25)); });
    if (hRun > 0) {
      hz[hRun] += 1.6; hWater += 0.6; hRun = hz[hRun] >= 34.5 ? 0 : hRun;
    } else {
      var driest = Object.keys(hz).sort(function (a, b) { return hz[a] - hz[b]; })[0];
      if (hz[driest] < 30) hRun = driest;
    }
    ['A', 'B'].forEach(function (k) {
      $('#h' + k).textContent = hz[k].toFixed(1) + '%';
      $('#h' + k + 'b').style.width = Math.min(100, (hz[k] / 40) * 100) + '%';
    });
    $('#hLed').classList.toggle('on', !!hRun);
    $('#hPump').textContent = hRun ? 'Watering zone ' + (hRun === 'A' ? 1 : 2) : 'Pump idle';
    $('#hW').textContent = hWater.toFixed(1) + ' L';
  }
  setInterval(function () { if (heroOn) hTick(); }, 1400);

  /* ---------- feature card tilt + spotlight ---------- */
  if (!reduce && window.matchMedia('(hover:hover)').matches) {
    $$('.feature').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
        var rx = ((y / r.height) - 0.5) * -8, ry = ((x / r.width) - 0.5) * 8;
        c.style.transform = 'perspective(700px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }

  /* ---------- how it works steps ---------- */
  var steps = $$('.step'), imgs = $$('.step-visual img'), cap = $('#stepCap'), si = 0, stTimer;
  var caps = [
    'θ1 31.2% · θ2 26.8% · 29.1 °C',
    'rain 0.0 mm → zone 2 selected · dose capped',
    'valve B open · pulse 25 s · 1.9 L delivered ✓',
    'synced · 5-day plan updated · valid 36 h'
  ];
  function setStep(i, user) {
    si = i;
    steps.forEach(function (s, k) {
      s.classList.toggle('active', k === i);
      var b = $('.bar', s); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    });
    imgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
    cap.textContent = caps[i];
    clearTimeout(stTimer);
    if (!user) stTimer = setTimeout(function () { setStep((si + 1) % steps.length); }, 6000);
    else stTimer = setTimeout(function () { setStep((si + 1) % steps.length); }, 12000);
  }
  steps.forEach(function (s, k) { s.addEventListener('click', function () { setStep(k, true); }); });
  var howObs = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { setStep(si); howObs.disconnect(); } }, { threshold: 0.3 });
  howObs.observe($('#how'));

  /* ---------- simulator ---------- */
  var LOW = 30, TARGET = 34.5, MAXPULSE = 2.5;
  var zones = [{ id: '1', m: 33.0 }, { id: '2', m: 26.0 }];
  var rain = false, busy = false, auto = null, clock = 360, cycle = 0;
  var terr = $('#terraces'), ctl = $('#zoneCtl'), logEl = $('#log'), field = $('#field');
  var sproutSvg = '<svg viewBox="0 0 20 24"><use href="#sprout"/></svg>';
  zones.forEach(function (z) {
    var t = document.createElement('div');
    t.className = 'terrace';
    t.innerHTML = '<div class="top"><span>Zone ' + z.id + '</span><span class="pct"></span></div>' +
      '<div class="plants">' + new Array(6).join(sproutSvg) + '</div>' +
      '<div class="drip">' + [8, 22, 36, 50, 64, 78, 92].map(function (p, k) { return '<i style="left:' + p + '%;animation-delay:' + (k * 0.13) + 's"></i>'; }).join('') + '</div>';
    terr.appendChild(t); z.el = t;
    var l = document.createElement('label');
    l.innerHTML = 'Zone ' + z.id + ' moisture <input type="range" min="15" max="40" step="0.5" aria-label="Zone ' + z.id + ' soil moisture">';
    ctl.appendChild(l); z.sl = $('input', l);
    z.sl.addEventListener('input', function () { z.m = +z.sl.value; paint(); });
  });
  function mix(a, b, k) { return Math.round(a + (b - a) * k); }
  function paint() {
    zones.forEach(function (z) {
      var k = Math.max(0, Math.min(1, (z.m - 15) / 23));
      z.el.style.backgroundColor = 'rgb(' + mix(201, 92, k) + ',' + mix(162, 58, k) + ',' + mix(107, 30, k) + ')';
      $('.pct', z.el).textContent = z.m.toFixed(1) + '%';
      z.el.classList.toggle('dry', z.m < LOW);
      z.sl.value = z.m;
    });
  }
  function ts() { var h = Math.floor(clock / 60) % 24, m = clock % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function log(msg, cls) {
    var d = document.createElement('div');
    d.innerHTML = '<span class="t">[' + ts() + ']</span> <span class="' + (cls || '') + '">' + msg + '</span>';
    logEl.appendChild(d);
    while (logEl.children.length > 70) logEl.removeChild(logEl.firstChild);
    logEl.scrollTop = logEl.scrollHeight;
  }
  function et(skip) { zones.forEach(function (z) { if (z !== skip) z.m = Math.max(15, z.m - (0.25 + Math.random() * 0.35)); }); }
  function setPump(on, id) {
    $('#simLed').classList.toggle('on', on);
    $('#simPump').textContent = on ? 'Pump ON · valve ' + id : 'Pump OFF';
  }
  function runCycle() {
    if (busy) return;
    clock++; cycle++;
    log('cycle ' + cycle + ' · read zone 1 ' + zones[0].m.toFixed(1) + '%  zone 2 ' + zones[1].m.toFixed(1) + '%', 'info');
    if (rain) {
      log('forecast: 6.2 mm rain in next 12 h (≥ 5 mm) → rain-skip, pump stays OFF', 'warn');
      paint(); return;
    }
    var need = zones.filter(function (z) { return z.m < LOW; });
    if (!need.length) {
      log('all zones ≥ ' + LOW + '% → no irrigation needed', 'ok');
      et(); paint(); return;
    }
    var z = need.sort(function (a, b) { return a.m - b.m; })[0];
    var dose = Math.min(TARGET - z.m, MAXPULSE);
    var litres = dose * 0.8, secs = Math.round(litres / 0.075);
    log('zone ' + z.id + ' is driest (' + z.m.toFixed(1) + '% < ' + LOW + '%) → valve ' + z.id + ' OPEN, pump ON', 'act');
    if (TARGET - z.m > MAXPULSE) log('dose capped at ' + secs + ' s to stay below soil infiltration rate', 'warn');
    busy = true; setPump(true, z.id); z.el.classList.add('watering');
    $('#runBtn').disabled = true;
    setTimeout(function () {
      z.m += dose; et(z);
      z.el.classList.remove('watering'); setPump(false); busy = false; $('#runBtn').disabled = false;
      log('pulse ' + secs + ' s done · flow sensor ' + z.id + ': ' + litres.toFixed(2) + ' L delivered ✓', 'ok');
      if (z.m < LOW) log('zone ' + z.id + ' still ' + z.m.toFixed(1) + '% → next pulse after soak time', 'info');
      paint();
    }, 1500);
    paint();
  }
  $('#runBtn').addEventListener('click', runCycle);
  var autoBtn = $('#autoBtn');
  autoBtn.addEventListener('click', function () {
    if (auto) {
      clearInterval(auto); auto = null;
      $('span', autoBtn).textContent = 'Auto-run'; $('use', autoBtn).setAttribute('href', '#i-play');
      log('auto-run stopped', 'info');
    } else {
      runCycle(); auto = setInterval(runCycle, 2600);
      $('span', autoBtn).textContent = 'Stop'; $('use', autoBtn).setAttribute('href', '#i-pause');
    }
  });
  $('#dryBtn').addEventListener('click', function () {
    zones.forEach(function (z) { z.m = Math.max(15, z.m - (3 + Math.random() * 3)); });
    log('hot afternoon: high evapotranspiration, soil drying fast', 'warn');
    paint();
  });
  var rainSw = $('#rainSw');
  rainSw.addEventListener('click', function () {
    rain = !rain;
    rainSw.setAttribute('aria-checked', rain);
    field.classList.toggle('raining', rain);
    log(rain ? 'weather update: rain expected' : 'weather update: clear skies', 'info');
  });
  paint();
  log('HydroSense controller ready · 2 zones · 60 s cycle', 'ok');
  log('thresholds: start < ' + LOW + '%, stop at ' + TARGET + '%', 'info');
  log('press “Run one cycle” or “Auto-run” ▶', '');
  // auto-start once visible
  var simObs = new IntersectionObserver(function (e) {
    if (e[0].isIntersecting && !auto && cycle === 0) { autoBtn.click(); }
    if (!e[0].isIntersecting && auto) { autoBtn.click(); }
  }, { threshold: 0.35 });
  simObs.observe($('#demo .sim'));

  /* ---------- forecast chart ---------- */
  var data = {
    dry:   { need: [3.6, 3.8, 3.5, 3.9, 4.1], rain: [0, 0, 0.4, 0, 0],      plan: [3.6, 3.8, 3.1, 3.9, 4.1] },
    rainy: { need: [3.2, 2.6, 2.1, 2.8, 3.3], rain: [0.5, 6.8, 12.4, 1.2, 0], plan: [2.7, 0, 0, 1.6, 3.3] }
  };
  var chart = $('#chart'), daysEl = $('#days');
  var dn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], today = new Date().getDay();
  for (var d = 0; d < 5; d++) {
    var col = document.createElement('div');
    col.className = 'day'; col.tabIndex = 0;
    col.innerHTML = '<span class="b need"></span><span class="b rain"></span><span class="b plan"></span><span class="tip"></span>';
    chart.appendChild(col);
    var lab = document.createElement('div');
    lab.textContent = d === 0 ? 'Today' : dn[(today + d) % 7];
    daysEl.appendChild(lab);
  }
  function drawChart(s) {
    var ds = data[s];
    var MAXV = Math.max.apply(null, ds.need.concat(ds.rain, ds.plan)) * 1.15;
    $$('.day', chart).forEach(function (c, i) {
      var b = $$('.b', c);
      b[0].style.height = (ds.need[i] / MAXV * 100) + '%';
      b[1].style.height = (ds.rain[i] / MAXV * 100) + '%';
      b[2].style.height = (ds.plan[i] / MAXV * 100) + '%';
      $('.tip', c).innerHTML = 'Need <b>' + ds.need[i] + ' mm</b><br>Rain <b>' + ds.rain[i] + ' mm</b><br>Plan <b>' + ds.plan[i] + ' mm</b>';
    });
  }
  var chartShown = false;
  new IntersectionObserver(function (e) { if (e[0].isIntersecting && !chartShown) { chartShown = true; drawChart('dry'); } }, { threshold: 0.4 }).observe(chart);
  $$('#scen button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#scen button').forEach(function (x) { x.classList.toggle('on', x === b); });
      chartShown = true; drawChart(b.dataset.s);
    });
  });

  /* ---------- app showcase ---------- */
  var scrs = $$('#showPhone .app-screen'), items = $$('.show-item[data-scr]'), navs = $$('#showNav span'), cur = 0, scTimer, userPicked = false;
  function showScr(i) {
    cur = i;
    scrs.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    items.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    navs.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    // replay bars
    $$('.mbar i, .fbars i', scrs[i]).forEach(function (b) {
      var w = b.style.width, h = b.style.height;
      if (w) { b.style.width = '0'; setTimeout(function () { b.style.width = w; }, 60); }
      if (h) { b.style.transition = 'height .9s cubic-bezier(.2,.8,.2,1)'; b.style.height = '0'; setTimeout(function () { b.style.height = h; }, 60); }
    });
  }
  items.forEach(function (it, k) { it.addEventListener('click', function () { userPicked = true; showScr(k); }); });
  navs.forEach(function (n, k) { if (k < 3) { n.style.cursor = 'pointer'; n.addEventListener('click', function () { userPicked = true; showScr(k); }); } });
  var appVisible = false;
  new IntersectionObserver(function (e) { appVisible = e[0].isIntersecting; }, { threshold: 0.3 }).observe($('#showPhone'));
  scTimer = setInterval(function () { if (appVisible && !userPicked) showScr((cur + 1) % 3); }, 4200);

  $$('#langSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.dataset.l;
      $$('#langSeg button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $$('#showPhone .t').forEach(function (el) {
        el.textContent = el.dataset[l];
        el.classList.toggle('bn', l === 'bn');
      });
    });
  });

  /* ---------- hardware info ---------- */
  var info = {
    esp:   ['i-chip', 'ESP32 controller', 'The brain of the system. It runs a 60-second control loop, picks the driest zone, enforces volume and pulse-time caps, and makes every watering decision locally — even with no internet. An external ADS1115 16-bit ADC reads the analog sensors, because the ESP32’s own ADC2 is unavailable while Wi-Fi is running.'],
    probe: ['i-probe', 'Capacitive soil moisture probes', 'One probe per zone, plus a mid-slope probe for reporting. Capacitive sensing avoids the corrosion of bare-metal probes, and readings go through the 16-bit ADC. Each probe is calibrated in its own soil.'],
    flow:  ['i-flow', 'Hall-effect flow sensors', 'One YF-S201 after each valve. They count the water actually delivered and compare it with the zone’s own baseline, so a clog or a leak raises an alarm.'],
    dht:   ['i-thermo', 'DHT22 temperature & humidity', 'A single sensor for the whole site is enough — reference evapotranspiration (ET₀) is a site-level quantity, used for the water-demand model.'],
    btn:   ['i-power', 'Manual override', 'A momentary push button gives the farmer direct control at the controller box whenever it’s needed.'],
    solar: ['i-sun', 'Solar supply', 'The prototype is designed around a solar panel so the controller can run in fields away from the grid.'],
    pump:  ['i-pump', '12 V diaphragm pump', 'Driven by a low-side MOSFET with PWM, plus a relay in series as a hardware enable — two independent ways to make sure the pump is off when it should be.'],
    valve: ['i-valve', 'Zone valves & drip emitters', 'Two independently switched valves, one per zone, each feeding a drip line of ten pressure-compensating emitters, so plants get an even flow even on a slope.'],
    lcd:   ['i-screen', 'On-site display', 'Shows moisture, pump state and alerts right at the controller box — no phone needed.'],
    gsm:   ['i-signal', '4G pocket router', 'Since Rev E the SIM800L is gone: the 2G module could not reach Firebase over modern TLS. A 4G pocket router, powered from the 5 V rail, gives the ESP32 a Wi-Fi link, and the ESP32 checks every server certificate itself.'],
    fb:    ['i-db', 'Firebase Realtime Database', 'Syncs live readings and history between the controller and the app.'],
    meteo: ['i-cloud', 'Open-Meteo weather', 'Free weather forecasts used for rain-skip and for the 5-day water-demand plan.'],
    app:   ['i-phone', 'HydroSense app', 'Bilingual Android app for watching zones, forecasts and alerts. It advises — the controller always decides.']
  };
  var nodes = $$('[data-n]');
  function showInfo(k) {
    var v = info[k]; if (!v) return;
    nodes.forEach(function (n) { n.classList.toggle('on', n.dataset.n === k); });
    $('#infoIc use').setAttribute('href', '#' + v[0]);
    $('#infoT').textContent = v[1];
    $('#infoP').textContent = v[2];
    var p = $('#info'); p.animate && p.animate([{ opacity: .4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
  }
  nodes.forEach(function (n) {
    n.addEventListener('click', function () {
      showInfo(n.dataset.n);
      if (window.innerWidth < 900) $('#info').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    });
    n.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) showInfo(n.dataset.n); });
  });
  showInfo('esp');

  /* ---------- gallery lightbox ---------- */
  var lb = $('#lightbox');
  $$('.gallery figure').forEach(function (f) {
    function open() {
      var im = $('img', f);
      $('img', lb).src = im.src.replace(/w=\d+/, 'w=1600');
      $('img', lb).alt = im.alt;
      $('p', lb).textContent = $('figcaption', f).textContent;
      lb.classList.add('on');
    }
    f.addEventListener('click', open);
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(); });
  });
  lb.addEventListener('click', function () { lb.classList.remove('on'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('on'); });

  /* ---------- live release info from GitHub ---------- */
  fetch('https://api.github.com/repos/' + REPO + '/releases/latest')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rel) {
      if (!rel || !rel.assets) return;
      var apk = rel.assets.filter(function (a) { return /\.apk$/i.test(a.name); })[0];
      if (!apk) return;
      $('#dlBtn').href = apk.browser_download_url;
      var mb = (apk.size / 1048576).toFixed(1) + ' MB';
      $('#relSize').textContent = mb;
      $('#dlSz').textContent = '· ' + mb;
      $('#relVer').textContent = 'Version ' + rel.tag_name.replace(/^v/i, '');
      var n = rel.assets.reduce(function (s, a) { return s + (a.download_count || 0); }, 0);
      if (n > 0) { var dl = $('#relDl'); dl.hidden = false; dl.textContent = n.toLocaleString() + ' downloads'; }
    })
    .catch(function () {});

  $('#yr').textContent = new Date().getFullYear();
})();
