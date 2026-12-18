(function () {

  var tip = document.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);

  function fill(el) {
    tip.textContent = '';
    var n = document.createElement('span');
    n.textContent = el.getAttribute('data-tip-name') + ' ';
    n.style.color = el.getAttribute('data-tip-color') || '#fff';
    var t = document.createElement('span');
    t.className = 't';
    t.textContent = (el.getAttribute('data-tip-text') || '') + ' ';
    var v = document.createElement('span');
    v.textContent = el.getAttribute('data-tip-val') || '';
    tip.append(n, t, v);
  }
  function place(x, y) {
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var nx = x + 16, ny = y + 18;
    if (nx + w > window.innerWidth - 8) nx = x - w - 16;
    if (ny + h > window.innerHeight - 8) ny = y - h - 18;
    tip.style.transform = 'translate(' + Math.max(8, nx) + 'px,' + Math.max(8, ny) + 'px)';
  }
  document.querySelectorAll('[data-tip-name]').forEach(function (el) {
    el.addEventListener('mouseenter', function (e) { fill(el); tip.classList.add('on'); place(e.clientX, e.clientY); });
    el.addEventListener('mousemove', function (e) { place(e.clientX, e.clientY); });
    el.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
    el.addEventListener('focus', function () {
      fill(el); tip.classList.add('on');
      var r = el.getBoundingClientRect(); place(r.left + r.width / 2, r.top + r.height / 2);
    });
    el.addEventListener('blur', function () { tip.classList.remove('on'); });
  });

  var root = document.documentElement;
  var btn = document.querySelector('.tool-menu');
  var layoutBtn = document.querySelector('.tool-arrows');
  var secBtn = document.querySelector('.sections-toggle');
  var mobileMq = window.matchMedia ? window.matchMedia('(max-width: 960px)') : null;

  function setMenu(on, save) {
    root.classList.toggle('menu-off', !on);
    if (btn && (!mobileMq || !mobileMq.matches)) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (save) { try { localStorage.setItem('menu', on ? 'on' : 'off'); } catch (e) {} }
  }

  function setSections(on) {
    root.classList.toggle('sections-open', on);
    if (secBtn) {
      secBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
      var icon = secBtn.querySelector('span[aria-hidden="true"]');
      if (icon) icon.textContent = on ? '−' : '+';
    }
    if (btn && mobileMq && mobileMq.matches) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function setMenuTop(on) {
    root.classList.toggle('menu-top', on);
    if (on && root.classList.contains('menu-off')) setMenu(true, true);
    try { localStorage.setItem('menu-layout', on ? 'top' : 'side'); } catch (e) {}
    if (layoutBtn) {
      layoutBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      layoutBtn.setAttribute('aria-label', on ? 'Move menu to sidebar' : 'Move menu to top');
      layoutBtn.setAttribute('data-tip-val', on ? 'move to sidebar' : 'move to top');
    }
  }

  setMenu(!root.classList.contains('menu-off'), false);
  setSections(false);
  setMenuTop(root.classList.contains('menu-top'));

  if (btn) {
    btn.addEventListener('click', function () {
      if (mobileMq && mobileMq.matches) {
        setSections(!root.classList.contains('sections-open'));
      } else {
        setMenu(root.classList.contains('menu-off'), true);
      }
    });
  }
  if (layoutBtn) {
    layoutBtn.addEventListener('click', function () {
      if (!mobileMq || !mobileMq.matches) {
        setMenuTop(!root.classList.contains('menu-top'));
      }
    });
  }
  if (secBtn) {
    secBtn.addEventListener('click', function () {
      setSections(!root.classList.contains('sections-open'));
    });
  }

  document.querySelectorAll('.row > .figure').forEach(function (fig) {
    var img = fig.querySelector('img');
    if (!img || fig.style.getPropertyValue('--r')) return;
    img.loading = 'eager';
    function measure() {
      if (img.naturalWidth) fig.style.setProperty('--r', (img.naturalWidth / img.naturalHeight).toFixed(4));
    }
    if (img.complete) measure(); else img.addEventListener('load', measure);
  });

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.addEventListener('pageshow', function () { root.classList.remove('page-leaving'); });
  if (!reduced) {
    document.querySelectorAll('.bookmarks a, .project, .pager a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        var href = a.getAttribute('href');
        if (!href || href.charAt(0) === '#') return;
        var url = new URL(a.href, window.location.href);
        if (url.pathname === window.location.pathname) return;
        e.preventDefault();
        root.classList.add('page-leaving');
        setTimeout(function () { window.location.href = a.href; }, 140);
      });
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll('.paper li a[href^="#"]'));
  if (!links.length) return;
  links.forEach(function (a) {
    a.addEventListener('click', function () {
      if (mobileMq && mobileMq.matches) setSections(false);
    });
  });
  if (!('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  function mark(id) {
    links.forEach(function (a) { a.classList.toggle('current', a === map[id]); });
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
  }, { rootMargin: '-25% 0px -65% 0px' });
  Object.keys(map).forEach(function (id) {
    var s = document.getElementById(id);
    if (s) io.observe(s);
  });
  mark(links[0].getAttribute('href').slice(1));

  var last = links[links.length - 1].getAttribute('href').slice(1);
  window.addEventListener('scroll', function () {
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) mark(last);
  }, { passive: true });
})();
