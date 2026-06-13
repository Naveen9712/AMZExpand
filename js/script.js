/* ── Play button keyboard support ── */
(function () {
  var playBtn = document.querySelector('.s1-play-btn');
  if (!playBtn) return;
  playBtn.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      playBtn.click();
    }
  });
})();

/* ── Header scroll ── */
(function () {
  var header = document.getElementById('site-header');
  window.addEventListener('scroll', function () {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });
})();

/* ── Section 7 accordion ── */
(function () {
  var triggers = document.querySelectorAll('.s7-trigger');

  triggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var item   = trigger.closest('.s7-item');
      var panel  = item.querySelector('.s7-panel');
      var isOpen = trigger.classList.contains('is-open');

      triggers.forEach(function (t) {
        t.classList.remove('is-open');
        t.setAttribute('aria-expanded', 'false');
        t.closest('.s7-item').querySelector('.s7-panel').classList.remove('is-open');
      });

      if (!isOpen) {
        trigger.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.classList.add('is-open');
      }
    });
  });

  triggers[0].click();
})();

/* ── Section 2 ticker ── */
(function () {
  var counter = document.getElementById('s2-counter');
  if (!counter) return;

  var target   = 50000;
  var duration = 2200;
  var started  = false;

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  function fmt(n) {
    var s = '' + Math.floor(n);
    var r = '';
    for (var i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) r += ',';
      r += s[i];
    }
    return '$' + r;
  }

  function run(startTs) {
    function tick(ts) {
      var progress = Math.min((ts - startTs) / duration, 1);
      counter.textContent = fmt(target * easeOutCubic(progress));
      if (progress < 1) requestAnimationFrame(tick);
    }
    tick(startTs); // render $0 immediately, then RAF drives the rest
  }

  var obs = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting && !started) {
      started = true;
      requestAnimationFrame(run);
    }
  }, { threshold: 0.2 });

  obs.observe(document.querySelector('.s2'));
})();

/* ── Section 2 logo carousel dots ── */
(function () {
  var track = document.getElementById('s2-logos-track');
  var dotsWrap = document.getElementById('s2-dots');
  if (!track || !dotsWrap) return;

  var cols = Array.prototype.slice.call(track.querySelectorAll('.s2-logo-col'));
  var dots = [];

  cols.forEach(function (col, i) {
    var b = document.createElement('button');
    b.className = 's2-dot';
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to logo group ' + (i + 1));
    b.addEventListener('click', function () {
      var tRect = track.getBoundingClientRect();
      var cRect = col.getBoundingClientRect();
      var delta = (cRect.left - tRect.left) - (track.clientWidth - cRect.width) / 2;
      track.scrollBy({ left: delta, behavior: 'smooth' });
    });
    dotsWrap.appendChild(b);
    dots.push(b);
  });

  function setActive() {
    var tRect = track.getBoundingClientRect();
    var center = tRect.left + tRect.width / 2;
    var best = 0, bestDist = Infinity;
    cols.forEach(function (col, i) {
      var cRect = col.getBoundingClientRect();
      var d = Math.abs((cRect.left + cRect.width / 2) - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === best); });
  }

  setActive();
  track.addEventListener('scroll', function () {
    window.requestAnimationFrame(setActive);
  }, { passive: true });
  window.addEventListener('resize', setActive);
})();

/* ── Section 5 results carousel (mobile) ── */
(function () {
  var track = document.getElementById('s5-trio');
  var dotsWrap = document.getElementById('s5-dots');
  var prev = document.getElementById('s5-prev');
  var next = document.getElementById('s5-next');
  if (!track || !dotsWrap) return;

  var cards = Array.prototype.slice.call(track.querySelectorAll('.s5-mini'));
  var dots = [];

  function scrollToCard(i) {
    var card = cards[i];
    if (!card) return;
    var tRect = track.getBoundingClientRect();
    var cRect = card.getBoundingClientRect();
    var delta = (cRect.left - tRect.left) - (track.clientWidth - cRect.width) / 2;
    track.scrollBy({ left: delta, behavior: 'smooth' });
  }

  function activeIndex() {
    var tRect = track.getBoundingClientRect();
    var center = tRect.left + tRect.width / 2;
    var best = 0, bestDist = Infinity;
    cards.forEach(function (card, i) {
      var cRect = card.getBoundingClientRect();
      var d = Math.abs((cRect.left + cRect.width / 2) - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  }

  cards.forEach(function (card, i) {
    var b = document.createElement('button');
    b.className = 's5-dot';
    b.type = 'button';
    b.setAttribute('aria-label', 'Go to result ' + (i + 1));
    b.addEventListener('click', function () { scrollToCard(i); });
    dotsWrap.appendChild(b);
    dots.push(b);
  });

  function setActive() {
    var idx = activeIndex();
    dots.forEach(function (d, i) { d.classList.toggle('is-active', i === idx); });
  }

  if (prev) prev.addEventListener('click', function () { scrollToCard(Math.max(0, activeIndex() - 1)); });
  if (next) next.addEventListener('click', function () { scrollToCard(Math.min(cards.length - 1, activeIndex() + 1)); });

  setActive();
  track.addEventListener('scroll', function () {
    window.requestAnimationFrame(setActive);
  }, { passive: true });
  window.addEventListener('resize', setActive);
})();

/* ── Section 9 expandable ── */
(function () {
  var trigger = document.querySelector('.s9-expand-trigger');
  var panel   = document.querySelector('.s9-panel');
  if (!trigger || !panel) return;

  trigger.addEventListener('click', function () {
    var isOpen = trigger.classList.contains('is-open');
    if (isOpen) {
      trigger.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      panel.classList.remove('is-open');
    } else {
      trigger.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      panel.classList.add('is-open');
    }
  });
})();
  
