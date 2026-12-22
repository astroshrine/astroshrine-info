// /software: stars, scroll reveals and the phone buy bar. Motion respects prefers-reduced-motion.
(function () {
  var home = document.querySelector(".sw-home");
  if (!home) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // twinkling stars in the hero
  var sky = document.querySelector(".sw-stars");
  if (sky && !reduce) {
    for (var i = 0; i < 46; i++) {
      var s = document.createElement("i");
      s.style.left = (Math.random() * 100).toFixed(2) + "%";
      s.style.top = (Math.random() * 100).toFixed(2) + "%";
      s.style.animationDelay = (Math.random() * 4).toFixed(2) + "s";
      s.style.animationDuration = (2.4 + Math.random() * 3).toFixed(2) + "s";
      if (Math.random() < 0.25) s.className = "big";
      sky.appendChild(s);
    }
  }

  // sections and their cards rise into view once
  var groups = [
    [".sw-home > .sv-sec:not(.sw-tagline)", 0],
    [".sw-home .sw-row", 1], [".sw-home .sw-india__list li", 1], [".sw-home .sv-card", 1], [".sw-home .sv-steps li", 1],
    [".sw-home .sw-table tbody tr", 1], [".sw-home .sv-faq details", 1]
  ];
  var els = [];
  groups.forEach(function (g) {
    var list = document.querySelectorAll(g[0]);
    Array.prototype.forEach.call(list, function (el, n) {
      el.classList.add("sw-rv");
      if (g[1]) el.style.transitionDelay = Math.min((n % 6) * 80, 400) + "ms";
      els.push(el);
    });
  });
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  // phone buy bar: shown once the hero has scrolled away
  var hero = document.querySelector(".sw-hero-navy");
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      document.body.classList.toggle("sw-bar-on", !es[0].isIntersecting);
    }, { threshold: 0 }).observe(hero);
  }
})();

// hero panel: tiles take turns in gold, and the panel tilts toward the mouse
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var suite = document.querySelector(".sw-suite");
  if (!suite) return;
  var tiles = suite.querySelectorAll(".sw-tile"), n = 0, hold = false;
  if (!reduce && tiles.length) {
    suite.addEventListener("mouseenter", function () { hold = true; });
    suite.addEventListener("mouseleave", function () { hold = false; });
    setInterval(function () {
      if (hold || document.hidden) return;
      tiles.forEach(function (t) { t.classList.remove("lit"); });
      tiles[n % tiles.length].classList.add("lit"); n++;
    }, 1800);
  }
  var hero = document.querySelector(".sw-hero-navy");
  if (reduce || !hero || !window.matchMedia("(hover: hover) and (min-width: 961px)").matches) return;
  var raf = 0, mx = 0, my = 0;
  hero.addEventListener("mousemove", function (e) {
    var r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      hero.style.setProperty("--gx", mx + "px"); hero.style.setProperty("--gy", my + "px");
      var s = suite.getBoundingClientRect(), cx = s.left + s.width / 2 - r.left, cy = s.top + s.height / 2 - r.top;
      var rx = Math.max(-1, Math.min(1, (my - cy) / (r.height / 2))), ry = Math.max(-1, Math.min(1, (mx - cx) / (r.width / 2)));
      suite.style.setProperty("--rx", (-rx * 5).toFixed(2) + "deg"); suite.style.setProperty("--ry", (ry * 7).toFixed(2) + "deg");
    });
  });
  hero.addEventListener("mouseleave", function () { suite.style.setProperty("--rx", "0deg"); suite.style.setProperty("--ry", "0deg"); });
})();

// kundli demo: draws once when it scrolls into view, then replays every few seconds while visible
(function () {
  var k = document.querySelector(".sw-demo");
  if (!k) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { k.classList.add("play", "still"); return; }
  var timer = 0;
  function play() { k.classList.remove("play"); void k.offsetWidth; k.classList.add("play"); }
  new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { play(); timer = setInterval(play, 9000); } else { clearInterval(timer); }
  }, { threshold: 0.35 }).observe(k);
})();

