/* ==========================================================================
   lucent-nsh — Showcase & Interactive Playground Script
   Zero external dependencies · Exact port of Lucent WCAG 360° Hue Engine
   ========================================================================== */
(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Exact Port of packages/theme/contrast.ts & derive.ts
     ------------------------------------------------------------------------ */
  const RGB_WHITE = { r: 255, g: 255, b: 255 };
  const RGB_BLACK = { r: 0, g: 0, b: 0 };
  const DARK_BASE_REF = { r: 19, g: 19, b: 24 };
  const DARK_ON_ACCENT = { r: 16, g: 16, b: 20 };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const normalizeHue = (h) => ((h % 360) + 360) % 360;

  function hslToRgb(h, s, l) {
    const hue = normalizeHue(h) / 360;
    const sat = clamp(s, 0, 1);
    const lig = clamp(l, 0, 1);
    if (sat === 0) {
      const c = Math.round(lig * 255);
      return { r: c, g: c, b: c };
    }
    const q = lig < 0.5 ? lig * (1 + sat) : lig + sat - lig * sat;
    const p = 2 * lig - q;
    const hue2rgb = (t) => {
      let x = t;
      if (x < 0) x += 1;
      if (x > 1) x -= 1;
      if (x < 1 / 6) return p + (q - p) * 6 * x;
      if (x < 1 / 2) return q;
      if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
      return p;
    };
    return {
      r: Math.round(hue2rgb(hue + 1 / 3) * 255),
      g: Math.round(hue2rgb(hue) * 255),
      b: Math.round(hue2rgb(hue - 1 / 3) * 255),
    };
  }

  function mixRgb(a, b, t) {
    const k = clamp(t, 0, 1);
    return {
      r: Math.round(a.r + (b.r - a.r) * k),
      g: Math.round(a.g + (b.g - a.g) * k),
      b: Math.round(a.b + (b.b - a.b) * k),
    };
  }

  function relLum(c) {
    const lin = (u) => {
      const s = u / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  }

  function contrastRatio(a, b) {
    const l1 = relLum(a);
    const l2 = relLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  const toHex = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  const rgbToHex = (c) => `#${toHex(c.r)}${toHex(c.g)}${toHex(c.b)}`;
  const rgbToCss = (c, a = 1) => `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;

  function solveDarkAccent(h, sat) {
    let out = hslToRgb(h, clamp(sat, 0.55, 0.85), 0.64);
    for (let i = 0; i < 16 && contrastRatio(out, DARK_BASE_REF) < 5.0; i++) {
      out = mixRgb(out, RGB_WHITE, 0.08);
    }
    return out;
  }

  function solveLightAccent(h, sat, lightRef) {
    let out = hslToRgb(h, clamp(sat, 0.6, 0.85), 0.52);
    for (
      let i = 0;
      i < 20 && (contrastRatio(out, RGB_WHITE) < 4.5 || contrastRatio(out, lightRef) < 4.5);
      i++
    ) {
      out = mixRgb(out, RGB_BLACK, 0.06);
    }
    return out;
  }

  function solveOnAccent(accent) {
    return contrastRatio(accent, DARK_ON_ACCENT) >= contrastRatio(accent, RGB_WHITE)
      ? DARK_ON_ACCENT
      : RGB_WHITE;
  }

  function derivePalette(seedHue, mode, surfaceStyle) {
    const h = normalizeHue(seedHue);
    const sat = 0.78;
    const isContrast = surfaceStyle === "contrast";
    const isSolid = surfaceStyle === "solid";

    if (mode === "dark") {
      const base = hslToRgb(h, 0.16, 0.075);
      const deep = hslToRgb(h, 0.2, 0.055);
      const solid = hslToRgb(h, 0.12, 0.095);
      const popoverSolid = hslToRgb(h, 0.14, 0.09);
      const accent = solveDarkAccent(h, sat);
      const accentBright = mixRgb(accent, RGB_WHITE, 0.14);
      const onAccent = solveOnAccent(accent);
      const ratio = contrastRatio(accent, DARK_BASE_REF);

      return {
        h,
        ratio,
        fg: "#f6f6f8",
        muted: isContrast ? "rgba(255, 255, 255, 0.86)" : "rgba(255, 255, 255, 0.68)",
        faint: isContrast ? "rgba(255, 255, 255, 0.76)" : "rgba(255, 255, 255, 0.52)",
        primary: rgbToHex(accent),
        primaryBright: rgbToHex(accentBright),
        primaryFg: rgbToHex(onAccent),
        primarySoft: rgbToCss(accent, 0.22),
        primaryTile: rgbToCss(accent, 0.16),
        ring: rgbToHex(accentBright),
        bg: rgbToHex(deep),
        glassTop: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(solid) : rgbToCss(base, 0.74),
        glassBot: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(deep) : rgbToCss(deep, 0.82),
        islandTop: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(solid) : rgbToCss(base, 0.78),
        islandBot: isContrast ? "#0b0b0f" : isSolid ? rgbToHex(deep) : rgbToCss(deep, 0.86),
        popoverBg: isContrast ? "#0b0b0f" : rgbToCss(popoverSolid, 0.95),
        card: isContrast ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.065)",
        cardHover: isContrast ? "rgba(255, 255, 255, 0.20)" : "rgba(255, 255, 255, 0.11)",
        well: isContrast ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.065)",
        raised: isContrast ? "rgba(255, 255, 255, 0.24)" : "rgba(255, 255, 255, 0.16)",
        track: isContrast ? "rgba(255, 255, 255, 0.26)" : "rgba(255, 255, 255, 0.13)",
        line: isContrast ? "rgba(255, 255, 255, 0.40)" : "rgba(255, 255, 255, 0.095)",
        rimTop: isContrast ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 255, 255, 0.18)",
        rimBorder: isContrast ? "rgba(255, 255, 255, 0.72)" : "rgba(255, 255, 255, 0.11)",
        shadowPanel: isContrast
          ? "0 0 0 1.5px rgba(255, 255, 255, 0.78)"
          : "0 18px 46px rgba(0, 0, 0, 0.44), 0 4px 14px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.06)",
        shadowIsland: isContrast
          ? "0 0 0 1.5px rgba(255, 255, 255, 0.78)"
          : "0 12px 34px rgba(0, 0, 0, 0.38), 0 2px 8px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.20), inset 0 0 0 1px rgba(255, 255, 255, 0.07)",
        ripple: "rgba(255, 255, 255, 0.24)",
        blurVal: isSolid || isContrast ? "none" : "blur(36px) saturate(1.6)",
        good: "#4ade80",
        warn: "#fbbf24",
        bad: "#f87171",
        playBg: "#f6f6f8",
        playFg: "#101014",
        kbdBg: "rgba(255, 255, 255, 0.09)",
        kbdBorder: "rgba(255, 255, 255, 0.14)",
        wpBase: rgbToHex(hslToRgb(h, 0.28, 0.06)),
        wpOrb1: `hsla(${normalizeHue(h - 8)}, 76%, 46%, 0.56)`,
        wpOrb2: `hsla(${normalizeHue(h + 36)}, 66%, 48%, 0.40)`,
        wpOrb3: `hsla(${normalizeHue(h + 84)}, 72%, 52%, 0.36)`,
        wpOrb4: `hsla(${normalizeHue(h + 138)}, 82%, 56%, 0.30)`,
      };
    }

    // Light appearance
    const base = hslToRgb(h, 0.3, 0.97);
    const deep = hslToRgb(h, 0.34, 0.92);
    const solid = hslToRgb(h, 0.18, 0.96);
    const accent = solveLightAccent(h, sat, deep);
    const accentBright = mixRgb(accent, RGB_BLACK, 0.08);
    const ratio = Math.min(contrastRatio(accent, RGB_WHITE), contrastRatio(accent, deep));

    return {
      h,
      ratio,
      fg: "#16161a",
      muted: isContrast ? "rgba(0, 0, 0, 0.86)" : "rgba(0, 0, 0, 0.66)",
      faint: isContrast ? "rgba(0, 0, 0, 0.74)" : "rgba(0, 0, 0, 0.52)",
      primary: rgbToHex(accent),
      primaryBright: rgbToHex(accentBright),
      primaryFg: "#ffffff",
      primarySoft: rgbToCss(accent, 0.16),
      primaryTile: rgbToCss(accent, 0.12),
      ring: rgbToHex(accent),
      bg: rgbToHex(solid),
      glassTop: isContrast ? "#ffffff" : isSolid ? rgbToHex(solid) : rgbToCss(base, 0.80),
      glassBot: isContrast ? "#ffffff" : isSolid ? rgbToHex(deep) : rgbToCss(deep, 0.76),
      islandTop: isContrast ? "#ffffff" : isSolid ? rgbToHex(solid) : rgbToCss(base, 0.84),
      islandBot: isContrast ? "#ffffff" : isSolid ? rgbToHex(deep) : rgbToCss(deep, 0.80),
      popoverBg: isContrast ? "#ffffff" : rgbToCss(base, 0.96),
      card: isContrast ? "rgba(0, 0, 0, 0.08)" : "rgba(255, 255, 255, 0.54)",
      cardHover: isContrast ? "rgba(0, 0, 0, 0.14)" : "rgba(255, 255, 255, 0.76)",
      well: isContrast ? "rgba(0, 0, 0, 0.09)" : "rgba(0, 0, 0, 0.055)",
      raised: isContrast ? "rgba(0, 0, 0, 0.16)" : "rgba(255, 255, 255, 0.86)",
      track: isContrast ? "rgba(0, 0, 0, 0.24)" : "rgba(0, 0, 0, 0.09)",
      line: isContrast ? "rgba(0, 0, 0, 0.42)" : "rgba(0, 0, 0, 0.085)",
      rimTop: isContrast ? "rgba(0, 0, 0, 0.75)" : "rgba(255, 255, 255, 0.85)",
      rimBorder: isContrast ? "rgba(0, 0, 0, 0.70)" : "rgba(255, 255, 255, 0.65)",
      shadowPanel: isContrast
        ? "0 0 0 1.5px rgba(0, 0, 0, 0.78)"
        : "0 16px 42px rgba(24, 24, 48, 0.12), 0 4px 12px rgba(24, 24, 48, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.88), inset 0 0 0 1px rgba(255, 255, 255, 0.35)",
      shadowIsland: isContrast
        ? "0 0 0 1.5px rgba(0, 0, 0, 0.78)"
        : "0 10px 28px rgba(24, 24, 48, 0.11), 0 2px 8px rgba(24, 24, 48, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.90)",
      ripple: "rgba(0, 0, 0, 0.12)",
      blurVal: isSolid || isContrast ? "none" : "blur(36px) saturate(1.6)",
      good: "#15803d",
      warn: "#b45309",
      bad: "#b91c1c",
      playBg: "#16161a",
      playFg: "#ffffff",
      kbdBg: "rgba(0, 0, 0, 0.06)",
      kbdBorder: "rgba(0, 0, 0, 0.12)",
      wpBase: rgbToHex(hslToRgb(h, 0.35, 0.93)),
      wpOrb1: `hsla(${normalizeHue(h - 210)}, 86%, 80%, 0.72)`,
      wpOrb2: `hsla(${normalizeHue(h + 10)}, 76%, 82%, 0.70)`,
      wpOrb3: `hsla(${normalizeHue(h - 45)}, 82%, 82%, 0.72)`,
      wpOrb4: `hsla(${normalizeHue(h + 85)}, 80%, 82%, 0.65)`,
    };
  }

  /* ------------------------------------------------------------------------
     2. Application State & Bilingual Copy
     ------------------------------------------------------------------------ */
  const state = {
    lang: "en",
    hue: 250,
    mode: "dark",
    surface: "glass",
    motion: "expressive",
    stageTab: "uikit",
    codeOpen: false,
    progress: 78,
    matrixPlatform: "macos26",
    catalogCat: "all",
    catalogQuery: "",
    shellPanel: "home",
    hubTab: "stash",
    selectedDay: 14,
  };

  const I18N = {
    en: {
      "nav.playground": "Playground",
      "nav.matrix": "Glass Matrix",
      "nav.components": "Components",
      "nav.quickstart": "Quick Start",
      "hero.title": "Frosted-glass UI built for Native Shell.",
      "hero.subtitle":
        "40+ accessible nsh/base components, a 360° wallpaper-tinted WCAG contrast engine, 4-tier native cross-platform glass, and floating desktop shell widgets — shipped as one zero-dependency TSX module.",
      "hero.copy": "Copy",
      "hero.ctaPrimary": "Explore Playground",
      "hero.ctaDocs": "Read Docs",
      "metrics.components": "nsh/base components",
      "metrics.subpaths": "subpath exports",
      "metrics.wcag": "WCAG AA verified",
      "metrics.deps": "runtime dependencies",
      "dock.hue": "Hue",
      "hue.lavender": "Lavender",
      "hue.ocean": "Ocean",
      "hue.emerald": "Emerald",
      "hue.amber": "Amber",
      "hue.rose": "Rose",
      "surface.glass": "Glass",
      "surface.solid": "Solid",
      "surface.contrast": "Contrast",
      "stage.uikit": "Standard UI Kit",
      "stage.shell": "Desktop Shell Demo",
      "stage.viewCode": "TSX Code",
      "uikit.buttonsTitle": "Buttons & Extensible Icons",
      "uikit.buttonsDesc": "Built-in icons or external SVG / Lucide / JSX IconSource with tactile spring ripple",
      "uikit.feedbackTitle": "Feedback & Loading",
      "uikit.feedbackDesc": "Alerts, interactive progress, battery-capped 30Hz spinner & skeleton",
      "uikit.formsTitle": "Form & Selection Controls",
      "uikit.formsDesc": "Accessible Field, Textarea, Select, RadioGroup, Checkbox & Switch",
      "matrix.kicker": "Native Material Engine",
      "matrix.title": "4-Tier Cross-Platform Glass Resolution",
      "matrix.desc":
        "Write <GlassSurface> once. Lucent inspects the host OS, version, and surface role at runtime to select the crispest hardware blur without double-blur stacking or Windows 11 popup ghosting.",
      "catalog.kicker": "Granular Subpath Exports",
      "catalog.title": "40+ Tree-Shakable Components",
      "catalog.desc":
        "Click any import pill to copy the exact statement. Every UI component is exported under both concise names (Button, Card, Select) and collision-safe Lucent* aliases.",
      "qs.kicker": "Zero Config",
      "qs.title": "Ready in 60 Seconds",
      "qs.desc": "Install straight from GitHub into any NSH 0.12+ project — no bundler plugins, no peer dependency maze.",
      "qs.s1": "Add module via nsh CLI",
      "qs.s2": "Wrap root with LucentProvider",
      "qs.s3": "Tailwind theme.json & Custom SVGs",
    },
    zh: {
      "nav.playground": "交互游乐场",
      "nav.matrix": "跨平台材质",
      "nav.components": "组件目录",
      "nav.quickstart": "快速上手",
      "hero.title": "为 Native Shell 而生的悬浮毛玻璃组件库。",
      "hero.subtitle":
        "内置 40+ 个基于 nsh/base 的无障碍通用组件、360° 动态壁纸取色 WCAG 对比度引擎、跨平台 4 档原生玻璃材质与桌面悬浮岛组件，零外部依赖开箱即用。",
      "hero.copy": "复制",
      "hero.ctaPrimary": "体验交互游乐场",
      "hero.ctaDocs": "中文文档",
      "metrics.components": "无障碍原生组件",
      "metrics.subpaths": "细粒度子路径导出",
      "metrics.wcag": "全色相 WCAG AA 验证",
      "metrics.deps": "第三方运行时依赖",
      "dock.hue": "色相",
      "hue.lavender": "薰衣草紫",
      "hue.ocean": "海湾蓝",
      "hue.emerald": "翡翠绿",
      "hue.amber": "暖琥珀",
      "hue.rose": "蔷薇粉",
      "surface.glass": "毛玻璃",
      "surface.solid": "实色",
      "surface.contrast": "高对比",
      "stage.uikit": "标准业务 UI Kit",
      "stage.shell": "桌面外壳交互演示",
      "stage.viewCode": "查看 TSX",
      "uikit.buttonsTitle": "按钮与可扩展图标体系",
      "uikit.buttonsDesc": "支持内置图标、外部 SVG / Lucide 与自定义 JSX，自带弹性缩放与指针波纹",
      "uikit.feedbackTitle": "状态反馈与加载占位",
      "uikit.feedbackDesc": "告警条、可交互进度条、低功耗 30Hz 加载指示器与骨架屏",
      "uikit.formsTitle": "表单校验与选择控件",
      "uikit.formsDesc": "无障碍 Field 实时校验、毛玻璃 Select、RadioGroup、Textarea 与开关",
      "matrix.kicker": "跨平台原生材质引擎",
      "matrix.title": "4 档原生毛玻璃自动解析矩阵",
      "matrix.desc":
        "只需编写一次 <GlassSurface>。Lucent 会在运行时自动识别宿主系统、版本与表面层级，避免双层叠加模糊及 Windows 11 弹窗残影。",
      "catalog.kicker": "按需子路径导出",
      "catalog.title": "40+ 个支持 Tree-Shaking 的标准组件",
      "catalog.desc":
        "点击任意导入路径即可一键复制。所有业务组件均同时提供简洁名称（Button、Card、Select）与防冲突 Lucent* 别名。",
      "qs.kicker": "零配置接入",
      "qs.title": "60 秒集成到你的 NSH 应用",
      "qs.desc": "直接通过 nsh CLI 从 GitHub 安装，无需额外打包插件或复杂依赖配置。",
      "qs.s1": "通过 nsh CLI 一键安装",
      "qs.s2": "根部包裹 LucentProvider",
      "qs.s3": "同步 Tailwind theme.json 与自定义图标",
    },
  };

  /* ------------------------------------------------------------------------
     3. Toast Queue & Tactile Ripple
     ------------------------------------------------------------------------ */
  const toastHost = document.getElementById("toast-host");

  function pushToast(message, tone = "good") {
    const el = document.createElement("div");
    el.className = "toast-item";
    const colorMap = { good: "var(--good)", warn: "var(--warn)", bad: "var(--bad)", neutral: "var(--primary-bright)" };
    const icon = tone === "bad" ? "✕" : tone === "warn" ? "!" : "✓";
    el.innerHTML = `<span style="color:${colorMap[tone] || colorMap.good};font-weight:800;">${icon}</span><span>${escapeHtml(message)}</span>`;
    toastHost.appendChild(el);
    while (toastHost.children.length > 3) {
      toastHost.removeChild(toastHost.firstChild);
    }
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(-4px) scale(0.96)";
      el.style.transition = "all 180ms ease";
      setTimeout(() => el.remove(), 190);
    }, 2500);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function copyText(text, toastMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    pushToast(toastMsg || `Copied: ${text}`, "good");
  }

  // Pointer-origin radial ripple for all .tactile elements
  document.addEventListener("pointerdown", (e) => {
    if (state.motion === "calm") return;
    const target = e.target.closest(".tactile");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const wave = document.createElement("span");
    wave.className = "ripple-wave";
    const size = Math.max(rect.width, rect.height);
    wave.style.width = `${size}px`;
    wave.style.height = `${size}px`;
    wave.style.left = `${e.clientX - rect.left}px`;
    wave.style.top = `${e.clientY - rect.top}px`;
    target.appendChild(wave);
    setTimeout(() => wave.remove(), 440);
  });

  /* ------------------------------------------------------------------------
     4. Apply Live Theme to CSS Variables & WCAG Telemetry
     ------------------------------------------------------------------------ */
  const root = document.documentElement;

  function applyTheme() {
    const pal = derivePalette(state.hue, state.mode, state.surface);
    root.setAttribute("data-mode", state.mode);
    root.setAttribute("data-surface", state.surface);
    root.setAttribute("data-motion", state.motion);

    const vars = {
      "--seed-hue": String(pal.h),
      "--fg": pal.fg,
      "--muted": pal.muted,
      "--faint": pal.faint,
      "--primary": pal.primary,
      "--primary-bright": pal.primaryBright,
      "--primary-fg": pal.primaryFg,
      "--primary-soft": pal.primarySoft,
      "--primary-tile": pal.primaryTile,
      "--ring": pal.ring,
      "--bg": pal.bg,
      "--glass-top": pal.glassTop,
      "--glass-bot": pal.glassBot,
      "--island-top": pal.islandTop,
      "--island-bot": pal.islandBot,
      "--popover-bg": pal.popoverBg,
      "--card": pal.card,
      "--card-hover": pal.cardHover,
      "--well": pal.well,
      "--raised": pal.raised,
      "--track": pal.track,
      "--line": pal.line,
      "--rim-top": pal.rimTop,
      "--rim-border": pal.rimBorder,
      "--shadow-panel": pal.shadowPanel,
      "--shadow-island": pal.shadowIsland,
      "--ripple": pal.ripple,
      "--blur-val": pal.blurVal,
      "--good": pal.good,
      "--warn": pal.warn,
      "--bad": pal.bad,
      "--play-bg": pal.playBg,
      "--play-fg": pal.playFg,
      "--kbd-bg": pal.kbdBg,
      "--kbd-border": pal.kbdBorder,
      "--wp-base": pal.wpBase,
      "--wp-orb-1": pal.wpOrb1,
      "--wp-orb-2": pal.wpOrb2,
      "--wp-orb-3": pal.wpOrb3,
      "--wp-orb-4": pal.wpOrb4,
    };

    for (const [k, v] of Object.entries(vars)) {
      root.style.setProperty(k, v);
    }

    // Update live telemetry & UI sync
    document.getElementById("hue-slider").value = String(pal.h);
    document.getElementById("hue-deg-label").textContent = `${pal.h}°`;
    document.getElementById("wcag-hex").textContent = pal.primary;
    document.getElementById("wcag-ratio").textContent = `${pal.ratio.toFixed(2)}:1 ${pal.ratio >= 7 ? "AAA" : "AA"}`;

    document.querySelectorAll(".hue-chip").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.hue) === pal.h);
    });
    document.querySelectorAll("[data-surface-btn]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.surfaceBtn === state.surface);
    });

    // Update theme icon (sun in dark, moon in light)
    const modeIcon = document.getElementById("mode-icon");
    modeIcon.innerHTML =
      state.mode === "dark"
        ? `<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`
        : `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;

    // Sync Quick Settings Dark & Calm buttons
    const qsDark = document.getElementById("qs-dark-sync");
    if (qsDark) qsDark.classList.toggle("active", state.mode === "dark");
    const qsCalm = document.getElementById("qs-calm-sync");
    if (qsCalm) qsCalm.classList.toggle("active", state.motion === "calm");

    // Re-render current matrix spec with updated primary/glass tint
    renderMatrixContent();
    renderCodeDrawer();
  }

  function applyLang() {
    const dict = I18N[state.lang];
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.getElementById("lang-toggle").textContent = state.lang === "zh" ? "EN" : "中文";
    const docsLink = document.getElementById("hero-docs-link");
    docsLink.href =
      state.lang === "zh"
        ? "https://github.com/Naza3/lucent-nsh/blob/main/README.zh-CN.md"
        : "https://github.com/Naza3/lucent-nsh/blob/main/README.md";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
  }

  /* ------------------------------------------------------------------------
     5. Header & Theme Dock Bindings
     ------------------------------------------------------------------------ */
  document.getElementById("lang-toggle").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "zh" : "en";
    applyLang();
    pushToast(state.lang === "zh" ? "已切换为简体中文" : "Switched to English", "neutral");
  });

  document.getElementById("mode-toggle").addEventListener("click", () => {
    state.mode = state.mode === "dark" ? "light" : "dark";
    applyTheme();
    pushToast(`Appearance: ${state.mode === "dark" ? "Dark" : "Light"}`, "neutral");
  });

  document.getElementById("copy-install-btn").addEventListener("click", () => {
    copyText("nsh add github:Naza3/lucent-nsh", "Copied: nsh add github:Naza3/lucent-nsh");
    const lbl = document.getElementById("copy-install-label");
    lbl.textContent = state.lang === "zh" ? "已复制" : "Copied";
    setTimeout(() => {
      lbl.textContent = I18N[state.lang]["hero.copy"];
    }, 1500);
  });

  document.querySelectorAll(".hue-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.hue = Number(btn.dataset.hue);
      applyTheme();
      pushToast(`Seed hue: ${btn.textContent.trim()} (${state.hue}°)`, "good");
    });
  });

  document.getElementById("hue-slider").addEventListener("input", (e) => {
    state.hue = Number(e.target.value);
    applyTheme();
  });

  document.querySelectorAll("[data-surface-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.surface = btn.dataset.surfaceBtn;
      applyTheme();
      pushToast(`Surface tier: ${state.surface}`, "neutral");
    });
  });

  document.querySelectorAll(".copy-snippet").forEach((btn) => {
    btn.addEventListener("click", () => {
      const txt = btn.dataset.copy.replace(/\\n/g, "\n");
      copyText(txt, "Snippet copied to clipboard");
    });
  });

  /* ------------------------------------------------------------------------
     6. Dual-Mode Playground Stage & TSX Code Drawer
     ------------------------------------------------------------------------ */
  function renderCodeDrawer() {
    const filename = document.getElementById("drawer-filename");
    const content = document.getElementById("drawer-code-content");
    if (state.stageTab === "uikit") {
      filename.textContent = "SettingsPanel.tsx · lucent-nsh/ui";
      content.textContent = `import { mount, signal } from "nsh";
import { LucentProvider, GlassSurface, svgDataUri } from "lucent-nsh/core";
import {
  Button, Card, CardHeader, CardTitle, CardContent,
  Field, Input, Select, RadioGroup, Switch, ToastHost, createToastController,
} from "lucent-nsh/ui";

export function SettingsPanel() {
  const toast = createToastController();
  const name = signal("Lucent Desktop");
  const region = signal<string | null>("tokyo");

  return (
    <LucentProvider seedHue={${state.hue}} mode="${state.mode}" surfaceStyle="${state.surface}" motionPreset="${state.motion}">
      <GlassSurface surfaceRole="floating" padding={18}>
        <ToastHost controller={toast} />
        <Card>
          <CardHeader><CardTitle>Form & Selection Controls</CardTitle></CardHeader>
          <CardContent>
            <Field label="Project Name" required error={name().length < 3 ? "Min 3 chars" : null}>
              <Input leadingIcon="folder" value={name()} clearable onChange={(e) => name.set(e.value)} />
            </Field>
            <Field label="Deployment Region">
              <Select
                value={region()}
                onChange={(e) => region.set(e.value)}
                items={[
                  { value: "tokyo", title: "Tokyo (ap-northeast-1)" },
                  { value: "frankfurt", title: "Frankfurt (eu-central-1)" },
                  { value: "oregon", title: "Oregon (us-west-2)" },
                ]}
              />
            </Field>
            <Button
              variant="primary"
              icon={{ src: svgDataUri(\`<path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12z"/>\`) }}
              label="Custom SVG"
              onPress={() => toast.success("Saved with WCAG auto-contrast")}
            />
          </CardContent>
        </Card>
      </GlassSurface>
    </LucentProvider>
  );
}`;
    } else {
      filename.textContent = "DesktopShell.tsx · lucent-nsh/shell + lucent-nsh/recipes";
      content.textContent = `import { mount, signal } from "nsh";
import { BackdropWallpaper, LucentProvider, LucentWindow } from "lucent-nsh/core";
import { HomeHub, QuickSettingsPanel, LauncherPalette, ClipboardSplit } from "lucent-nsh/recipes";
import { DockBar, DynamicPillPanel, DynamicPillTrigger, GlassIsland, IslandBar, TelemetryRing } from "lucent-nsh/shell";

export function DesktopShell() {
  const active = signal<"home" | "quick" | "start" | "clipboard">("home");

  return (
    <LucentProvider seedHue={${state.hue}} mode="${state.mode}" surfaceStyle="${state.surface}">
      <LucentWindow kind="normal" title="lucent-nsh Shell">
        <BackdropWallpaper>
          <DynamicPillPanel expanded={active() === "home"}>
            <HomeHub />
          </DynamicPillPanel>

          <IslandBar>
            <GlassIsland><TelemetryRing value={0.84} tone="warn" size={18} /></GlassIsland>
            <DynamicPillTrigger code="482 913" expanded={active() === "home"} onToggle={() => active.set("home")} />
            <DockBar apps={APPS} onStartPress={() => active.set("start")} />
          </IslandBar>
        </BackdropWallpaper>
      </LucentWindow>
    </LucentProvider>
  );
}`;
    }
  }

  document.querySelectorAll(".stage-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.stageTab = tab.dataset.stage;
      document.querySelectorAll(".stage-tab").forEach((t) => {
        const isAct = t === tab;
        t.classList.toggle("active", isAct);
        t.setAttribute("aria-selected", String(isAct));
      });
      document.getElementById("pane-uikit").hidden = state.stageTab !== "uikit";
      document.getElementById("pane-shell").hidden = state.stageTab !== "shell";
      renderCodeDrawer();
    });
  });

  document.getElementById("toggle-code-btn").addEventListener("click", () => {
    state.codeOpen = !state.codeOpen;
    document.getElementById("stage-code-drawer").classList.toggle("open", state.codeOpen);
    renderCodeDrawer();
  });

  document.getElementById("copy-drawer-code").addEventListener("click", () => {
    copyText(document.getElementById("drawer-code-content").textContent, "Copied TSX example");
  });

  /* ------------------------------------------------------------------------
     7. Tab A: Standard UI Kit Interactions
     ------------------------------------------------------------------------ */
  document.getElementById("pg-btn-primary").addEventListener("click", () => {
    pushToast("Custom SVG IconSource pressed", "good");
  });
  document.getElementById("pg-btn-soft").addEventListener("click", () => {
    pushToast("Soft action triggered", "neutral");
  });
  document.getElementById("pg-btn-outline").addEventListener("click", () => {
    pushToast("Outline warning notice", "warn");
  });
  document.getElementById("pg-btn-ghost").addEventListener("click", () => {
    pushToast("Ghost button clicked", "neutral");
  });

  // ConfirmDialog Modal
  const confirmModal = document.getElementById("confirm-modal");
  const closeConfirm = () => confirmModal.classList.remove("open");
  document.getElementById("pg-btn-delete").addEventListener("click", () => {
    confirmModal.classList.add("open");
  });
  document.getElementById("confirm-cancel").addEventListener("click", closeConfirm);
  document.getElementById("confirm-ok").addEventListener("click", () => {
    closeConfirm();
    pushToast("Workspace snapshot deleted", "bad");
  });
  confirmModal.addEventListener("click", (e) => {
    if (e.target === confirmModal) closeConfirm();
  });

  // Popover & Menu
  const popBox = document.getElementById("pg-popover-box");
  const menuBox = document.getElementById("pg-menu-box");
  document.getElementById("pg-popover-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    menuBox.classList.remove("open");
    popBox.classList.toggle("open");
  });
  document.getElementById("pg-menu-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    popBox.classList.remove("open");
    menuBox.classList.toggle("open");
  });
  menuBox.querySelectorAll(".menu-item").forEach((item) => {
    item.addEventListener("click", () => {
      menuBox.classList.remove("open");
      pushToast(item.dataset.menuAction, item.classList.contains("danger") ? "bad" : "good");
    });
  });

  // Progress controls
  function updateProgress(next) {
    state.progress = clamp(next, 0, 100);
    document.getElementById("prog-val").textContent = `${state.progress}%`;
    document.getElementById("pg-progress-fill").style.width = `${state.progress}%`;
    document.getElementById("pg-progress-bar").setAttribute("aria-valuenow", String(state.progress));
  }
  document.getElementById("prog-dec").addEventListener("click", () => updateProgress(state.progress - 10));
  document.getElementById("prog-inc").addEventListener("click", () => updateProgress(state.progress + 10));

  // Project Name live Field validation
  const projectInput = document.getElementById("pg-project-input");
  const projectWell = document.getElementById("pg-project-well");
  const projectError = document.getElementById("pg-project-error");
  function validateProject() {
    const invalid = projectInput.value.trim().length < 3;
    projectWell.classList.toggle("has-error", invalid);
    projectError.textContent = invalid ? "Project name must be at least 3 characters." : "";
  }
  projectInput.addEventListener("input", validateProject);
  document.getElementById("pg-project-clear").addEventListener("click", () => {
    projectInput.value = "";
    validateProject();
    projectInput.focus();
  });

  // Custom Glass Select
  const selectTrigger = document.getElementById("pg-select-trigger");
  const selectDropdown = document.getElementById("pg-select-dropdown");
  const selectLabel = document.getElementById("pg-select-label");
  selectTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = selectDropdown.classList.toggle("open");
    selectTrigger.setAttribute("aria-expanded", String(open));
  });
  selectDropdown.querySelectorAll(".select-option").forEach((opt) => {
    opt.addEventListener("click", () => {
      selectDropdown.querySelectorAll(".select-option").forEach((o) => {
        o.classList.remove("selected");
        o.lastElementChild.textContent = "";
      });
      opt.classList.add("selected");
      opt.lastElementChild.textContent = "✓";
      selectLabel.textContent = opt.firstElementChild.textContent;
      selectDropdown.classList.remove("open");
      selectTrigger.setAttribute("aria-expanded", "false");
      pushToast(`Region changed to ${opt.dataset.value}`, "neutral");
    });
  });

  // Motion RadioGroup
  document.querySelectorAll("[data-motion-val]").forEach((radio) => {
    radio.addEventListener("click", () => {
      state.motion = radio.dataset.motionVal;
      document.querySelectorAll("[data-motion-val]").forEach((r) => {
        const sel = r === radio;
        r.classList.toggle("selected", sel);
        r.setAttribute("aria-checked", String(sel));
      });
      applyTheme();
      pushToast(`Motion personality: ${state.motion}`, "neutral");
    });
  });

  // Checkbox & Switch
  const pgCheck = document.getElementById("pg-checkbox");
  pgCheck.addEventListener("click", () => {
    const next = pgCheck.getAttribute("aria-checked") !== "true";
    pgCheck.setAttribute("aria-checked", String(next));
    pgCheck.querySelector(".check-box").textContent = next ? "✓" : "";
  });

  const pgSwitch = document.getElementById("pg-switch");
  pgSwitch.addEventListener("click", () => {
    const next = pgSwitch.getAttribute("aria-checked") !== "true";
    pgSwitch.setAttribute("aria-checked", String(next));
    pushToast(next ? "Auto-save enabled" : "Auto-save paused", "neutral");
  });

  // Accordion
  document.querySelectorAll("#pg-accordion .acc-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".acc-item");
      const open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  // Close floating popups on outside click or Escape
  document.addEventListener("click", () => {
    popBox.classList.remove("open");
    menuBox.classList.remove("open");
    selectDropdown.classList.remove("open");
    selectTrigger.setAttribute("aria-expanded", "false");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeConfirm();
      popBox.classList.remove("open");
      menuBox.classList.remove("open");
      selectDropdown.classList.remove("open");
    }
  });

  /* ------------------------------------------------------------------------
     8. Tab B: Interactive Floating-Glass Desktop Shell
     ------------------------------------------------------------------------ */
  function setShellPanel(name) {
    state.shellPanel = name;
    document.querySelectorAll(".shell-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `panel-${name}`);
    });
    document.querySelectorAll("[data-shell-panel]").forEach((btn) => {
      const match = btn.dataset.shellPanel === name;
      if (btn.classList.contains("seg-pill")) btn.classList.toggle("active", match);
      if (btn.classList.contains("task-island")) btn.classList.toggle("active-island", match);
    });
  }

  document.querySelectorAll("[data-shell-panel]").forEach((btn) => {
    btn.addEventListener("click", () => setShellPanel(btn.dataset.shellPanel));
  });
  document.querySelectorAll("[data-island-toast]").forEach((btn) => {
    btn.addEventListener("click", () => pushToast(btn.dataset.islandToast, "neutral"));
  });

  // Live clock
  function updateClocks() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const t = `${hh}:${mm}`;
    const c1 = document.getElementById("shell-clock");
    const c2 = document.getElementById("island-clock");
    if (c1) c1.textContent = t;
    if (c2) c2.textContent = t;
  }
  updateClocks();
  setInterval(updateClocks, 15000);

  // Media Player
  const TRACKS = [
    { title: "Northern Lights", artist: "The Quiet Hours", dur: 214 },
    { title: "Porcelain Sky", artist: "Studio Lucent", dur: 196 },
    { title: "Evening Glass", artist: "Solis Quartet", dur: 242 },
  ];
  let trackIdx = 0;
  let playing = true;
  let elapsed = 83;
  const fmtSec = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function renderTrack() {
    const tr = TRACKS[trackIdx];
    document.getElementById("track-title").textContent = tr.title;
    document.getElementById("track-artist").textContent = tr.artist;
    const scrub = document.getElementById("media-scrubber");
    scrub.max = String(tr.dur);
    scrub.value = String(elapsed);
    document.getElementById("media-elapsed").textContent = fmtSec(elapsed);
    document.getElementById("media-total").textContent = fmtSec(tr.dur);
    document.getElementById("media-play-btn").textContent = playing ? "❚❚" : "▶";
  }
  document.getElementById("media-play-btn").addEventListener("click", () => {
    playing = !playing;
    renderTrack();
  });
  document.getElementById("media-prev").addEventListener("click", () => {
    trackIdx = (trackIdx - 1 + TRACKS.length) % TRACKS.length;
    elapsed = 12;
    renderTrack();
  });
  document.getElementById("media-next").addEventListener("click", () => {
    trackIdx = (trackIdx + 1) % TRACKS.length;
    elapsed = 0;
    renderTrack();
  });
  document.getElementById("media-scrubber").addEventListener("input", (e) => {
    elapsed = Number(e.target.value);
    document.getElementById("media-elapsed").textContent = fmtSec(elapsed);
  });
  renderTrack();

  // Focus Timer
  let timerSec = 0;
  let timerHandle = null;
  function startTimer(mins) {
    clearInterval(timerHandle);
    timerSec = mins * 60;
    const disp = document.getElementById("timer-display");
    const tick = () => {
      disp.textContent = `Focus · ${fmtSec(timerSec)} left`;
      if (timerSec <= 0) {
        clearInterval(timerHandle);
        disp.textContent = "Timer complete!";
        pushToast("Focus session finished!", "good");
      } else {
        timerSec--;
      }
    };
    tick();
    timerHandle = setInterval(tick, 1000);
    pushToast(`Started ${mins} min timer`, "good");
  }
  document.querySelectorAll("[data-timer-min]").forEach((b) => {
    b.addEventListener("click", () => startTimer(Number(b.dataset.timerMin)));
  });
  document.getElementById("timer-focus-btn").addEventListener("click", () => startTimer(25));

  // Hub Tabs (Stash / To do / Notifications)
  const hubData = {
    stash: [
      { id: "s1", icon: "🔑", title: "482 913", sub: "Code from Messages", time: "now" },
      { id: "s2", icon: "⧉", title: "Meet at the north entrance, 13:00", sub: "Pinned clip", time: "1 min" },
      { id: "s3", icon: "🔗", title: "github.com/Naza3/lucent-nsh", sub: "Repository URL", time: "8 min" },
    ],
    todo: [
      { id: "t1", icon: "○", title: "Verify Lucent glass contrast across 360° hues", sub: "Design system", time: "today" },
      { id: "t2", icon: "○", title: "Publish GitHub Pages interactive showcase", sub: "Release v0.1", time: "today" },
    ],
    notif: [
      { id: "n1", icon: "🔔", title: "Messages · 482 913", sub: "Verification code valid for 10 min", time: "now" },
      { id: "n2", icon: "✓", title: "Lucent CI · All 14 tests green", sub: "1,479 WCAG assertions passed", time: "4 min" },
    ],
  };

  function renderHubList() {
    const list = document.getElementById("hub-list");
    const items = hubData[state.hubTab];
    document.getElementById("todo-count").textContent = String(hubData.todo.length);
    list.innerHTML = items
      .map(
        (it) => `
      <div class="hub-item">
        <span class="hub-item-icon">${it.icon}</span>
        <div class="hub-item-text">
          <div class="hub-item-title">${escapeHtml(it.title)}</div>
          <div class="hub-item-sub">${escapeHtml(it.sub)}</div>
        </div>
        <span class="hub-item-time">${it.time}</span>
        <button type="button" class="clear-btn" data-dismiss-hub="${it.id}" aria-label="Dismiss">×</button>
      </div>`
      )
      .join("");
    list.querySelectorAll("[data-dismiss-hub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        hubData[state.hubTab] = hubData[state.hubTab].filter((x) => x.id !== btn.dataset.dismissHub);
        renderHubList();
      });
    });
  }
  document.querySelectorAll("[data-hub-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.hubTab = tab.dataset.hubTab;
      document.querySelectorAll("[data-hub-tab]").forEach((t) => t.classList.toggle("active", t === tab));
      renderHubList();
    });
  });
  renderHubList();

  // Week Calendar & Agenda
  const DAYS = [
    { d: "Mon", n: 11, dots: 0 },
    { d: "Tue", n: 12, dots: 1 },
    { d: "Wed", n: 13, dots: 0 },
    { d: "Thu", n: 14, dots: 3 },
    { d: "Fri", n: 15, dots: 1 },
    { d: "Sat", n: 16, dots: 1 },
    { d: "Sun", n: 17, dots: 0 },
  ];
  const agendaByDay = {
    12: [{ time: "10:00", title: "Token contrast audit", loc: "Remote" }],
    14: [
      { time: "16:30", title: "Design review", loc: "Small room" },
      { time: "19:00", title: "Dinner with Ola", loc: "Shibuya" },
    ],
    15: [{ time: "14:00", title: "NSH 0.12 release check", loc: "Studio" }],
    16: [{ time: "11:00", title: "Coffee & sketchbook", loc: "Aoyama" }],
  };

  function renderWeekAndAgenda() {
    const strip = document.getElementById("week-strip");
    strip.innerHTML = DAYS.map(
      (day) => `
      <button type="button" class="day-cell ${day.n === state.selectedDay ? "today" : ""}" data-day="${day.n}">
        <span class="day-name">${day.d}</span>
        <span class="day-num">${day.n}</span>
        <span class="day-dots">${"<span></span>".repeat(day.dots)}</span>
      </button>`
    ).join("");
    strip.querySelectorAll("[data-day]").forEach((b) => {
      b.addEventListener("click", () => {
        state.selectedDay = Number(b.dataset.day);
        renderWeekAndAgenda();
      });
    });

    const rows = agendaByDay[state.selectedDay] || [];
    const ag = document.getElementById("agenda-list");
    ag.innerHTML = rows.length
      ? rows
          .map(
            (r) => `
        <div class="agenda-row">
          <span class="agenda-time">${escapeHtml(r.time)}</span>
          <strong>${escapeHtml(r.title)}</strong>
          <span class="agenda-loc">${escapeHtml(r.loc || "")}</span>
        </div>`
          )
          .join("")
      : `<div style="font-size:12px;color:var(--faint);padding:4px 8px;">No events scheduled for May ${state.selectedDay}.</div>`;
  }
  renderWeekAndAgenda();

  document.getElementById("quick-add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("quick-add-input");
    const val = input.value.trim();
    if (!val) return;
    const m = val.match(/(\d{1,2}:\d{2})/);
    const time = m ? m[1] : "18:00";
    const title = val.replace(time, "").trim() || val;
    if (!agendaByDay[state.selectedDay]) agendaByDay[state.selectedDay] = [];
    agendaByDay[state.selectedDay].push({ time, title, loc: "Added" });
    input.value = "";
    renderWeekAndAgenda();
    pushToast(`Added "${title}" at ${time}`, "good");
  });

  // Quick Settings Tiles & Capsule Sliders
  document.querySelectorAll("[data-qs-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => btn.classList.toggle("active"));
  });
  document.querySelectorAll("[data-qs-action]").forEach((btn) => {
    btn.addEventListener("click", () => pushToast(btn.dataset.qsAction, "good"));
  });
  document.getElementById("qs-dark-sync").addEventListener("click", () => {
    state.mode = state.mode === "dark" ? "light" : "dark";
    applyTheme();
  });
  document.getElementById("qs-calm-sync").addEventListener("click", () => {
    state.motion = state.motion === "calm" ? "expressive" : "calm";
    document.querySelectorAll("[data-motion-val]").forEach((r) => {
      const sel = r.dataset.motionVal === state.motion;
      r.classList.toggle("selected", sel);
      r.setAttribute("aria-checked", String(sel));
    });
    applyTheme();
  });

  const bindPillSlider = (rangeId, fillId, valId) => {
    const r = document.getElementById(rangeId);
    const f = document.getElementById(fillId);
    const v = document.getElementById(valId);
    r.addEventListener("input", () => {
      f.style.width = `${r.value}%`;
      v.textContent = `${r.value}%`;
    });
  };
  bindPillSlider("qs-bright-range", "qs-bright-fill", "qs-bright-val");
  bindPillSlider("qs-vol-range", "qs-vol-fill", "qs-vol-val");

  // Start Launcher & Safe Recursive-Descent Arithmetic Evaluator (zero eval)
  const LAUNCHER_APPS = [
    { id: "explorer", name: "Explorer", bg: "linear-gradient(135deg,#f59e0b,#d97706)", glyph: "📁", running: true },
    { id: "terminal", name: "Terminal", bg: "linear-gradient(135deg,#334155,#0f172a)", glyph: ">_", running: true, active: true },
    { id: "notes", name: "Notes", bg: "linear-gradient(135deg,#38bdf8,#0284c7)", glyph: "✎", running: true },
    { id: "calc", name: "Calculator", bg: "linear-gradient(135deg,#6366f1,#4338ca)", glyph: "±" },
    { id: "paint", name: "Studio", bg: "linear-gradient(135deg,#ec4899,#be185d)", glyph: "◐" },
    { id: "browser", name: "Browser", bg: "linear-gradient(135deg,#06b6d4,#2563eb)", glyph: "◎", running: true },
    { id: "music", name: "Music", bg: "linear-gradient(135deg,#a855f7,#7e22ce)", glyph: "♪" },
    { id: "settings", name: "Settings", bg: "linear-gradient(135deg,#64748b,#334155)", glyph: "⚙" },
  ];

  function evaluateSafeMath(expr) {
    const clean = expr.replace(/\s+/g, "");
    if (!clean || !/^[0-9+\-*/().]+$/.test(clean) || !/[+\-*/]/.test(clean)) return null;
    let pos = 0;
    const peek = () => clean[pos];
    const parseExpr = () => {
      let val = parseTerm();
      while (peek() === "+" || peek() === "-") {
        const op = clean[pos++];
        const r = parseTerm();
        val = op === "+" ? val + r : val - r;
      }
      return val;
    };
    const parseTerm = () => {
      let val = parseFactor();
      while (peek() === "*" || peek() === "/") {
        const op = clean[pos++];
        const r = parseFactor();
        if (op === "/" && r === 0) throw new Error("div0");
        val = op === "*" ? val * r : val / r;
      }
      return val;
    };
    const parseFactor = () => {
      if (peek() === "(") {
        pos++;
        const v = parseExpr();
        if (clean[pos++] !== ")") throw new Error("paren");
        return v;
      }
      let neg = false;
      if (peek() === "-") {
        neg = true;
        pos++;
      }
      const start = pos;
      while (pos < clean.length && /[0-9.]/.test(clean[pos])) pos++;
      if (pos === start) throw new Error("num");
      const n = Number(clean.slice(start, pos));
      if (!Number.isFinite(n)) throw new Error("nan");
      return neg ? -n : n;
    };
    try {
      const res = parseExpr();
      if (pos !== clean.length || !Number.isFinite(res)) return null;
      return Number.isInteger(res) ? String(res) : Number(res.toFixed(4)).toString();
    } catch {
      return null;
    }
  }

  function renderStartApps(query = "") {
    const q = query.trim();
    const mathRes = evaluateSafeMath(q);
    const banner = document.getElementById("start-calc-banner");
    banner.classList.toggle("visible", mathRes !== null);
    if (mathRes !== null) {
      document.getElementById("start-calc-expr").textContent = `${q} =`;
      document.getElementById("start-calc-res").textContent = mathRes;
    }

    const filtered = LAUNCHER_APPS.filter((a) => a.name.toLowerCase().includes(q.toLowerCase()));
    const grid = document.getElementById("start-app-grid");
    grid.innerHTML = filtered
      .map(
        (a) => `
      <button type="button" class="app-tile tactile" data-launch="${a.name}">
        <span class="fluent-icon" style="background:${a.bg};">${a.glyph}</span>
        <span>${a.name}</span>
      </button>`
      )
      .join("");
    grid.querySelectorAll("[data-launch]").forEach((btn) => {
      btn.addEventListener("click", () => pushToast(`Launched ${btn.dataset.launch}`, "good"));
    });
  }
  document.getElementById("start-search").addEventListener("input", (e) => renderStartApps(e.target.value));
  renderStartApps();

  // Dock Bar with macOS proximity magnification
  const dockEl = document.getElementById("shell-dock");
  dockEl.innerHTML =
    `<button type="button" class="dock-app tactile" style="background:var(--primary);color:var(--primary-fg);" data-shell-dock="start" title="Start Menu">❖</button>` +
    LAUNCHER_APPS.slice(0, 6)
      .map(
        (a) => `
      <button type="button" class="dock-app ${a.running ? "running" : ""} ${a.active ? "active-app" : ""}" style="background:${a.bg};" data-dock-name="${a.name}" title="${a.name}">${a.glyph}</button>`
      )
      .join("");
  const dockBtns = Array.from(dockEl.querySelectorAll(".dock-app"));
  dockBtns.forEach((btn, idx) => {
    btn.addEventListener("mouseenter", () => {
      if (state.motion === "calm") return;
      dockBtns.forEach((other, j) => {
        const d = Math.abs(idx - j);
        const s = d === 0 ? 1.28 : d === 1 ? 1.12 : 1;
        const y = d === 0 ? -4 : d === 1 ? -1.5 : 0;
        other.style.transform = `translateY(${y}px) scale(${s})`;
      });
    });
    btn.addEventListener("click", () => {
      if (btn.dataset.shellDock === "start") {
        setShellPanel("start");
      } else {
        pushToast(`Focused ${btn.dataset.dockName}`, "good");
      }
    });
  });
  dockEl.addEventListener("mouseleave", () => {
    dockBtns.forEach((b) => {
      b.style.transform = "";
    });
  });

  // Clipboard Split
  const CLIP_ITEMS = [
    { id: "c1", label: "nsh add github:Naza3/lucent-nsh", type: "TEXT", time: "NOW", kept: true },
    { id: "c2", label: "482 913", type: "OTP CODE", time: "1 MIN", kept: true },
    { id: "c3", label: "rgba(137, 117, 238, 0.22)", type: "COLOR", time: "4 MIN", kept: false },
    { id: "c4", label: "https://naza3.github.io/lucent-nsh/", type: "LINK", time: "9 MIN", kept: false },
  ];
  let activeClipId = "c1";

  function renderClipboard(query = "") {
    const filtered = CLIP_ITEMS.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));
    const list = document.getElementById("clip-list");
    if (!filtered.some((c) => c.id === activeClipId) && filtered[0]) activeClipId = filtered[0].id;
    const current = filtered.find((c) => c.id === activeClipId) || CLIP_ITEMS[0];

    list.innerHTML = filtered
      .map(
        (c) => `
      <button type="button" class="clip-row ${c.id === activeClipId ? "selected" : ""}" data-clip-id="${c.id}">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;">${escapeHtml(c.label)}</span>
        <span style="font-size:11px;color:var(--faint);flex-shrink:0;">${c.kept ? "📌 " : ""}${c.time}</span>
      </button>`
      )
      .join("");
    list.querySelectorAll("[data-clip-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeClipId = btn.dataset.clipId;
        renderClipboard(document.getElementById("clip-search").value);
      });
    });

    document.getElementById("clip-preview-meta").textContent = `${current.type} · ${current.time} ${current.kept ? "· KEPT" : ""}`;
    document.getElementById("clip-preview-content").textContent = current.label;
    document.getElementById("clip-count-label").textContent = `${filtered.length} items`;
  }
  document.getElementById("clip-search").addEventListener("input", (e) => renderClipboard(e.target.value));
  document.getElementById("clip-paste-btn").addEventListener("click", () => {
    const c = CLIP_ITEMS.find((x) => x.id === activeClipId);
    if (c) copyText(c.label, `Pasted: ${c.label}`);
  });
  document.getElementById("clip-keep-btn").addEventListener("click", () => {
    const c = CLIP_ITEMS.find((x) => x.id === activeClipId);
    if (c) {
      c.kept = !c.kept;
      renderClipboard(document.getElementById("clip-search").value);
      pushToast(c.kept ? "Pinned to Kept items" : "Removed from Kept items", "neutral");
    }
  });
  renderClipboard();

  /* ------------------------------------------------------------------------
     9. Interactive 4-Tier Cross-Platform Glass Matrix
     ------------------------------------------------------------------------ */
  const MATRIX_DATA = [
    {
      id: "macos26",
      label: "macOS 26+ / iOS 26+",
      tier: "liquid",
      renderer: "Apple Liquid Glass",
      note: "Uses transparent background with glassTintColor and explicitly omits legacy macos.backdrop so Apple's real-time refractive glass shader composites cleanly.",
      spec: (p) => `{
  tier: "liquid",
  style: {
    backgroundColor: "transparent",
    glassEffect: { style: "regular", interactive: true },
    glassTintColor: "${p.glassTop}",
    borderRadius: 24,
    borderCurve: "continuous",
    boxShadow: "0 18px 46px rgba(0,0,0,0.44)"
  },
  macos: undefined // never stack NSVisualEffectView over Liquid Glass
}`,
    },
    {
      id: "win11",
      label: "Windows 11 (22000+)",
      tier: "host-blur",
      renderer: "Win11 HostBackdropBrush",
      note: "Floating islands use per-view HostBackdropBrush Acrylic; transient popovers & menus automatically switch to near-opaque (0.95) to eliminate WinUI partial-repaint blur ghosting.",
      spec: (p) => `{
  tier: "host-blur",
  style: {
    backgroundColor: "${p.glassTop}",
    borderWidth: 1,
    borderColor: "${p.rimBorder}",
    borderRadius: 24
  },
  windows: {
    backdrop: { material: "blur" } // popover role uses 0.95 opaque
  }
}`,
    },
    {
      id: "macos14",
      label: "macOS 14–15",
      tier: "host-blur",
      renderer: "NSVisualEffectView",
      note: "Automatically selects behindWindow HUD/popover vibrancy on floating windows and GPU backdropFilter inside normal app windows to prevent nested double-blur.",
      spec: (p) => `{
  tier: "host-blur",
  style: {
    backgroundColor: "${p.glassTop}",
    borderRadius: 24,
    borderCurve: "continuous"
  },
  macos: {
    backdrop: { material: "hudWindow", blending: "behindWindow" }
  }
}`,
    },
    {
      id: "android13",
      label: "Android 13+ (API 33+)",
      tier: "liquid",
      renderer: "Refractive RenderEffect",
      note: "Enables RenderEffect glass refraction and native Android press ripple while keeping continuous animations capped at 24–30 Hz for battery efficiency.",
      spec: (p) => `{
  tier: "liquid",
  style: {
    backgroundColor: "${p.glassTop}",
    backdropFilter: "blur(32px) saturate(1.5)",
    borderRadius: 24
  },
  android: {
    ripple: { color: "${p.ripple}" }
  }
}`,
    },
    {
      id: "opaque",
      label: "Linux / High Contrast",
      tier: "opaque",
      renderer: "WCAG Hue-Tinted Solid",
      note: "Gracefully degrades to crisp hue-tinted solid or high-contrast 1.5px bordered surfaces when OS compositor blur is unavailable or contrast mode is active.",
      spec: (p) => `{
  tier: "opaque",
  style: {
    backgroundColor: "${p.bg}",
    borderWidth: 1.5,
    borderColor: "${p.rimBorder}",
    borderRadius: 24
  }
}`,
    },
  ];

  function renderMatrixTabs() {
    const tabs = document.getElementById("matrix-tabs");
    tabs.innerHTML = MATRIX_DATA.map(
      (m) => `<button type="button" role="tab" class="hue-chip tactile ${m.id === state.matrixPlatform ? "active" : ""}" data-mat="${m.id}">${m.label}</button>`
    ).join("");
    tabs.querySelectorAll("[data-mat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.matrixPlatform = btn.dataset.mat;
        renderMatrixTabs();
        renderMatrixContent();
      });
    });
  }

  function renderMatrixContent() {
    const item = MATRIX_DATA.find((m) => m.id === state.matrixPlatform) || MATRIX_DATA[0];
    const pal = derivePalette(state.hue, state.mode, state.surface);
    const preview = document.getElementById("matrix-preview");
    preview.innerHTML = `
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <strong style="font-size:16px;">${item.renderer}</strong>
          <span class="badge ${item.tier === "liquid" ? "badge-accent" : item.tier === "host-blur" ? "badge-good" : ""}">${item.tier}</span>
        </div>
        <p style="margin:0;color:var(--muted);font-size:13.5px;line-height:1.6;">${item.note}</p>
      </div>
      <div style="padding:14px;border-radius:14px;border:1px solid var(--rim-border);background:${
        item.tier === "opaque" ? "var(--bg)" : "linear-gradient(180deg, var(--glass-top), var(--glass-bot))"
      };backdrop-filter:${item.tier === "opaque" ? "none" : "var(--blur-val)"};">
        <div style="font-size:12px;font-weight:700;margin-bottom:4px;">&lt;GlassSurface surfaceRole="floating" /&gt;</div>
        <div style="font-size:12px;color:var(--muted);">Target: ${item.label} · Primary ${pal.primary} (${pal.ratio.toFixed(2)}:1)</div>
      </div>`;
    document.getElementById("matrix-tier-badge").textContent = item.tier;
    document.getElementById("matrix-spec-code").textContent = item.spec(pal);
  }
  renderMatrixTabs();

  /* ------------------------------------------------------------------------
     10. 40+ Component Catalog Explorer
     ------------------------------------------------------------------------ */
  const CATALOG = [
    { name: "Button / IconButton", cat: "ui", desc: "Tactile spring buttons (primary, soft, outline, ghost, danger) with IconSource & pointer ripple.", imp: 'import { Button, IconButton } from "lucent-nsh/ui"' },
    { name: "Field / Input / Textarea", cat: "ui", desc: "Accessible form field wrapper with required asterisk, live error state, clearable well input, and multiline textarea.", imp: 'import { Field, Input, Textarea } from "lucent-nsh/ui"' },
    { name: "Select / Combobox", cat: "ui", desc: "Built-in glass trigger with chevron, desktop popover / mobile bottom-sheet adaptive list, and filterable combobox.", imp: 'import { Select, Combobox } from "lucent-nsh/ui"' },
    { name: "RadioGroup / Checkbox / Switch", cat: "ui", desc: "Accessible selection controls wrapping nsh/base with WCAG active fills and adaptive touch hitSlop.", imp: 'import { RadioGroup, Checkbox, Switch } from "lucent-nsh/ui"' },
    { name: "Card Family", cat: "ui", desc: "Composable Card, CardHeader, CardTitle, CardDescription, CardContent, and CardFooter surfaces.", imp: 'import { Card, CardHeader, CardContent } from "lucent-nsh/ui"' },
    { name: "Alert / Progress / Spinner / Skeleton", cat: "ui", desc: "Accent-bar alerts, 0–100 progress bar, and battery-capped 24–30 Hz loading indicators.", imp: 'import { Alert, Progress, Spinner, Skeleton } from "lucent-nsh/ui"' },
    { name: "ToastHost & createToastController", cat: "ui", desc: "Imperative queued toast stack with frosted glass capsule chrome and Escape/swipe dismissal.", imp: 'import { ToastHost, createToastController } from "lucent-nsh/ui"' },
    { name: "Accordion / Collapsible", cat: "ui", desc: "Spring-animated disclosure sections with keyboard support and chevron rotation.", imp: 'import { Accordion, Collapsible } from "lucent-nsh/ui"' },
    { name: "Table", cat: "ui", desc: "Clean hairline data table wrapping nsh/base Table primitives with custom cell renderers.", imp: 'import { Table } from "lucent-nsh/ui"' },
    { name: "Dialog / ConfirmDialog / showNativeAlert", cat: "ui", desc: "Flex-centered modal dialogs with backdrop scrim, Escape handling, and OS-native alert helper.", imp: 'import { ConfirmDialog, showNativeAlert } from "lucent-nsh/ui"' },
    { name: "Popover / Menu / ContextMenu / HoverCard", cat: "ui", desc: "Windows near-opaque ghost-free popovers, dropdown menus, right-click menus, and hover previews.", imp: 'import { Popover, Menu, ContextMenu, HoverCard } from "lucent-nsh/ui"' },
    { name: "Sheet / Tooltip / SegmentedControl", cat: "ui", desc: "Adaptive edge sheets, concise tooltips, sliding pill segmented controls, Badge, Avatar, and Kbd.", imp: 'import { Sheet, Tooltip, SegmentedControl } from "lucent-nsh/ui"' },
    { name: "WeekCalendar / AgendaRow / ListItem", cat: "ui", desc: "Monday-start compact week calendar with event dots, accent-bar agenda rows, and dense list items.", imp: 'import { WeekCalendar, AgendaRow, ListItem } from "lucent-nsh/ui"' },
    { name: "LucentProvider & useLucent", cat: "core", desc: "Root reactive context managing seedHue, Dark/Light/System mode, surface tiers, and motion presets.", imp: 'import { LucentProvider, useLucent } from "lucent-nsh/core"' },
    { name: "GlassSurface & ContextTintCard", cat: "core", desc: "4-tier hardware glass primitive with 1px top-lit specular rim, continuous squircle corners, and album-tint cards.", imp: 'import { GlassSurface, ContextTintCard } from "lucent-nsh/core"' },
    { name: "LucentWindow & BackdropWallpaper", cat: "core", desc: "First-frame transparent desktop window wrapper (normal/floating/overlay) and multi-orb gradient backdrop.", imp: 'import { LucentWindow, BackdropWallpaper } from "lucent-nsh/core"' },
    { name: "Tactile & IconSource (LucentIcon)", cat: "core", desc: "Spring press scale, radial glow ripple, 40+ built-in icons, Fluent app tiles, and external SVG/JSX IconSource.", imp: 'import { Tactile, LucentIcon, svgDataUri } from "lucent-nsh/core"' },
    { name: "IslandBar & GlassIsland", cat: "shell", desc: "Centered row of independent 44pt floating glass taskbar capsules with hover lift.", imp: 'import { IslandBar, GlassIsland } from "lucent-nsh/shell"' },
    { name: "DynamicPill (Trigger + Panel)", cat: "shell", desc: "Native NSH sharedBounds capsule-to-panel morphing (Dynamic Island) with zero layout stretch.", imp: 'import { DynamicPillTrigger, DynamicPillPanel } from "lucent-nsh/shell"' },
    { name: "DockBar", cat: "shell", desc: "App launcher dock with running indicators and pointer-proximity wave magnification.", imp: 'import { DockBar } from "lucent-nsh/shell"' },
    { name: "QuickTile & PillSlider", cat: "shell", desc: "2×2 and compact quick-setting toggles plus 38pt embedded-icon thick capsule sliders.", imp: 'import { QuickTile, PillSlider } from "lucent-nsh/shell"' },
    { name: "TelemetryRing / Sparkline / Heatmap", cat: "shell", desc: "2D Canvas hardware telemetry rings, live line waveforms, and 7-day activity heat strips.", imp: 'import { TelemetryRing, Sparkline, ActivityHeatmap } from "lucent-nsh/shell"' },
    { name: "MediaCard & KeycapBar", cat: "shell", desc: "Album-tinted audio player card with seek scrubber and keyboard shortcut legend bar.", imp: 'import { MediaCard, KeycapBar } from "lucent-nsh/shell"' },
    { name: "deriveLucentPalette & buildNshThemeJson", cat: "theme", desc: "Pure TypeScript 360° WCAG contrast solver, hue extractor, and Tailwind theme.json generator.", imp: 'import { deriveLucentPalette, buildNshThemeJson } from "lucent-nsh/theme"' },
    { name: "HomeHub / QuickSettings / Launcher / Clipboard", cat: "recipes", desc: "Four complete production-ready desktop shell panels composed directly from Lucent primitives.", imp: 'import { HomeHub, QuickSettingsPanel } from "lucent-nsh/recipes"' },
  ];

  function renderCatalog() {
    const grid = document.getElementById("catalog-grid");
    const q = state.catalogQuery.trim().toLowerCase();
    const list = CATALOG.filter(
      (c) =>
        (state.catalogCat === "all" || c.cat === state.catalogCat) &&
        (!q || c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.imp.toLowerCase().includes(q))
    );
    grid.innerHTML = list
      .map(
        (c) => `
      <article class="cat-card">
        <div>
          <div class="cat-head">
            <span class="cat-name">${escapeHtml(c.name)}</span>
            <span class="badge ${c.cat === "ui" ? "badge-accent" : c.cat === "core" ? "badge-good" : ""}">${c.cat}</span>
          </div>
          <p class="cat-desc" style="margin-top:6px;">${escapeHtml(c.desc)}</p>
        </div>
        <button type="button" class="cat-import tactile" data-copy-imp='${escapeHtml(c.imp)}' title="Click to copy import">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(c.imp)}</span>
          <span style="flex-shrink:0;">⧉</span>
        </button>
      </article>`
      )
      .join("");
    grid.querySelectorAll("[data-copy-imp]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.copyImp, "Import statement copied"));
    });
  }

  document.querySelectorAll("#catalog-filters [data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.catalogCat = btn.dataset.cat;
      document.querySelectorAll("#catalog-filters [data-cat]").forEach((b) => b.classList.toggle("active", b === btn));
      renderCatalog();
    });
  });
  document.getElementById("catalog-search").addEventListener("input", (e) => {
    state.catalogQuery = e.target.value;
    renderCatalog();
  });
  renderCatalog();

  /* Initial render */
  applyTheme();
  applyLang();
})();
