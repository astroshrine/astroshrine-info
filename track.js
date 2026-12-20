(function () {
  var SITE = { 'futureforyou.co': 1, 'www.futureforyou.co': 'futureforyou.co', 'app.astroshrine.in': 1, 'www.astroshrine.in': 1, 'astroshrine.in': 'www.astroshrine.in' }[location.hostname];
  if (!SITE) return;
  if (SITE === 1) SITE = location.hostname;
  // skip bots, crawlers, headless browsers and link previews
  var ua = navigator.userAgent || '';
  if (navigator.webdriver ||
      /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|preview|facebookexternalhit|whatsapp|telegram|twitter|discord|slack|curl|wget|python|axios|node-fetch|go-http|java\//i.test(ua) ||
      !navigator.languages || navigator.languages.length === 0) return;
  var URL_ = 'https://enyjwovvnsctgsxfigyo.supabase.co/rest/v1/site_events';
  var KEY = 'sb_publishable_MlzpVxucvIBMmjY3eW9ssw_1KO9F_CZ';
  var vid = localStorage.getItem('_sevid');
  if (!vid) { vid = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)); localStorage.setItem('_sevid', vid); }
  var device = matchMedia('(max-width: 768px)').matches ? 'mobile' : 'desktop';
  var cut = function (s, n) { return s ? String(s).slice(0, n) : null; };
  function send(type, extra) {
    var body = Object.assign({ site: SITE, type: type, path: cut(location.pathname, 300), visitor_id: vid, device: device,
      referrer: type === 'pageview' ? cut(document.referrer, 500) : null }, extra || {});
    fetch(URL_, { method: 'POST', keepalive: true,
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(body) }).catch(function () {});
  }
  var last = '';
  function pv() { if (location.pathname !== last) { last = location.pathname; send('pageview'); } }
  ['pushState', 'replaceState'].forEach(function (m) {
    var o = history[m]; history[m] = function () { var r = o.apply(this, arguments); setTimeout(pv, 0); return r; };
  });
  addEventListener('popstate', pv);
  pv();
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a,button,[role=button],input[type=submit]');
    if (!el) return;
    send('click', { label: cut((el.getAttribute('aria-label') || el.innerText || el.value || el.id || el.tagName).trim().replace(/\s+/g, ' '), 120),
      href: cut(el.href, 500) });
  }, true);
})();
