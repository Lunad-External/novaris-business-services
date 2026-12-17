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

  // Product list: category tabs + search
  var cards = Array.prototype.slice.call(document.querySelectorAll('.nv-pcard'));
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.nv-tab'));
  if (cards.length && tabs.length) {
    var search = document.getElementById('nv-search');
    var count = document.getElementById('nv-count');
    var empty = document.getElementById('nv-empty');
    var clear = document.getElementById('nv-clear');
    var base = 'min-height: 44px; padding: 0 18px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; ';
    var on = base + 'background: #141414; color: #ffffff; border: 1px solid #141414';
    var off = base + 'background: #ffffff; color: #141414; border: 1px solid #d4d4d4';
    var params = new URLSearchParams(window.location.search);
    var cat = params.get('cat') || 'All';
    if (!tabs.some(function (t) { return t.getAttribute('data-cat') === cat; })) cat = 'All';
    if (search && params.get('q')) search.value = params.get('q');

    var update = function () {
      var q = (search && search.value || '').trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (c) {
        var ok = (cat === 'All' || c.getAttribute('data-cat') === cat) && (!q || c.getAttribute('data-q').indexOf(q) !== -1);
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      tabs.forEach(function (t) {
        var active = t.getAttribute('data-cat') === cat;
        t.setAttribute('aria-pressed', active ? 'true' : 'false');
        t.setAttribute('style', active ? on : off);
      });
      if (count) count.textContent = shown + (shown === 1 ? ' product' : ' products');
      if (empty) { empty.hidden = shown !== 0; empty.style.display = shown !== 0 ? 'none' : 'flex'; }
    };
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        cat = t.getAttribute('data-cat');
        var u = new URL(window.location.href);
        if (cat === 'All') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
        window.history.replaceState(null, '', u);
        update();
      });
    });
    if (search) search.addEventListener('input', update);
    if (clear) clear.addEventListener('click', function () { if (search) search.value = ''; cat = 'All'; update(); });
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
      thanks.innerHTML = '<h3 style="margin:0;font-family:Archivo,sans-serif;font-size:24px">Thank you — your enquiry is ready to send</h3>' +
        '<p style="margin:0;color:#555">We opened WhatsApp with your details. Press send there and a Novaris product specialist will reply shortly.</p>';
      form.replaceWith(thanks);
    });
  });
})();
