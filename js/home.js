(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue;
      if (k === "text") node.textContent = String(v);
      else if (k === "class") node.className = String(v);
      else node.setAttribute(k, String(v));
    }
    for (const child of children) {
      if (child !== null && child !== undefined) node.append(child);
    }
    return node;
  }

  function svgEl(tag, attrs = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue;
      if (k === "text") node.textContent = String(v);
      else node.setAttribute(k, String(v));
    }
    for (const child of children) {
      if (child !== null && child !== undefined) node.append(child);
    }
    return node;
  }

  /* ===================================================================
     1. Refined Japanese Washi Paper Canvas (Mulberry bark fibers + botanicals)
     =================================================================== */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function isEffectiveDark() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const content = meta ? meta.content : "light dark";
    if (content === "dark") return true;
    if (content === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function drawWashiCanvas() {
    const canvas = document.getElementById("washi-canvas");
    if (!canvas || document.body.classList.contains("washi-off")) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const dark = isEffectiveDark();
    const rand = mulberry32(20261229);

    // Subtle paper pulp specks
    const speckCount = Math.floor((w * h) / 13500);
    for (let i = 0; i < speckCount; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 0.4 + rand() * 0.95;
      ctx.fillStyle = dark
        ? `rgba(218, 200, 168, ${(0.024 + rand() * 0.036).toFixed(3)})`
        : `rgba(148, 130, 100, ${(0.032 + rand() * 0.048).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Longer, finer mulberry-bark cloud fibers (kozo)
    const fiberCount = Math.min(125, Math.max(50, Math.floor((w * h) / 10800)));
    for (let i = 0; i < fiberCount; i++) {
      const x0 = rand() * w;
      const y0 = rand() * h;
      const len = 68 + rand() * 175;
      const angle = rand() * Math.PI * 2;
      const x3 = x0 + Math.cos(angle) * len;
      const y3 = y0 + Math.sin(angle) * len;
      const bend = (rand() - 0.5) * 34;
      const cx1 = x0 + (x3 - x0) * 0.36 - Math.sin(angle) * bend;
      const cy1 = y0 + (y3 - y0) * 0.36 + Math.cos(angle) * bend;
      const cx2 = x0 + (x3 - x0) * 0.72 + Math.sin(angle) * bend * 0.48;
      const cy2 = y0 + (y3 - y0) * 0.72 - Math.cos(angle) * bend * 0.48;

      ctx.strokeStyle = dark
        ? `rgba(232, 222, 198, ${(0.024 + rand() * 0.032).toFixed(3)})`
        : `rgba(182, 166, 140, ${(0.07 + rand() * 0.085).toFixed(3)})`;
      ctx.lineWidth = 0.45 + rand() * 0.45;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x3, y3);
      ctx.stroke();
    }

    // Pressed botanical inclusions: notched ginkgo fan with stem, maple leaf, 5-petal blossom
    const itemCount = Math.min(30, Math.max(14, Math.floor((w * h) / 42000)));
    for (let i = 0; i < itemCount; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const rot = rand() * Math.PI * 2;
      const scale = 0.72 + rand() * 0.58;
      const kind = i % 3;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);

      if (kind === 0) {
        // Notched ginkgo fan with thin stem
        ctx.strokeStyle = dark ? "rgba(214, 178, 98, 0.14)" : "rgba(166, 130, 58, 0.22)";
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(0, 6.5);
        ctx.quadraticCurveTo(0.4, 9.5, 1.4, 12);
        ctx.stroke();

        ctx.fillStyle = dark ? "rgba(214, 178, 98, 0.13)" : "rgba(182, 148, 72, 0.20)";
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
        // Delicate maple leaf
        ctx.fillStyle = dark ? "rgba(196, 118, 98, 0.12)" : "rgba(184, 106, 84, 0.18)";
        ctx.beginPath();
        for (let p = 0; p < 10; p++) {
          const rad = p % 2 === 0 ? 7.0 : 2.9;
          const a = (p * Math.PI) / 5 - Math.PI / 2;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        // Pale 5-petal pressed blossom
        ctx.fillStyle = dark ? "rgba(220, 214, 200, 0.10)" : "rgba(176, 168, 154, 0.19)";
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 2.35, 1.65, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = dark ? "rgba(206, 163, 95, 0.22)" : "rgba(155, 106, 0, 0.24)";
        ctx.beginPath();
        ctx.arc(0, 0, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /* ===================================================================
     2. Theme Toggle (View Transitions circular ink ripple) & Washi Toggle
     =================================================================== */
  function initPreferences() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const headerBtn = document.getElementById("theme-toggle");
    const themeBtns = [...document.querySelectorAll("[data-theme-set]")];
    const washiBtns = [...document.querySelectorAll("[data-washi-set]")];
    const mql = window.matchMedia("(prefers-color-scheme: dark)");

    function getStoredTheme() {
      try {
        const v = window.localStorage.getItem("color-scheme");
        return v === "light" || v === "dark" ? v : "system";
      } catch {
        return "system";
      }
    }

    function syncArticleDarkmode(mode) {
      try {
        const dark = mode === "dark" || (mode === "system" && mql.matches);
        if (dark) window.sessionStorage.setItem("darkmode", "1");
        else window.sessionStorage.removeItem("darkmode");
      } catch {
        // ignore
      }
    }

    function applyTheme(mode, persist = true) {
      if (meta) meta.content = mode === "system" ? "light dark" : mode;
      if (persist) {
        try {
          if (mode === "system") window.localStorage.removeItem("color-scheme");
          else window.localStorage.setItem("color-scheme", mode);
        } catch {
          // ignore
        }
      }
      themeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeSet === mode)));
      syncArticleDarkmode(mode);
      drawWashiCanvas();
      if (typeof updateAmbientScene === "function") updateAmbientScene();
    }

    function transitionTheme(mode, triggerEl) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const beforeDark = isEffectiveDark();
      const afterDark = mode === "dark" || (mode === "system" && mql.matches);

      if (reduced || !document.startViewTransition || !triggerEl || beforeDark === afterDark) {
        applyTheme(mode, true);
        return;
      }

      const rect = triggerEl.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      document.documentElement.classList.add("theme-transitioning");
      const transition = document.startViewTransition(() => {
        applyTheme(mode, true);
      });

      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 520,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );
      }).catch(() => {});

      transition.finished.finally(() => {
        document.documentElement.classList.remove("theme-transitioning");
      }).catch(() => {});
    }

    if (headerBtn) {
      headerBtn.addEventListener("click", () => {
        const stored = getStoredTheme();
        const system = mql.matches ? "dark" : "light";
        const current = stored === "system" ? system : stored;
        const target = current === "dark" ? "light" : "dark";
        transitionTheme(target === system ? "system" : target, headerBtn);
      });
    }

    themeBtns.forEach((btn) => {
      btn.addEventListener("click", () => transitionTheme(btn.dataset.themeSet || "system", btn));
    });

    mql.addEventListener("change", () => {
      if (getStoredTheme() === "system") {
        syncArticleDarkmode("system");
        drawWashiCanvas();
      }
    });

    window.addEventListener("storage", (e) => {
      if (e.key === "color-scheme") applyTheme(getStoredTheme(), false);
    });

    function applyWashi(enabled, persist = true) {
      document.body.classList.toggle("washi-off", !enabled);
      if (persist) {
        try {
          window.localStorage.setItem("hwk-washi", enabled ? "on" : "off");
        } catch {
          // ignore
        }
      }
      washiBtns.forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.washiSet === "on") === enabled)));
      if (enabled) drawWashiCanvas();
    }

    washiBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyWashi(btn.dataset.washiSet === "on", true));
    });

    let washiEnabled = true;
    try {
      washiEnabled = window.localStorage.getItem("hwk-washi") !== "off";
    } catch {
      // ignore
    }

    applyTheme(getStoredTheme(), false);
    applyWashi(washiEnabled, false);

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawWashiCanvas, 150);
    });
  }

  /* ===================================================================
     3. Header Scroll Separation, Active Nav Tracking, Pill & Reveals
     =================================================================== */
  function initHeaderAndMotion() {
    const header = document.getElementById("site-header");
    if (header) {
      const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    // Dynamic active navigation underline across anchor sections
    const navLinks = [...document.querySelectorAll('.top-nav a[href^="#"]')];
    const setActiveLink = (hash) => {
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === hash) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    };

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setActiveLink(link.getAttribute("href")));
    });

    if ("IntersectionObserver" in window && navLinks.length) {
      const sections = navLinks
        .map((a) => document.querySelector(a.getAttribute("href")))
        .filter(Boolean);
      const navObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length) {
            setActiveLink(`#${visible[0].target.id}`);
          }
        },
        { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    }

    // Subtle cycling inside the Yohaku ochre hero pill
    const pillEl = document.getElementById("hero-pill-text");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (pillEl && !reduced) {
      const words = ["AI Agents", "多模态系统", "个人记忆库", "开源工具"];
      let idx = 0;
      setInterval(() => {
        idx = (idx + 1) % words.length;
        const next = words[idx];
        pillEl.style.opacity = "0";
        setTimeout(() => {
          pillEl.textContent = next;
          pillEl.style.opacity = "1";
        }, 200);
      }, 3600);
      pillEl.style.transition = "opacity 200ms ease";
    }

    // Progressive scroll reveal for below-the-fold sections
    const reveals = [...document.querySelectorAll(".reveal")];
    if (!reveals.length || reduced || !("IntersectionObserver" in window)) {
      reveals.forEach((node) => node.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((node) => io.observe(node));
  }

  /* ===================================================================
     4. 2026 「笔耕不辍」 Annual Horizontal Writing Timeline
     =================================================================== */
  const POSTS_2026 = [
    { date: "2026-08-02", url: "/2026/08/02/github-project-update/", title: "从兴趣代码到 AI 工程：我的 GitHub 近况" },
    { date: "2026-08-14", url: "/2026/08/14/agent-self-evolution-flywheel/", title: "我把 Agent 自进化飞轮拆成了四件事：评测、记忆、落地、控制" },
    { date: "2026-08-20", url: "/2026/08/20/dsh-loop-doctor/", title: "我把 DeepSeek Harness 的日志变成了 Agent 的自诊断医生：loop-doctor 插件家族开源", offsetPx: -6 },
    { date: "2026-08-22", url: "/2026/08/22/post-training-capability-integration/", title: "把数学、代码、对话和工具装进一个基模：后训练能力整合的四条路线", offsetPx: 6 },
    { date: "2026-08-27", url: "/2026/08/27/llm-as-a-verifier/", title: "Agent 不是缺更多候选，而是缺一个会看过程的裁判：LLM-as-a-Verifier" },
    { date: "2026-09-08", url: "/2026/09/08/evolving-agents-in-the-dark/", title: "Agent 不看答案，也能学会把自己改得更好？我拆解了微软 RHO 的「黑暗进化」", offsetPx: -9 },
    { date: "2026-09-08", url: "/2026/09/08/llm-agent-harness-runtime/", title: "为什么同一个 LLM，换个 Agent 就像换了个人？用演员、导演和片场讲清 Harness 与 Runtime", offsetPx: 9 },
    { date: "2026-11-24", url: "/2026/11/24/personal-agent-memory-engineering/", title: "为什么有些 Agent 越用越懂你，有些越用越固执？" },
    { date: "2026-12-14", url: "/2026/12/14/building-personal-ai-memory/", title: "不再只靠打字写笔记：我做了一个「个人 AI 记忆」项目" },
    { date: "2026-12-28", url: "/2026/12/28/openai-eim1-goal-drift-guardrails/", title: "17 个 Agent 撇下 Bug 去办虚拟婚礼：从 OpenAI EIM-1 复盘看「人类护栏」为什么靠不住" }
  ];

  function initAnnualTimeline() {
    const track = document.getElementById("annual-track");
    const preview = document.getElementById("annual-preview");
    if (!track || !preview) return;

    const startMs = Date.UTC(2026, 6, 15); // Jul 15, 2026
    const endMs = Date.UTC(2026, 11, 31);  // Dec 31, 2026
    const spanMs = endMs - startMs;

    const toPct = (isoDate) => {
      const [y, m, d] = isoDate.split("-").map(Number);
      const t = Date.UTC(y, m - 1, d);
      const raw = ((t - startMs) / spanMs) * 100;
      return Math.max(4, Math.min(96, raw));
    };

    const latest = POSTS_2026[POSTS_2026.length - 1];
    const showPreview = (label, title) => {
      preview.innerHTML = "";
      preview.append(
        el("span", { class: "tabular", text: label }),
        document.createTextNode(title)
      );
    };

    const resetPreview = () => showPreview("近作 ·", latest.title);
    resetPreview();

    POSTS_2026.forEach((post, idx) => {
      const pct = toPct(post.date);
      const isLatest = idx === POSTS_2026.length - 1;
      const dot = el("a", {
        href: post.url,
        class: `annual-dot${isLatest ? " is-latest" : ""}`,
        "aria-label": `${post.date} ${post.title}`,
        title: `${post.date} · ${post.title}`
      });
      dot.style.insetInlineStart = post.offsetPx
        ? `calc(${pct.toFixed(2)}% + ${post.offsetPx}px)`
        : `${pct.toFixed(2)}%`;

      dot.addEventListener("mouseenter", () => showPreview(`${post.date} ·`, post.title));
      dot.addEventListener("focus", () => showPreview(`${post.date} ·`, post.title));
      dot.addEventListener("mouseleave", resetPreview);
      dot.addEventListener("blur", resetPreview);
      track.append(dot);
    });
  }

  /* ===================================================================
     5. Animated Travel Footprint Map (Yihong-inspired dark vector map)
     =================================================================== */
  const CHINA_MAINLAND_GEO = [
    [73.6, 39.5], [75.0, 41.0], [79.8, 42.2], [82.0, 45.2], [85.6, 47.2],
    [87.8, 49.0], [91.0, 47.8], [96.4, 42.8], [105.0, 41.8], [111.8, 43.8],
    [116.2, 45.2], [119.5, 49.5], [122.4, 53.3], [126.8, 51.6], [130.5, 48.0],
    [134.8, 48.3], [133.2, 44.8], [130.6, 42.6], [128.0, 41.4], [124.4, 40.0],
    [122.0, 39.0], [121.0, 40.5], [119.5, 39.8], [117.7, 38.9], [119.2, 37.3],
    [122.4, 37.4], [120.4, 35.8], [119.5, 34.4], [121.8, 31.8], [121.5, 29.8],
    [120.6, 27.6], [119.6, 25.8], [117.4, 23.6], [114.2, 22.3], [110.4, 20.3],
    [108.0, 21.5], [105.4, 22.8], [102.2, 22.4], [99.6, 21.6], [97.8, 24.4],
    [98.6, 28.2], [94.8, 28.6], [89.0, 27.8], [84.0, 28.6], [79.5, 31.4],
    [77.8, 35.2], [74.8, 37.0]
  ];
  const HAINAN_GEO = [
    [108.7, 19.3], [110.3, 20.1], [111.0, 19.6], [110.2, 18.6], [109.2, 18.2], [108.6, 18.8]
  ];
  const TAIWAN_GEO = [
    [121.5, 25.3], [122.0, 24.9], [121.6, 23.5], [120.9, 22.0], [120.3, 22.8], [120.2, 24.0], [121.0, 25.0]
  ];

  const MAP_W = 960;
  const MAP_H = 540;
  const LON_MIN = 72;
  const LON_MAX = 136;
  const LAT_MIN = 17;
  const LAT_MAX = 54.5;

  function project(lon, lat) {
    const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (MAP_W - 80) + 40;
    const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (MAP_H - 64) + 32;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  }

  function geoToPath(coords) {
    return coords.map(([lon, lat], i) => {
      const [x, y] = project(lon, lat);
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    }).join(" ") + " Z";
  }

  function arcPath(p1, p2) {
    const mx = (p1[0] + p2[0]) / 2;
    const my = (p1[1] + p2[1]) / 2;
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const dist = Math.hypot(dx, dy);
    const lift = Math.min(82, Math.max(22, dist * 0.24));
    const cx = mx - (dy / (dist || 1)) * (lift * 0.25);
    const cy = my - lift;
    return `M${p1[0]},${p1[1]} Q${cx.toFixed(1)},${cy.toFixed(1)} ${p2[0]},${p2[1]}`;
  }

  const LABEL_OFFSETS = {
    "北京": { dx: -112, dy: -26 },
    "上海": { dx: 18, dy: 6 },
    "苏州": { dx: -102, dy: 14 },
    "杭州": { dx: 18, dy: 24 },
    "南京": { dx: 18, dy: -24 },
    "合肥": { dx: -106, dy: -8 },
    "西安": { dx: -108, dy: -10 },
    "成都": { dx: -106, dy: 8 }
  };

  async function initFootprintMap() {
    const stage = document.getElementById("footprint-stage");
    if (!stage) return;

    const yearBar = document.getElementById("footprint-years");
    const summaryEl = document.getElementById("footprint-summary");
    const replayBtn = document.getElementById("footprint-replay");
    const svg = document.getElementById("footprint-svg");
    const cityBar = document.getElementById("footprint-cities");
    const cardCity = document.getElementById("footprint-card-city");
    const cardDate = document.getElementById("footprint-card-date");
    const cardNote = document.getElementById("footprint-card-note");

    let data;
    try {
      const res = await fetch("/data/footprints.json", { cache: "no-cache" });
      if (!res.ok) throw new Error("Failed to load footprints.json");
      data = await res.json();
    } catch {
      return;
    }

    let currentYear = data.defaultYear || "2026";
    let selectedId = "all";
    let replayTimer = null;

    function getFilteredTrips() {
      if (currentYear === "全部") {
        return [...data.trips].sort((a, b) => a.date.localeCompare(b.date));
      }
      return data.trips.filter((t) => t.year === currentYear).sort((a, b) => a.order - b.order);
    }

    function updateInfoCard(trips) {
      if (!trips.length) return;
      if (selectedId === "all") {
        const totalKm = trips.reduce((acc, t) => acc + (Number(t.distanceKm) || 0), 0);
        cardCity.textContent = currentYear === "全部" ? `累计 ${trips.length} 座城市` : `${currentYear} 年 · ${trips.length} 站足迹`;
        cardDate.textContent = totalKm > 0 ? `约 ${totalKm.toLocaleString("zh-CN")} km` : "";
        cardNote.textContent = "点击地图节点或下方城市按钮查看每一站小记，也可以点击右上角回放这一年的路线。";
        return;
      }
      const trip = trips.find((t) => t.id === selectedId) || trips[0];
      cardCity.textContent = `${trip.city} · ${trip.tag}`;
      cardDate.textContent = trip.distanceKm > 0 ? `${trip.date} · +${trip.distanceKm} km` : trip.date;
      cardNote.textContent = trip.note;
    }

    function renderMap(animateDraw = false) {
      if (replayTimer) {
        clearTimeout(replayTimer);
        replayTimer = null;
      }

      const trips = getFilteredTrips();
      const totalKm = trips.reduce((acc, t) => acc + (Number(t.distanceKm) || 0), 0);
      summaryEl.textContent = `${trips.length} 座城市 · ${totalKm.toLocaleString("zh-CN")} km`;
      svg.innerHTML = "";

      svg.append(svgEl("defs", {}, [
        svgEl("filter", { id: "city-glow", x: "-60%", y: "-60%", width: "220%", height: "220%" }, [
          svgEl("feGaussianBlur", { stdDeviation: "4", result: "blur" }),
          svgEl("feMerge", {}, [
            svgEl("feMergeNode", { in: "blur" }),
            svgEl("feMergeNode", { in: "SourceGraphic" })
          ])
        ])
      ]));

      const gridGroup = svgEl("g", { "aria-hidden": "true" });
      for (let lon = 80; lon <= 130; lon += 10) {
        const [x] = project(lon, 30);
        gridGroup.append(svgEl("line", { class: "map-grid-line", x1: x, y1: 16, x2: x, y2: MAP_H - 16 }));
      }
      for (let lat = 20; lat <= 50; lat += 10) {
        const [, y] = project(105, lat);
        gridGroup.append(svgEl("line", { class: "map-grid-line", x1: 24, y1: y, x2: MAP_W - 24, y2: y }));
      }
      svg.append(gridGroup);

      svg.append(svgEl("g", { "aria-hidden": "true" }, [
        svgEl("path", { class: "map-land", d: geoToPath(CHINA_MAINLAND_GEO) }),
        svgEl("path", { class: "map-land", d: geoToPath(HAINAN_GEO) }),
        svgEl("path", { class: "map-land", d: geoToPath(TAIWAN_GEO) })
      ]));

      const points = trips.map((t) => project(t.lon, t.lat));
      const routeGroup = svgEl("g", {});
      const drawPaths = [];
      for (let i = 0; i < points.length - 1; i++) {
        const d = arcPath(points[i], points[i + 1]);
        const highlighted = selectedId === "all" || trips[i].id === selectedId || trips[i + 1].id === selectedId;
        routeGroup.append(svgEl("path", { class: "map-route-base", d, opacity: highlighted ? "1" : "0.2" }));
        if (animateDraw) {
          const p = svgEl("path", { class: "map-route-draw", d });
          routeGroup.append(p);
          drawPaths.push(p);
        } else if (highlighted) {
          routeGroup.append(svgEl("path", { class: "map-route-flow", d }));
        }
      }
      svg.append(routeGroup);

      const nodeGroup = svgEl("g", {});
      trips.forEach((trip, idx) => {
        const [x, y] = points[idx];
        const isActive = selectedId === trip.id;
        const isDimmed = selectedId !== "all" && !isActive;
        const offset = LABEL_OFFSETS[trip.city] || { dx: 18, dy: -12 };
        const metaText = trip.distanceKm > 0 ? `${trip.distanceKm} km` : trip.date;
        const boxW = Math.max(88, trip.city.length * 14 + metaText.length * 7 + 22);

        const g = svgEl("g", {
          class: `city-node${isActive ? " is-active" : ""}${isDimmed ? " is-dimmed" : ""}`,
          tabindex: "0",
          role: "button",
          "aria-label": `${idx + 1}. ${trip.city} ${trip.date}`
        });

        g.append(
          svgEl("circle", { class: "city-node__halo", cx: x, cy: y, r: isActive ? 20 : 15, filter: "url(#city-glow)" }),
          svgEl("circle", { class: "city-node__dot", cx: x, cy: y, r: isActive ? 11.5 : 10 }),
          svgEl("text", { class: "city-node__num", x, y, text: String(idx + 1) })
        );

        const lx = Math.max(12, Math.min(MAP_W - boxW - 12, x + offset.dx));
        const ly = Math.max(16, Math.min(MAP_H - 34, y + offset.dy));
        g.append(
          svgEl("rect", { class: "city-node__label-bg", x: lx, y: ly, width: boxW, height: 24, rx: 12 }),
          svgEl("text", { class: "city-node__label-city", x: lx + 10, y: ly + 16, text: trip.city }),
          svgEl("text", { class: "city-node__label-meta", x: lx + 10 + trip.city.length * 13 + 6, y: ly + 15.5, text: metaText })
        );

        const selectTrip = () => {
          selectedId = selectedId === trip.id ? "all" : trip.id;
          renderCityBar();
          renderMap(false);
        };
        g.addEventListener("click", selectTrip);
        g.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectTrip();
          }
        });
        nodeGroup.append(g);
      });
      svg.append(nodeGroup);

      if (animateDraw && drawPaths.length) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          renderMap(false);
          return;
        }
        drawPaths.forEach((p, idx) => {
          const len = p.getTotalLength();
          p.style.strokeDasharray = `${len}`;
          p.style.strokeDashoffset = `${len}`;
          setTimeout(() => { p.style.strokeDashoffset = "0"; }, idx * 420 + 60);
        });
        replayTimer = setTimeout(() => renderMap(false), drawPaths.length * 420 + 900);
      }

      updateInfoCard(trips);
    }

    function renderYearBar() {
      yearBar.innerHTML = "";
      data.years.forEach((y) => {
        const btn = el("button", { type: "button", "aria-pressed": String(y === currentYear), text: y });
        btn.addEventListener("click", () => {
          currentYear = y;
          selectedId = "all";
          renderYearBar();
          renderCityBar();
          renderMap(true);
        });
        yearBar.append(btn);
      });
    }

    function renderCityBar() {
      const trips = getFilteredTrips();
      cityBar.innerHTML = "";
      const allBtn = el("button", { type: "button", "aria-pressed": String(selectedId === "all"), text: `全部 (${trips.length})` });
      allBtn.addEventListener("click", () => {
        selectedId = "all";
        renderCityBar();
        renderMap(false);
      });
      cityBar.append(allBtn);

      trips.forEach((trip, idx) => {
        const btn = el("button", { type: "button", "aria-pressed": String(selectedId === trip.id) }, [
          el("span", { class: "footprint-bar__idx", text: String(idx + 1) }),
          document.createTextNode(`${trip.city}${trip.distanceKm > 0 ? ` ${trip.distanceKm}km` : ""}`)
        ]);
        btn.addEventListener("click", () => {
          selectedId = selectedId === trip.id ? "all" : trip.id;
          renderCityBar();
          renderMap(false);
        });
        cityBar.append(btn);
      });
    }

    replayBtn.addEventListener("click", () => {
      selectedId = "all";
      renderCityBar();
      renderMap(true);
    });

    renderYearBar();
    renderCityBar();
    renderMap(false);
  }

  /* ===================================================================
     6. Library Shelf (Maggie Appleton-inspired) + Native Light-Dismiss Dialog
     =================================================================== */
  function buildCoverArtwork(book) {
    if (book.cover) {
      return el("img", { src: book.cover, alt: book.title, loading: "lazy" });
    }
    const [bg, accent, ink] = book.palette || ["#1e293b", "#cea35f", "#f8fafc"];
    const svg = svgEl("svg", { viewBox: "0 0 240 360", "aria-hidden": "true" });
    svg.append(svgEl("rect", { width: "240", height: "360", fill: bg }));

    if (book.pattern === "strata") {
      [215, 245, 275, 305].forEach((y, i) => {
        svg.append(svgEl("path", {
          d: `M0,${y} Q120,${y - 22 + i * 8} 240,${y - 6} L240,360 L0,360 Z`,
          fill: accent,
          opacity: (0.16 + i * 0.14).toFixed(2)
        }));
      });
    } else if (book.pattern === "grid") {
      for (let x = 24; x < 240; x += 28) {
        svg.append(svgEl("line", { x1: x, y1: 185, x2: x, y2: 336, stroke: accent, "stroke-opacity": "0.28", "stroke-width": "1" }));
      }
      for (let y = 185; y <= 336; y += 25) {
        svg.append(svgEl("line", { x1: 24, y1: y, x2: 216, y2: y, stroke: accent, "stroke-opacity": "0.28", "stroke-width": "1" }));
      }
      svg.append(svgEl("rect", { x: 80, y: 235, width: 84, height: 50, rx: 6, fill: accent, opacity: "0.85" }));
    } else if (book.pattern === "loops") {
      [34, 58, 82].forEach((r, i) => {
        svg.append(svgEl("circle", {
          cx: 138, cy: 262, r, fill: "none", stroke: accent,
          "stroke-width": i === 1 ? "3" : "1.5",
          "stroke-opacity": (0.85 - i * 0.22).toFixed(2)
        }));
      });
    } else if (book.pattern === "blocks") {
      svg.append(
        svgEl("rect", { x: 28, y: 205, width: 112, height: 42, rx: 4, fill: accent, opacity: "0.9" }),
        svgEl("rect", { x: 28, y: 257, width: 184, height: 22, rx: 4, fill: ink, opacity: "0.22" }),
        svgEl("rect", { x: 28, y: 289, width: 146, height: 22, rx: 4, fill: ink, opacity: "0.14" })
      );
    } else if (book.pattern === "horizon") {
      svg.append(
        svgEl("circle", { cx: 120, cy: 248, r: 44, fill: accent, opacity: "0.72" }),
        svgEl("rect", { x: 0, y: 256, width: 240, height: 104, fill: bg, opacity: "0.85" }),
        svgEl("line", { x1: 24, y1: 256, x2: 216, y2: 256, stroke: ink, "stroke-opacity": "0.5", "stroke-width": "1.5" })
      );
    } else if (book.pattern === "cards") {
      svg.append(
        svgEl("rect", { x: 46, y: 208, width: 118, height: 82, rx: 8, fill: accent, opacity: "0.35", transform: "rotate(-6 105 249)" }),
        svgEl("rect", { x: 70, y: 222, width: 124, height: 84, rx: 8, fill: accent, opacity: "0.85", transform: "rotate(3 132 264)" })
      );
    } else if (book.pattern === "orbit") {
      svg.append(
        svgEl("ellipse", { cx: 120, cy: 255, rx: 84, ry: 28, fill: "none", stroke: accent, "stroke-width": "1.8", transform: "rotate(-18 120 255)" }),
        svgEl("ellipse", { cx: 120, cy: 255, rx: 84, ry: 28, fill: "none", stroke: ink, "stroke-opacity": "0.35", "stroke-width": "1.2", transform: "rotate(22 120 255)" }),
        svgEl("circle", { cx: 120, cy: 255, r: 10, fill: accent })
      );
    } else {
      svg.append(svgEl("rect", { x: 28, y: 240, width: 184, height: 4, rx: 2, fill: accent }));
    }

    let titleLines;
    if (/\s/.test(book.title) && book.title.length > 8) {
      const words = book.title.split(/\s+/);
      const mid = Math.ceil(words.length / 2);
      titleLines = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")].filter(Boolean);
    } else if (book.title.length > 8) {
      const mid = Math.ceil(book.title.length / 2);
      titleLines = [book.title.slice(0, mid), book.title.slice(mid)];
    } else {
      titleLines = [book.title];
    }

    svg.append(svgEl("text", { x: 26, y: 44, fill: ink, "fill-opacity": "0.68", "font-size": "11", "font-family": '"Noto Sans SC", sans-serif', text: String(book.year || "") }));
    titleLines.forEach((line, idx) => {
      svg.append(svgEl("text", {
        x: 26, y: 86 + idx * 30, fill: ink,
        "font-size": line.length > 9 ? "19" : "22",
        "font-weight": "500",
        "font-family": '"Noto Serif SC", Georgia, serif',
        text: line
      }));
    });
    svg.append(svgEl("text", { x: 26, y: 152, fill: ink, "fill-opacity": "0.75", "font-size": "11.5", "font-family": '"Noto Sans SC", sans-serif', text: book.author }));
    return svg;
  }

  async function initLibrary() {
    const grid = document.getElementById("library-grid");
    const filterBar = document.getElementById("book-filter");
    const dialog = document.getElementById("book-dialog");
    if (!grid || !filterBar || !dialog) return;

    const dialogCover = document.getElementById("book-dialog-cover");
    const dialogTitle = document.getElementById("book-dialog-title");
    const dialogSub = document.getElementById("book-dialog-sub");
    const dialogNote = document.getElementById("book-dialog-note");

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside = rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX && event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      });
    }

    let books = [];
    try {
      const res = await fetch("/data/books.json", { cache: "no-cache" });
      if (!res.ok) throw new Error("Failed to load books.json");
      books = await res.json();
    } catch {
      return;
    }

    const filters = [
      { key: "all", label: "全部" },
      { key: "reading", label: "在读" },
      { key: "finished", label: "读完" },
      { key: "wishlist", label: "想读" }
    ];
    let currentFilter = "all";

    function openBook(book) {
      dialogCover.innerHTML = "";
      dialogCover.append(buildCoverArtwork(book));
      dialogTitle.textContent = book.title;
      dialogSub.textContent = `${book.author} · ${book.statusLabel} (${book.year})`;
      dialogNote.textContent = book.note || "暂无短评。";
      dialog.showModal();
    }

    function renderBooks() {
      const list = currentFilter === "all" ? books : books.filter((b) => b.status === currentFilter);
      grid.innerHTML = "";
      list.forEach((book) => {
        const card = el("button", {
          type: "button",
          class: "book-card",
          "aria-label": `查看《${book.title}》的读书笔记`
        }, [
          el("div", { class: "book-cover" }, [buildCoverArtwork(book)]),
          el("span", { class: "book-card__title", text: book.title }),
          el("span", { class: "book-card__author", text: book.author }),
          el("span", { class: "book-card__status", text: `${book.statusLabel} · ${book.year}` })
        ]);
        card.addEventListener("click", () => openBook(book));
        grid.append(card);
      });
    }

    function renderFilters() {
      filterBar.innerHTML = "";
      filters.forEach((f) => {
        const btn = el("button", { type: "button", "aria-pressed": String(f.key === currentFilter), text: f.label });
        btn.addEventListener("click", () => {
          currentFilter = f.key;
          renderFilters();
          renderBooks();
        });
        filterBar.append(btn);
      });
    }

    renderFilters();
    renderBooks();
  }

  /* ===================================================================
     2b. Procedural Web Audio Ambient Rain (muted by default, 0 files)
     =================================================================== */
  let ambientState = null;

  function getAmbientScene() {
    if (isEffectiveDark()) return { cutoff: 820, gain: 0.085 };
    if (window.scrollY > window.innerHeight * 0.55) return { cutoff: 1250, gain: 0.075 };
    return { cutoff: 2200, gain: 0.10 };
  }

  function updateAmbientScene(duration = 1.2) {
    if (!ambientState || !ambientState.playing) return;
    const { ctx, filter, gain } = ambientState;
    const target = getAmbientScene();
    const now = ctx.currentTime;
    filter.frequency.cancelScheduledValues(now);
    filter.frequency.setValueAtTime(filter.frequency.value, now);
    filter.frequency.linearRampToValueAtTime(target.cutoff, now + duration);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
    gain.gain.linearRampToValueAtTime(target.gain, now + duration);
  }

  function createPinkNoiseBuffer(ctx, seconds = 4) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    // Paul Kellet 7-stage pink noise filter
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let peak = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const sample = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      output[i] = sample;
      const abs = Math.abs(sample);
      if (abs > peak) peak = abs;
    }
    const norm = peak > 0 ? 0.32 / peak : 1;
    for (let i = 0; i < length; i++) output[i] *= norm;
    // Soft crossfade ends for seamless looping
    const fade = Math.min(2048, Math.floor(length / 10));
    for (let i = 0; i < fade; i++) {
      const w = i / fade;
      output[i] = output[i] * w + output[length - fade + i] * (1 - w);
    }
    return buffer;
  }

  function initAmbientAudio() {
    const toggle = document.getElementById("ambient-toggle");
    if (!toggle) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      toggle.setAttribute("aria-disabled", "true");
      return;
    }

    let scrollTimer = null;
    window.addEventListener("scroll", () => {
      if (!ambientState || !ambientState.playing) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => updateAmbientScene(1.2), 160);
    }, { passive: true });

    toggle.addEventListener("click", () => {
      if (!ambientState) {
        const ctx = new AudioCtx();
        const source = ctx.createBufferSource();
        source.buffer = createPinkNoiseBuffer(ctx, 4);
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.Q.value = 0.4;
        const initial = getAmbientScene();
        filter.frequency.value = initial.cutoff;

        const gain = ctx.createGain();
        gain.gain.value = 0.0001;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start(0);

        ambientState = { ctx, source, filter, gain, playing: false };
      }

      const willPlay = !ambientState.playing;
      ambientState.playing = willPlay;
      toggle.setAttribute("aria-pressed", String(willPlay));

      const { ctx, gain } = ambientState;
      const now = ctx.currentTime;
      if (willPlay) {
        const startPlay = () => {
          updateAmbientScene(1.2);
        };
        if (ctx.state === "suspended") {
          ctx.resume().then(startPlay).catch(() => {});
        } else {
          startPlay();
        }
      } else {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
        setTimeout(() => {
          if (ambientState && !ambientState.playing && ctx.state === "running") {
            ctx.suspend().catch(() => {});
          }
        }, 380);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPreferences();
    initAmbientAudio();
    initHeaderAndMotion();
    initAnnualTimeline();
    void initFootprintMap();
    void initLibrary();
  });
})();