// service picker: highlight the matching software card
(function () {
  var box = document.querySelector(".sw-pick"); if (!box) return;
  var cards = document.querySelectorAll(".sw-shop .sw-row"), out = document.querySelector(".sw-pick__out");
  var names = ["Astrology Software", "Vastu Software", "Numerology Software", "Palmistry Software", "Face Reading Software", "Signature Reading Software"];
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var i = +b.dataset.i, on = !b.classList.contains("on");
    box.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
    cards.forEach(function (c) { c.classList.remove("pick", "dim"); });
    document.querySelector(".sw-rows").classList.toggle("picking", on);
    if (!on) { out.textContent = ""; return; }
    b.classList.add("on"); b.setAttribute("aria-pressed", "true");
    cards.forEach(function (c, j) { c.classList.add(j === i ? "pick" : "dim"); c.classList.add("in"); });
    var price = cards[i] && cards[i].querySelector(".sw-row__price b");
    out.textContent = "आपके लिए: " + names[i] + (price ? ", " + price.textContent + " एक बार का payment" : "");
    cards[i].scrollIntoView({ behavior: "smooth", block: "center" });
  });
})();

// buttons: magnetic pull toward the cursor and a ripple from the click point
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sel = ".sw-home .btn, .sw-suite__cta, .sw-buybar .btn, .sw-pick button";
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest(sel); if (!b || reduce) return;
    var r = b.getBoundingClientRect(), s = document.createElement("span");
    s.className = "sw-ripple"; s.style.left = (e.clientX - r.left) + "px"; s.style.top = (e.clientY - r.top) + "px";
    b.appendChild(s); setTimeout(function () { s.remove(); }, 700);
  });
  if (reduce || !window.matchMedia("(hover: hover)").matches) return;
  Array.prototype.forEach.call(document.querySelectorAll(".sw-home .btn, .sw-suite__cta"), function (b) {
    var raf = 0;
    b.addEventListener("mousemove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0; var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.setProperty("--mx", (x * 8).toFixed(1) + "px"); b.style.setProperty("--my", (y * 6).toFixed(1) + "px");
      });
    });
    b.addEventListener("mouseleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
  });
})();

// headings underline and astrologers panel reveal
(function () {
  var els = document.querySelectorAll(".sw-home h2, .sw-team, .sw-intro2, .sw-india");
  if (!("IntersectionObserver" in window)) { Array.prototype.forEach.call(els, function (e) { e.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.25 });
  Array.prototype.forEach.call(els, function (e) { io.observe(e); });
})();

// hero: split headline into rising words, cursor spotlight
(function () {
  var h1 = document.querySelector(".sw-hero-navy h1"), hero = document.querySelector(".sw-hero-navy");
  if (!h1 || !hero) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches, i = 0;
  if (!reduce) {
    Array.prototype.slice.call(h1.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
        var s = document.createElement("span"); s.className = "sw-w" + (/Kundli|Software/.test(t) ? " sw-w--hl" : "");
        s.style.setProperty("--i", i++); s.textContent = t; frag.appendChild(s);
      });
      n.parentNode.replaceChild(frag, n);
    });
  }
  if (reduce || !window.matchMedia("(hover: hover)").matches) return;
  var raf = 0;
  hero.addEventListener("mousemove", function (e) {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0; var r = hero.getBoundingClientRect();
      hero.style.setProperty("--sx", (e.clientX - r.left) + "px"); hero.style.setProperty("--sy", (e.clientY - r.top) + "px");
    });
  });
})();

// astrologers stage: embers and reveal
(function () {
  var st = document.querySelector(".sw-stage"); if (!st) return;
  var em = st.querySelector(".sw-embers");
  if (em && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (var k = 0; k < 28; k++) {
      var i = document.createElement("i");
      i.style.cssText = "--x:" + (Math.random() * 100).toFixed(1) + "%;--s:" + (3 + Math.random() * 5).toFixed(1) + "px;--d:" + (7 + Math.random() * 8).toFixed(1) + "s;--dl:-" + (Math.random() * 12).toFixed(1) + "s;--dx:" + (Math.random() * 120 - 60).toFixed(0) + "px";
      em.appendChild(i);
    }
  }
  if (!("IntersectionObserver" in window)) { st.classList.add("in"); return; }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { st.classList.add("in"); io.disconnect(); } }, { threshold: 0.2 });
  io.observe(st);
})();

