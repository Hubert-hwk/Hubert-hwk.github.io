/* =====================================================================
   HWK Lab — Yohaku Subpage Controller (Washi Paper + Unified Theme Sync)
   Replaces the legacy blue particle loop across all 13 subpages while
   keeping the #particle-canvas element id for full CSS compatibility.
   ===================================================================== */
(function () {
  "use strict";

  var mql = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var syncingInternal = false;

  function resolveDark() {
    try {
      var stored = window.localStorage.getItem("color-scheme");
      if (stored === "dark") return true;
      if (stored === "light") return false;
    } catch (e) {}
    try {
      if (window.sessionStorage.getItem("darkmode") === "1") return true;
    } catch (e) {}
    return mql ? mql.matches : false;
  }

  function isWashiEnabled() {
    try {
      return window.localStorage.getItem("hwk-washi") !== "off";
    } catch (e) {
      return true;
    }
  }

  function updateToggleIcons(on) {
    var ids = ["postDark", "todark", "yohakuSubDark"];
    for (var idx = 0; idx < ids.length; idx++) {
      var el = document.getElementById(ids[idx]);
      if (!el) continue;
      var icon = el.querySelector("i");
      if (!icon) continue;
      icon.classList.toggle("ri-moon-line", !on);
      icon.classList.toggle("ri-sun-line", on);
      el.setAttribute("aria-pressed", String(on));
    }
  }

  /* Deterministic static kozo washi-paper texture (0% idle CPU) */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var canvas = document.getElementById("particle-canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "particle-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.insertBefore(canvas, document.body.firstChild);
  }
  var ctx = canvas.getContext ? canvas.getContext("2d") : null;

  function drawWashiCanvas() {
    if (!canvas || !ctx) return;
    if (!isWashiEnabled()) {
      canvas.style.display = "none";
      return;
    }
    canvas.style.display = "";

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var dark = document.body.classList.contains("darkmode");
    var rand = mulberry32(20261229);

    // Subtle pulp specks (lower opacity than homepage for long-form reading)
    var speckCount = Math.floor((w * h) / 16000);
    for (var i = 0; i < speckCount; i++) {
      var sx = rand() * w;
      var sy = rand() * h;
      var sr = 0.38 + rand() * 0.85;
      ctx.fillStyle = dark
        ? "rgba(218, 200, 168, " + (0.018 + rand() * 0.026).toFixed(3) + ")"
        : "rgba(148, 130, 100, " + (0.024 + rand() * 0.036).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine mulberry-bark cloud fibers (kozo)
    var fiberCount = Math.min(96, Math.max(40, Math.floor((w * h) / 14000)));
    for (var f = 0; f < fiberCount; f++) {
      var x0 = rand() * w;
      var y0 = rand() * h;
      var len = 62 + rand() * 160;
      var angle = rand() * Math.PI * 2;
      var x3 = x0 + Math.cos(angle) * len;
      var y3 = y0 + Math.sin(angle) * len;
      var bend = (rand() - 0.5) * 32;
      var cx1 = x0 + (x3 - x0) * 0.36 - Math.sin(angle) * bend;
      var cy1 = y0 + (y3 - y0) * 0.36 + Math.cos(angle) * bend;
      var cx2 = x0 + (x3 - x0) * 0.72 + Math.sin(angle) * bend * 0.48;
      var cy2 = y0 + (y3 - y0) * 0.72 - Math.cos(angle) * bend * 0.48;

      ctx.strokeStyle = dark
        ? "rgba(232, 222, 198, " + (0.018 + rand() * 0.024).toFixed(3) + ")"
        : "rgba(182, 166, 140, " + (0.052 + rand() * 0.064).toFixed(3) + ")";
      ctx.lineWidth = 0.45 + rand() * 0.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x3, y3);
      ctx.stroke();
    }

    // Sparse botanical inclusions
    var itemCount = Math.min(22, Math.max(10, Math.floor((w * h) / 56000)));
    for (var k = 0; k < itemCount; k++) {
      var bx = rand() * w;
      var by = rand() * h;
      var rot = rand() * Math.PI * 2;
      var scale = 0.68 + rand() * 0.5;
      var kind = k % 3;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(rot);
      ctx.scale(scale, scale);

      if (kind === 0) {
        ctx.strokeStyle = dark ? "rgba(214, 178, 98, 0.10)" : "rgba(166, 130, 58, 0.15)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, 6.5);
        ctx.quadraticCurveTo(0.4, 9.5, 1.4, 12);
        ctx.stroke();

        ctx.fillStyle = dark ? "rgba(214, 178, 98, 0.09)" : "rgba(182, 148, 72, 0.13)";
        ctx.beginPath();
        ctx.moveTo(0, 6.5);
        ctx.quadraticCurveTo(-9.5, 0, -7.2, -5.8);
        ctx.quadraticCurveTo(-3.2, -8.5, -0.8, -5.2);
        ctx.lineTo(0, -2.5);
        ctx.lineTo(0.8, -5.2);
        ctx.quadraticCurveTo(3.2, -8.5, 7.2, -5.8);
        ctx.quadraticCurveTo(9.5, 0, 0, 6.5);
        ctx.closePath();
        ctx.fill();
      } else if (kind === 1) {
        ctx.fillStyle = dark ? "rgba(196, 118, 98, 0.08)" : "rgba(184, 106, 84, 0.12)";
        ctx.beginPath();
        for (var p = 0; p < 10; p++) {
          var rad = p % 2 === 0 ? 6.8 : 2.8;
          var a = (p * Math.PI) / 5 - Math.PI / 2;
          var px = Math.cos(a) * rad;
          var py = Math.sin(a) * rad;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = dark ? "rgba(220, 214, 200, 0.07)" : "rgba(176, 168, 154, 0.12)";
        for (var pet = 0; pet < 5; pet++) {
          var pa = (pet * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.ellipse(Math.cos(pa) * 3.3, Math.sin(pa) * 3.3, 2.2, 1.55, pa, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = dark ? "rgba(206, 163, 95, 0.16)" : "rgba(155, 106, 0, 0.18)";
        ctx.beginPath();
        ctx.arc(0, 0, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function applySubpageDark(on, persist) {
    syncingInternal = true;
    document.body.classList.toggle("darkmode", on);
    try {
      if (on) window.sessionStorage.setItem("darkmode", "1");
      else window.sessionStorage.removeItem("darkmode");
    } catch (e) {}
    if (persist) {
      try {
        window.localStorage.setItem("color-scheme", on ? "dark" : "light");
      } catch (e) {}
    }
    updateToggleIcons(on);
    drawWashiCanvas();
    syncingInternal = false;
  }

  // Sync synchronously before any trailing inline darkmode script runs
  var initialDark = resolveDark();
  applySubpageDark(initialDark, false);

  // Observe body.darkmode changes made by legacy inline scripts (#todark / #postDark)
  if (window.MutationObserver) {
    var lastDark = document.body.classList.contains("darkmode");
    var mo = new MutationObserver(function () {
      if (syncingInternal) return;
      var nowDark = document.body.classList.contains("darkmode");
      if (nowDark === lastDark) return;
      lastDark = nowDark;
      try {
        window.localStorage.setItem("color-scheme", nowDark ? "dark" : "light");
      } catch (e) {}
      try {
        if (nowDark) window.sessionStorage.setItem("darkmode", "1");
        else window.sessionStorage.removeItem("darkmode");
      } catch (e) {}
      updateToggleIcons(nowDark);
      drawWashiCanvas();
    });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  function injectSubpageToggle() {
    if (document.getElementById("todark") || document.getElementById("postDark") || document.getElementById("yohakuSubDark")) {
      updateToggleIcons(document.body.classList.contains("darkmode"));
      return;
    }
    var navbar = document.querySelector(".sidebar .navbar");
    if (!navbar) return;

    var ul = document.createElement("ul");
    ul.className = "nav nav-main yohaku-nav-util";
    var li = document.createElement("li");
    li.className = "nav-item";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "post-dark";
    btn.id = "yohakuSubDark";
    btn.title = "切换深浅色模式";
    btn.setAttribute("aria-label", "切换深浅色模式");
    var icon = document.createElement("i");
    icon.className = document.body.classList.contains("darkmode") ? "ri-sun-line" : "ri-moon-line";
    btn.appendChild(icon);
    btn.addEventListener("click", function () {
      applySubpageDark(!document.body.classList.contains("darkmode"), true);
    });
    li.appendChild(btn);
    ul.appendChild(li);
    navbar.appendChild(ul);
    updateToggleIcons(document.body.classList.contains("darkmode"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      injectSubpageToggle();
      applySubpageDark(resolveDark(), false);
    });
  } else {
    injectSubpageToggle();
  }

  window.addEventListener("storage", function (e) {
    if (e.key === "color-scheme") {
      applySubpageDark(resolveDark(), false);
    } else if (e.key === "hwk-washi") {
      drawWashiCanvas();
    }
  });

  if (mql && mql.addEventListener) {
    mql.addEventListener("change", function () {
      try {
        var stored = window.localStorage.getItem("color-scheme");
        if (stored === "light" || stored === "dark") return;
      } catch (e) {}
      applySubpageDark(mql.matches, false);
    });
  }

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawWashiCanvas, 150);
  });
})();
