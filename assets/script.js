/* =========================================================
   مختبر الإبداع – منطق العرض التفاعلي
   ========================================================= */
(function () {
  'use strict';

  var deck    = document.getElementById('deck');
  var slides  = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var total   = slides.length;
  var curNum  = document.getElementById('curNum');
  var bar     = document.getElementById('progressBar');
  var rail    = document.getElementById('rail');
  var btnNext = document.getElementById('btnNext');
  var btnPrev = document.getElementById('btnPrev');
  var index   = 0;
  var chemT   = null;
  var SPARK_COLORS = ['#0fb5ae', '#7c5cff', '#ffb703', '#ff5d5d', '#3ddc97', '#2f80ed'];

  /* ---------------- سكة الشرائح ---------------- */
  slides.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'الشريحة ' + (i + 1));
    var n = document.createElement('span');
    n.textContent = String(i + 1).padStart(2, '0');
    b.appendChild(n);
    b.addEventListener('click', function () { go(i); });
    rail.appendChild(b);
  });
  var dots = Array.prototype.slice.call(rail.children);

  /* ---------------- الانتقال بين الشرائح ---------------- */
  function go(n, silent) {
    n = Math.max(0, Math.min(total - 1, n));
    if (n === index) return;
    var dir = n > index ? 1 : -1;

    index = n;
    slides.forEach(function (s, i) {
      s.setAttribute('data-state', i === index ? 'current' : (i < index ? 'past' : 'future'));
    });

    curNum.textContent = String(index + 1).padStart(2, '0');
    bar.style.width = ((index + 1) / total * 100) + '%';
    dots.forEach(function (d, i) {
      d.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
    btnPrev.disabled = index === 0;
    btnNext.disabled = index === total - 1;

    var inner = slides[index].querySelector('.slide-inner');
    if (inner) inner.scrollTop = 0;

    if (!silent) {
      burst(dir);
      if (index === 4) chemReaction();   /* تفاعل كيميائي عند دخول شريحة الحبر */
    }
  }

  /* تفاعل كيميائي مرتبط بالانتقال إلى شريحة «بين أيونين» */
  var chemBox = document.getElementById('chemReaction');
  function chemReaction() {
    if (!chemBox) return;
    chemBox.classList.remove('go');
    void chemBox.offsetWidth;
    chemBox.classList.add('go');
    clearTimeout(chemT);
    chemT = setTimeout(function () { chemBox.classList.remove('go'); }, 1500);
  }
  if (chemBox) {
    for (var cd = 0; cd < 22; cd++) {
      (function (cd) {
        var d = document.createElement('i');
        var ang = (Math.PI * 2 * cd) / 22 + Math.random() * 0.3;
        var dist = 140 + Math.random() * 320;
        d.style.setProperty('--tx', (Math.cos(ang) * dist).toFixed(0) + 'px');
        d.style.setProperty('--ty', (Math.sin(ang) * dist * 0.75).toFixed(0) + 'px');
        d.style.setProperty('--s', (14 + Math.random() * 34).toFixed(0) + 'px');
        d.style.setProperty('--c', SPARK_COLORS[cd % SPARK_COLORS.length]);
        d.style.setProperty('--dl', (Math.random() * 0.35).toFixed(2) + 's');
        chemBox.appendChild(d);
      })(cd);
    }
  }

  function next() { go(index + 1); }
  function prev() { go(index - 1); }

  btnNext.addEventListener('click', next);
  btnPrev.addEventListener('click', prev);

  document.addEventListener('keydown', function (e) {
    if (document.getElementById('lawModal').classList.contains('open')) return;
    switch (e.key) {
      case 'ArrowLeft': case 'PageDown': next(); break;
      case 'ArrowRight': case 'PageUp': prev(); break;
      case 'Home': go(0); break;
      case 'End': go(total - 1); break;
      default: return;
    }
    e.preventDefault();
  });

  /* لمس */
  var tx = null, ty = null;
  deck.addEventListener('touchstart', function (e) {
    tx = e.changedTouches[0].clientX; ty = e.changedTouches[0].clientY;
  }, { passive: true });
  deck.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    var dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      dx < 0 ? next() : prev();
    }
    tx = ty = null;
  }, { passive: true });

  /* ---------------- شرر مفاجئ عند التنقل ---------------- */
  function burst(dir) {
    var originX = dir > 0 ? window.innerWidth * 0.12 : window.innerWidth * 0.88;
    var originY = window.innerHeight * 0.5;
    for (var i = 0; i < 14; i++) {
      (function (i) {
        var s = document.createElement('span');
        s.className = 'spark';
        s.style.left = originX + 'px';
        s.style.top = originY + 'px';
        s.style.background = SPARK_COLORS[i % SPARK_COLORS.length];
        s.style.boxShadow = '0 0 12px ' + SPARK_COLORS[i % SPARK_COLORS.length];
        var ang = (Math.PI * 2 * i) / 14;
        var dist = 90 + Math.random() * 160;
        s.style.setProperty('--tx', (Math.cos(ang) * dist).toFixed(1) + 'px');
        s.style.setProperty('--ty', (Math.sin(ang) * dist).toFixed(1) + 'px');
        s.style.animationDelay = (i * 22) + 'ms';
        document.body.appendChild(s);
        setTimeout(function () { s.remove(); }, 1300);
      })(i);
    }
  }

  /* ---------------- باب المختبر ---------------- */
  var door = document.getElementById('labDoor');
  setTimeout(function () { door.classList.add('open'); }, 500);
  setTimeout(function () { door.classList.add('done'); }, 2200);

  /* ---------------- الشريحة 2: المعطف ---------------- */
  var coatBtn = document.getElementById('coatBtn');
  var coatBadge = document.getElementById('coatBadge');
  coatBtn.addEventListener('click', function () {
    coatBtn.classList.toggle('worn');
    coatBadge.classList.toggle('show');
  });

  /* ---------------- الشريحة 3: الكونفيتي ---------------- */
  var confetti = document.getElementById('confetti');
  for (var c = 0; c < 46; c++) {
    var piece = document.createElement('i');
    piece.style.left = (Math.random() * 100) + '%';
    piece.style.background = SPARK_COLORS[c % SPARK_COLORS.length];
    piece.style.animationDelay = (Math.random() * 3.6).toFixed(2) + 's';
    piece.style.animationDuration = (3 + Math.random() * 2.4).toFixed(2) + 's';
    confetti.appendChild(piece);
  }

  /* ---------------- الشريحة 4: الدوائر ---------------- */
  var circuit = document.getElementById('circuit');
  var sleepSlide = document.getElementById('slide-4');
  var nodes = Array.prototype.slice.call(circuit.querySelectorAll('[data-node]'));
  nodes.forEach(function (n) {
    n.addEventListener('click', function () {
      n.classList.toggle('on');
      n.classList.remove('pulse');
      void n.offsetWidth;
      n.classList.add('pulse');
      var allOn = nodes.every(function (x) { return x.classList.contains('on'); });
      sleepSlide.classList.toggle('awake', allOn);
    });
  });

  /* ---------------- الشريحة 6: المحطات ---------------- */
  var route = document.querySelector('.route');
  var stations = Array.prototype.slice.call(document.querySelectorAll('[data-station]'));
  stations.forEach(function (st) {
    st.addEventListener('click', function () {
      st.classList.toggle('revealed');
      var all = stations.every(function (x) { return x.classList.contains('revealed'); });
      route.classList.toggle('filled', all);
    });
  });

  /* ---------------- الشريحة 7: الانتقال إلى سكامبر ---------------- */
  document.querySelectorAll('[data-go]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      go(parseInt(b.getAttribute('data-go'), 10) - 1);
    });
  });

  /* ---------------- الشريحة 8: بطاقات سكامبر ---------------- */
  document.querySelectorAll('.sc-card').forEach(function (card) {
    var flip = function () { card.classList.toggle('flipped'); };
    card.addEventListener('click', flip);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });
  });

  /* صورة الفود ترك: تتحقق من وجودها */
  document.querySelectorAll('img[data-pending]').forEach(function (img) {
    img.addEventListener('error', function () { img.classList.add('missing'); });
    if (img.complete && img.naturalWidth === 0) img.classList.add('missing');
  });

  /* ---------------- الشريحة 9: النوافذ ---------------- */
  document.querySelectorAll('.win').forEach(function (win) {
    var open = function (e) {
      if (e && e.target.classList.contains('win-close')) return;
      var wasOpen = win.classList.contains('open');
      document.querySelectorAll('.win.open').forEach(function (w) { w.classList.remove('open'); });
      if (!wasOpen) win.classList.add('open');
    };
    win.addEventListener('click', open);
    win.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
    win.querySelector('.win-close').addEventListener('click', function (e) {
      e.stopPropagation();
      win.classList.remove('open');
    });
  });

  /* ---------------- الشريحة 11: تجربة الفلفل ---------------- */
  var bowl = document.getElementById('pepperBowl');
  var field = document.getElementById('pepperField');
  var PEPPER = 96;
  for (var p = 0; p < PEPPER; p++) {
    var f = document.createElement('span');
    f.className = 'pep';
    var ang = Math.random() * Math.PI * 2;
    var rad = Math.sqrt(Math.random()) * 44;           /* % من نصف القطر */
    f.style.left = (50 + Math.cos(ang) * rad) + '%';
    f.style.top = (50 + Math.sin(ang) * rad) + '%';
    var push = 90 + Math.random() * 150;
    f.style.setProperty('--px', (Math.cos(ang) * push).toFixed(0) + 'px');
    f.style.setProperty('--py', (Math.sin(ang) * push).toFixed(0) + 'px');
    f.style.transitionDelay = (Math.random() * 0.18).toFixed(2) + 's';
    field.appendChild(f);
  }
  var dipping = false;
  function doDip() {
    if (dipping) return;
    dipping = true;
    bowl.classList.add('dip');
    Array.prototype.forEach.call(field.children, function (x) { x.classList.add('scatter'); });
    setTimeout(function () {
      bowl.classList.remove('dip');
      Array.prototype.forEach.call(field.children, function (x) { x.classList.remove('scatter'); });
      setTimeout(function () { dipping = false; }, 900);
    }, 1500);
  }
  bowl.addEventListener('click', doDip);
  bowl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doDip(); }
  });

  /* ---------------- الشريحة 12: تفجير البطاقات ---------------- */
  var ideaCards = document.getElementById('ideaCards');
  var sparkField = document.getElementById('sparkField');
  for (var sf = 0; sf < 30; sf++) {
    var sp = document.createElement('i');
    var sang = (Math.PI * 2 * sf) / 30;
    var sdist = 120 + Math.random() * 260;
    sp.style.setProperty('--tx', (Math.cos(sang) * sdist).toFixed(0) + 'px');
    sp.style.setProperty('--ty', (Math.sin(sang) * sdist * 0.8).toFixed(0) + 'px');
    sp.style.background = SPARK_COLORS[sf % SPARK_COLORS.length];
    sp.style.animationDelay = (Math.random() * 0.25).toFixed(2) + 's';
    sparkField.appendChild(sp);
  }
  var booming = false;
  function boom() {
    if (booming) return;
    booming = true;
    Array.prototype.forEach.call(ideaCards.querySelectorAll('.idea-card'), function (cardEl, i) {
      var a = (Math.PI * 2 * i) / 8 - Math.PI / 2;
      var dx = Math.cos(a) * (210 + (i % 2) * 90);
      var dy = Math.sin(a) * (150 + (i % 3) * 60);
      cardEl.style.setProperty('--tx', dx.toFixed(0) + 'px');
      cardEl.style.setProperty('--ty', dy.toFixed(0) + 'px');
      cardEl.style.setProperty('--tr', ((i - 3.5) * 48).toFixed(0) + 'deg');
      cardEl.style.transitionDelay = (i * 40) + 'ms';
    });
    ideaCards.classList.add('boom');
    sparkField.classList.remove('go');
    void sparkField.offsetWidth;
    sparkField.classList.add('go');
    setTimeout(function () {
      ideaCards.classList.remove('boom');
      sparkField.classList.remove('go');
      booming = false;
    }, 1500);
  }
  ideaCards.addEventListener('click', boom);
  ideaCards.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); boom(); }
  });

  /* ---------------- الشريحة 13: نافذة القانون ---------------- */
  var modal = document.getElementById('lawModal');
  var mTitle = document.getElementById('modalTitle');
  var mBody = document.getElementById('modalBody');
  var mNum = document.getElementById('modalNum');
  var mClose = document.getElementById('modalClose');

  document.querySelectorAll('[data-law]').forEach(function (card) {
    card.addEventListener('click', function () {
      mTitle.textContent = card.querySelector('h3').textContent;
      mNum.textContent = card.querySelector('.law-num').textContent;
      mBody.innerHTML = card.querySelector('.law-full').innerHTML;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      mClose.focus();
    });
  });
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  mClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  /* ---------------- الإقلاع ---------------- */
  go(0, true);
  dots[0].setAttribute('aria-current', 'true');
})();