// consultation scene: reveal + cursor tilt
(function () {
  var s = document.querySelector(".sw-consult"); if (!s) return;
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { s.classList.add("in"); io.disconnect(); } }, { threshold: 0.25 }); io.observe(s); } else s.classList.add("in");
  var st = s.querySelector("[data-tilt]"), c = s.querySelector(".sw-consult__card");
  if (!st || !c || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(hover: hover)").matches) return;
  st.addEventListener("mousemove", function (e) { var r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.setProperty("--ry", (x * 16) + "deg"); c.style.setProperty("--rx", (-y * 10) + "deg"); });
  st.addEventListener("mouseleave", function () { c.style.removeProperty("--ry"); c.style.removeProperty("--rx"); });
})();

// smooth cursor follower (mouse devices only)
(function () {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ring = document.createElement("div"), dot = document.createElement("div");
  ring.className = "sw-cur"; dot.className = "sw-cur-dot"; ring.setAttribute("aria-hidden", "true"); dot.setAttribute("aria-hidden", "true");
  document.body.appendChild(ring); document.body.appendChild(dot);
  var mx = -100, my = -100, rx = -100, ry = -100, run = false;
  function loop() {
    rx += (mx - rx) * 0.22; ry += (my - ry) * 0.22;
    ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
    if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) requestAnimationFrame(loop); else run = false;
  }
  document.addEventListener("mousemove", function (e) {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
    ring.classList.add("on"); dot.classList.add("on");
    var t = e.target, hot = !!(t.closest && t.closest("a,button,summary,[role=button],input,select,label"));
    ring.classList.toggle("hot", hot); dot.classList.toggle("hot", hot);
    var dark = !!(t.closest && t.closest(".sw-hero-navy,.sw-stage,.sw-tagline,.sw-india,.sw-end"));
    ring.classList.toggle("dark", dark); dot.classList.toggle("dark", dark);
    if (!run) { run = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.addEventListener("mouseleave", function () { ring.classList.remove("on"); dot.classList.remove("on"); });
})();

// India map: inline SVG, prep draw-in, light states, tilt
(function () {
  var box = document.querySelector(".sw-map"); if (!box) return;
  var holder = box.querySelector(".sw-map__holder");
  fetch(box.getAttribute("data-src")).then(function (r) { return r.text(); }).then(function (txt) {
    holder.innerHTML = txt;
    holder.querySelectorAll(".sw-map__land path,.sw-map__land polygon").forEach(function (p) { p.setAttribute("pathLength", "1"); });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var st = Array.prototype.slice.call(holder.querySelectorAll(".sw-map__states path,.sw-map__states polygon"));
    if (!st.length) return;
    var k = 0;
    setTimeout(function tick() {
      var a = st[Math.floor(Math.random() * st.length)], b = st[Math.floor(Math.random() * st.length)];
      a.classList.add("lit"); b.classList.add("lit");
      setTimeout(function () { a.classList.remove("lit"); b.classList.remove("lit"); }, 900);
      if (++k < 100000) setTimeout(tick, 700);
    }, 4200);
  }).catch(function () {});
  if (!window.matchMedia("(hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  box.addEventListener("mousemove", function (e) { var r = box.getBoundingClientRect(); holder.style.setProperty("--my", (((e.clientX - r.left) / r.width - .5) * 16) + "deg"); holder.style.setProperty("--mx", (-((e.clientY - r.top) / r.height - .5) * 12) + "deg"); });
  box.addEventListener("mouseleave", function () { holder.style.removeProperty("--mx"); holder.style.removeProperty("--my"); });
})();
