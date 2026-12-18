(function () {
  // Hero video: pause for people who prefer reduced motion
  var video = document.getElementById('nv-hero-video');
  if (video && window.matchMedia) {
    var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    var apply = function () {
      if (mq.matches) { video.pause(); video.currentTime = 0; }
      else { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    };
    apply();
    if (mq.addEventListener) mq.addEventListener('change', apply);
  }

  // Header dropdowns (Product Categories, Brands)
  var dds = Array.prototype.slice.call(document.querySelectorAll('[data-dd]')).map(function (btn) {
    return { btn: btn, panel: document.getElementById(btn.getAttribute('data-dd')) };
  }).filter(function (d) { return d.panel; });
  var canHover = function () { return !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches); };
  var setOpen = function (d, open) {
    d.panel.hidden = !open;
    d.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    var svg = d.btn.querySelector('svg'); if (svg) svg.style.transform = open ? 'rotate(180deg)' : '';
  };
  dds.forEach(function (d) {
    d.btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = canHover() ? true : d.panel.hidden;
      dds.forEach(function (o) { setOpen(o, false); });
      setOpen(d, open);
    });
  });
  document.addEventListener('click', function (e) {
    dds.forEach(function (d) { if (!d.panel.hidden && !d.panel.contains(e.target)) setOpen(d, false); });
  });
  dds.forEach(function (d) {
    var wrap = d.btn.parentNode;
    wrap.addEventListener('mouseenter', function () {
      if (!canHover()) return;
      dds.forEach(function (o) { if (o !== d) setOpen(o, false); });
      setOpen(d, true);
    });
    wrap.addEventListener('mouseleave', function () { if (canHover()) setOpen(d, false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') dds.forEach(function (d) { if (!d.panel.hidden) { setOpen(d, false); d.btn.focus(); } });
  });

  var params = new URLSearchParams(window.location.search);
  // Old ?cat= links on products.html go to the category page
  var catPages = { 'Tiling': 'tiling', 'Construction Chemicals': 'construction-chemicals', 'Paints & Coatings': 'paints-coatings',
    'Gypsum & Drywall': 'gypsum-drywall', 'Plumbing & Electrical': 'plumbing-electrical', 'Tools & Safety': 'tools-safety' };
  if (params.get('cat') && catPages[params.get('cat')] && /products\.html$/.test(window.location.pathname)) {
    window.location.replace('products/' + catPages[params.get('cat')] + '/');
    return;
  }

  // Product lists: search
  var cards = Array.prototype.slice.call(document.querySelectorAll('.nv-pcard'));
  var search = document.getElementById('nv-search');
  if (cards.length && search) {
    var count = document.getElementById('nv-count');
    var empty = document.getElementById('nv-empty');
    var clear = document.getElementById('nv-clear');
    if (params.get('q')) search.value = params.get('q');
    var update = function () {
      var q = (search.value || '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (c) {
        var ok = !q || c.getAttribute('data-q').indexOf(q) !== -1;
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      if (count) count.textContent = shown + (shown === 1 ? ' product' : ' products');
      if (empty) { empty.hidden = shown !== 0; empty.style.display = shown !== 0 ? 'none' : 'flex'; }
    };
    search.addEventListener('input', update);
    if (clear) clear.addEventListener('click', function () { search.value = ''; update(); });
    update();
  }

  // Speak to an expert form: send the enquiry on WhatsApp (no server needed on GitHub Pages)
  Array.prototype.forEach.call(document.querySelectorAll('.nv-form'), function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ''; };
      var lines = ['Hi, I would like to speak to an expert.', '', 'Name: ' + f('name')];
      if (f('company')) lines.push('Company: ' + f('company'));
      lines.push('Phone: ' + f('phone'));
      lines.push('Email: ' + f('email'));
      if (f('message')) { lines.push(''); lines.push(f('message')); }
      window.open('https://wa.me/966534348168?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      var thanks = document.createElement('div');
      thanks.setAttribute('role', 'status');
      thanks.style.cssText = 'display:flex;flex-direction:column;gap:12px;align-items:flex-start;padding:24px 0';
      thanks.innerHTML = '<h3 style="margin:0;font-family:Inter,system-ui,sans-serif;font-size:24px">Thank you — your enquiry is ready to send</h3>' +
        '<p style="margin:0;color:#555">We opened WhatsApp with your details. Press send there and a Novairis product specialist will reply shortly.</p>';
      form.replaceWith(thanks);
    });
  });
})();
