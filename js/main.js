/* ==========================================================================
   LifeLine — pitch site interactions
   No dependencies. Progressive enhancement only.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Sticky nav shadow ---- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (nav) nav.classList.toggle("is-stuck", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Scroll reveal ---- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          // small stagger for siblings sharing a parent
          var sibs = Array.prototype.slice.call(e.target.parentNode.children).filter(function (c) {
            return c.classList && c.classList.contains("reveal");
          });
          var idx = sibs.indexOf(e.target);
          e.target.style.transitionDelay = Math.min(idx, 6) * 70 + "ms";
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- Count-up stats (hero) ---- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = prefix + target + suffix; return; }
    var dur = 1400, start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased);
      el.textContent = prefix + val + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---- Survival curve (out-of-hospital cardiac arrest) ----
     Data: survival probability vs minutes to treatment.
     ~49% at 0 min declining to ~22% at 4 min (resuscitation literature). */
  function buildSurvivalChart() {
    var host = document.getElementById("survivalChart");
    if (!host) return;

    var W = 560, H = 350, m = { t: 24, r: 20, b: 42, l: 46 };
    var iw = W - m.l - m.r, ih = H - m.t - m.b;

    // minutes -> survival %
    var data = [
      { x: 0, y: 49 }, { x: 1, y: 42 }, { x: 2, y: 35 },
      { x: 3, y: 28 }, { x: 4, y: 22 }, { x: 5, y: 17 }, { x: 6, y: 13 }
    ];
    var xMax = 6, yMax = 55;
    function sx(x) { return m.l + (x / xMax) * iw; }
    function sy(y) { return m.t + ih - (y / yMax) * ih; }

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" width="100%" height="100%">';

    // defs: area gradient
    svg += '<defs>' +
      '<linearGradient id="ll-area" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#FF4245" stop-opacity="0.35"/>' +
        '<stop offset="100%" stop-color="#FF4245" stop-opacity="0"/>' +
      '</linearGradient>' +
      '<linearGradient id="ll-line" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#FFB020"/>' +
        '<stop offset="100%" stop-color="#FF4245"/>' +
      '</linearGradient>' +
    '</defs>';

    // gridlines + y labels
    [0, 15, 30, 45].forEach(function (yv) {
      var y = sy(yv);
      svg += '<line x1="' + m.l + '" y1="' + y + '" x2="' + (W - m.r) + '" y2="' + y + '" stroke="#1E2A3A" stroke-width="1"/>';
      svg += '<text x="' + (m.l - 10) + '" y="' + (y + 4) + '" fill="#64748B" font-size="11" font-family="JetBrains Mono, monospace" text-anchor="end">' + yv + '%</text>';
    });
    // x labels
    data.forEach(function (d) {
      svg += '<text x="' + sx(d.x) + '" y="' + (H - 16) + '" fill="#64748B" font-size="11" font-family="JetBrains Mono, monospace" text-anchor="middle">' + d.x + '</text>';
    });
    svg += '<text x="' + (m.l + iw / 2) + '" y="' + H + '" fill="#93A1B4" font-size="11" font-family="Inter, sans-serif" text-anchor="middle">minutes to treatment</text>';

    // build smooth-ish path
    function pathFrom(pts) {
      return pts.map(function (p, i) {
        return (i === 0 ? "M" : "L") + sx(p.x).toFixed(1) + " " + sy(p.y).toFixed(1);
      }).join(" ");
    }
    var line = pathFrom(data);
    var area = line + " L" + sx(data[data.length - 1].x).toFixed(1) + " " + sy(0).toFixed(1) +
               " L" + sx(data[0].x).toFixed(1) + " " + sy(0).toFixed(1) + " Z";

    svg += '<path d="' + area + '" fill="url(#ll-area)"/>';

    // "3 red lights" marker band from x=0 to ~x=4.5
    var bandX = sx(4.5);
    svg += '<line x1="' + bandX + '" y1="' + m.t + '" x2="' + bandX + '" y2="' + (m.t + ih) + '" stroke="#FF4245" stroke-width="1" stroke-dasharray="4 4" opacity="0.5"/>';
    svg += '<text x="' + (bandX - 8) + '" y="' + (m.t + 16) + '" fill="#FF4245" font-size="10.5" font-family="JetBrains Mono, monospace" text-anchor="end">≈3 red lights</text>';

    var pathId = "ll-path";
    svg += '<path id="' + pathId + '" d="' + line + '" fill="none" stroke="url(#ll-line)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';

    // points
    data.forEach(function (d) {
      svg += '<circle cx="' + sx(d.x) + '" cy="' + sy(d.y) + '" r="4" fill="#0C1119" stroke="#FF4245" stroke-width="2"/>';
    });
    // endpoints labels
    svg += '<text x="' + (sx(0) + 8) + '" y="' + (sy(49) - 8) + '" fill="#E7EDF5" font-size="12.5" font-weight="700" font-family="Inter, sans-serif">49%</text>';
    svg += '<text x="' + (sx(4) - 2) + '" y="' + (sy(22) - 10) + '" fill="#FFB020" font-size="12.5" font-weight="700" font-family="Inter, sans-serif" text-anchor="middle">22%</text>';

    svg += "</svg>";
    host.innerHTML = svg;

    // draw-on animation
    if (!reduceMotion) {
      var path = document.getElementById(pathId);
      if (path && path.getTotalLength) {
        var len = path.getTotalLength();
        path.style.strokeDasharray = len;
        path.style.strokeDashoffset = len;
        var drawn = false;
        var dio = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting && !drawn) {
              drawn = true;
              path.style.transition = "stroke-dashoffset 1.8s ease";
              requestAnimationFrame(function () { path.style.strokeDashoffset = 0; });
            }
          });
        }, { threshold: 0.3 });
        dio.observe(host);
      }
    }
  }
  buildSurvivalChart();
})();
