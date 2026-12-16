/*!
 * AiAon Exam Arena — Interactive Spotlight Onboarding Tour (V1.0)
 * Shared Zero-Dependency Game-Style Coachmark Engine for all 9 AiAon Exam Arenas.
 * Supports:
 *   - 'new' tour (First-time / post-login 4-step menu spotlight)
 *   - 'pro' tour (Post-PRO upgrade 3-step unlocked-perks spotlight)
 *   - Manual replay anytime via AiAonSpotlightTour.start('new', { force: true })
 */
(function (global) {
  "use strict";

  let cfg = null;
  let activeMode = null;
  let activeSteps = [];
  let currentIdx = 0;
  let isOpen = false;
  let rootEl = null;
  let backdropEl = null;
  let ringEl = null;
  let cardEl = null;
  let styleInjected = false;
  let repositionRaf = null;

  function storageKey(mode) {
    const slug = (cfg && cfg.slug) || "arena";
    const ver = (cfg && cfg.version) || "v1";
    return slug + "_spotlight_tour_" + mode + "_" + ver;
  }

  function hasSeen(mode) {
    try {
      return global.localStorage.getItem(storageKey(mode)) === "1";
    } catch (_) {
      return false;
    }
  }

  function markSeen(mode) {
    try {
      global.localStorage.setItem(storageKey(mode), "1");
    } catch (_) {
      // ignore private browsing errors
    }
  }

  function injectStyles(accentHex, accentDarkHex) {
    if (styleInjected) return;
    styleInjected = true;
    const style = document.createElement("style");
    style.id = "aiaon-spotlight-tour-styles";
    style.textContent = `
      .aiaon-tour-root {
        position: fixed;
        inset: 0;
        z-index: 9990;
        pointer-events: auto;
        font-family: 'Prompt', system-ui, -apple-system, sans-serif;
      }
      .aiaon-tour-backdrop {
        position: fixed;
        inset: 0;
        background: transparent;
        z-index: 9991;
      }
      .aiaon-tour-ring {
        position: fixed;
        z-index: 9992;
        border-radius: 20px;
        border: 3px solid ${accentHex};
        box-shadow: 0 0 0 9999px rgba(15, 23, 42, 0.72), 0 0 0 6px rgba(245, 158, 11, 0.35), 0 18px 40px rgba(15, 23, 42, 0.35);
        pointer-events: none;
        transition: top 0.28s cubic-bezier(.22,1,.36,1), left 0.28s cubic-bezier(.22,1,.36,1), width 0.28s cubic-bezier(.22,1,.36,1), height 0.28s cubic-bezier(.22,1,.36,1);
      }
      .aiaon-tour-card {
        position: fixed;
        z-index: 9995;
        width: min(356px, calc(100vw - 24px));
        background: #FFFDF7;
        color: #0F172A;
        border: 2px solid ${accentHex};
        border-radius: 22px;
        padding: 16px;
        box-shadow: 0 22px 50px rgba(15, 23, 42, 0.32);
        transition: top 0.26s cubic-bezier(.22,1,.36,1), left 0.26s cubic-bezier(.22,1,.36,1), opacity 0.2s ease;
      }
      .aiaon-tour-head {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 10px;
      }
      .aiaon-tour-avatar {
        width: 44px;
        height: 44px;
        border-radius: 14px;
        border: 2px solid #F59E0B;
        background: #FFFFFF;
        object-fit: cover;
        flex-shrink: 0;
      }
      .aiaon-tour-meta {
        min-width: 0;
        flex: 1;
      }
      .aiaon-tour-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        font-weight: 800;
        color: ${accentHex};
        background: #EEF2FF;
        border: 1px solid #C7D2FE;
        padding: 2px 9px;
        border-radius: 999px;
        margin-bottom: 3px;
      }
      .aiaon-tour-title {
        font-size: 15px;
        font-weight: 800;
        line-height: 1.3;
        color: #0F172A;
        margin: 0;
      }
      .aiaon-tour-desc {
        font-size: 13px;
        line-height: 1.55;
        color: #334155;
        margin: 0 0 14px 0;
      }
      .aiaon-tour-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .aiaon-tour-dots {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .aiaon-tour-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: #CBD5E1;
        transition: width 0.2s ease, background 0.2s ease;
      }
      .aiaon-tour-dot.active {
        width: 20px;
        background: ${accentHex};
      }
      .aiaon-tour-actions {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .aiaon-tour-btn {
        min-height: 38px;
        padding: 0 12px;
        border-radius: 12px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid transparent;
        transition: transform 0.12s ease, filter 0.15s ease;
      }
      .aiaon-tour-btn:active {
        transform: scale(0.97);
      }
      .aiaon-tour-btn-skip {
        background: transparent;
        color: #64748B;
      }
      .aiaon-tour-btn-skip:hover {
        color: #0F172A;
      }
      .aiaon-tour-btn-back {
        background: #F1F5F9;
        color: #334155;
        border-color: #CBD5E1;
      }
      .aiaon-tour-btn-next {
        background: linear-gradient(135deg, ${accentHex} 0%, ${accentDarkHex} 100%);
        color: #FFFFFF;
        padding: 0 16px;
        box-shadow: 0 6px 14px rgba(15, 23, 42, 0.2);
      }
      .aiaon-tour-btn-next:hover {
        filter: brightness(1.08);
      }
    `;
    document.head.appendChild(style);
  }

  function isElementVisible(el) {
    if (!el) return false;
    const style = global.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function resolveSteps(rawSteps) {
    if (!Array.isArray(rawSteps)) return [];
    const resolved = [];
    for (let i = 0; i < rawSteps.length; i++) {
      const s = rawSteps[i];
      if (!s || !s.selector) continue;
      const el = document.querySelector(s.selector);
      if (el && isElementVisible(el)) {
        resolved.push(s);
      }
    }
    return resolved;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function positionSpotlight() {
    if (!isOpen || !ringEl || !cardEl) return;
    const step = activeSteps[currentIdx];
    if (!step) return;
    const target = document.querySelector(step.selector);
    if (!target) return;

    const pad = 6;
    const rect = target.getBoundingClientRect();
    const vw = global.innerWidth;
    const vh = global.innerHeight;

    const ringTop = clamp(rect.top - pad, 4, vh - 24);
    const ringLeft = clamp(rect.left - pad, 4, vw - 24);
    const ringW = Math.min(vw - 8, rect.width + pad * 2);
    const ringH = Math.min(vh - 8, rect.height + pad * 2);

    ringEl.style.top = ringTop + "px";
    ringEl.style.left = ringLeft + "px";
    ringEl.style.width = ringW + "px";
    ringEl.style.height = ringH + "px";

    // Measure card after render
    const cardRect = cardEl.getBoundingClientRect();
    const cardW = cardRect.width || Math.min(356, vw - 24);
    const cardH = cardRect.height || 185;
    const gap = 14;

    const spaceBelow = vh - (ringTop + ringH);
    const spaceAbove = ringTop;
    let cardTop;
    if (spaceBelow >= cardH + gap + 10) {
      cardTop = ringTop + ringH + gap;
    } else if (spaceAbove >= cardH + gap + 10) {
      cardTop = ringTop - cardH - gap;
    } else {
      cardTop = clamp(vh - cardH - 14, 12, vh - cardH - 12);
    }

    const idealLeft = ringLeft + ringW / 2 - cardW / 2;
    const cardLeft = clamp(idealLeft, 12, vw - cardW - 12);

    cardEl.style.top = cardTop + "px";
    cardEl.style.left = cardLeft + "px";
  }

  function scheduleReposition() {
    if (repositionRaf) global.cancelAnimationFrame(repositionRaf);
    repositionRaf = global.requestAnimationFrame(positionSpotlight);
  }

  function renderCurrentStep() {
    const step = activeSteps[currentIdx];
    if (!step || !cardEl) {
      closeTour(true);
      return;
    }

    if (typeof step.beforeShow === "function") {
      try {
        step.beforeShow();
      } catch (_) {}
    }

    const target = document.querySelector(step.selector);
    if (!target) {
      closeTour(true);
      return;
    }

    try {
      const isFixedTarget = Boolean(target.closest && target.closest("nav, [class*='fixed']"));
      if (!isFixedTarget) {
        target.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      }
    } catch (_) {}

    const total = activeSteps.length;
    const isLast = currentIdx === total - 1;
    const mascotName = (cfg && cfg.mascotName) || "ติวเตอร์ AI";
    const mascotAvatar = (cfg && cfg.mascotAvatar) || "assets/cat-tutor.webp";
    const modeBadge = activeMode === "pro" ? "👑 ปลดล็อก PRO" : "🔦 แนะนำเมนู";

    const dotsHtml = activeSteps
      .map(function (_, i) {
        return '<span class="aiaon-tour-dot' + (i === currentIdx ? " active" : "") + '"></span>';
      })
      .join("");

    cardEl.innerHTML =
      '<div class="aiaon-tour-head">' +
        '<img class="aiaon-tour-avatar" src="' + mascotAvatar + '" alt="' + mascotName + '" width="44" height="44">' +
        '<div class="aiaon-tour-meta">' +
          '<div class="aiaon-tour-pill">' + modeBadge + " • " + (currentIdx + 1) + "/" + total + " • " + mascotName + "</div>" +
          '<h4 class="aiaon-tour-title">' + step.title + "</h4>" +
        "</div>" +
      "</div>" +
      '<p class="aiaon-tour-desc">' + step.description + "</p>" +
      '<div class="aiaon-tour-foot">' +
        '<div class="aiaon-tour-dots">' + dotsHtml + "</div>" +
        '<div class="aiaon-tour-actions">' +
          '<button type="button" data-tour-action="skip" class="aiaon-tour-btn aiaon-tour-btn-skip">ข้าม</button>' +
          (currentIdx > 0
            ? '<button type="button" data-tour-action="back" class="aiaon-tour-btn aiaon-tour-btn-back">ย้อน</button>'
            : "") +
          '<button type="button" data-tour-action="next" class="aiaon-tour-btn aiaon-tour-btn-next">' +
            (isLast ? "เริ่มลุยเลย! 🚀" : "ถัดไป →") +
          "</button>" +
        "</div>" +
      "</div>";

    positionSpotlight();
    global.setTimeout(positionSpotlight, 240);
    global.setTimeout(positionSpotlight, 480);
  }

  function handleCardClick(e) {
    const btn = e.target && e.target.closest ? e.target.closest("[data-tour-action]") : null;
    if (!btn) return;
    const act = btn.getAttribute("data-tour-action");
    if (act === "skip") {
      closeTour(true);
    } else if (act === "back") {
      if (currentIdx > 0) {
        currentIdx -= 1;
        renderCurrentStep();
      }
    } else if (act === "next") {
      if (currentIdx < activeSteps.length - 1) {
        currentIdx += 1;
        renderCurrentStep();
      } else {
        closeTour(true);
      }
    }
  }

  function handleKeyDown(e) {
    if (!isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeTour(true);
    } else if (e.key === "ArrowRight" || e.key === "Enter") {
      e.preventDefault();
      if (currentIdx < activeSteps.length - 1) {
        currentIdx += 1;
        renderCurrentStep();
      } else {
        closeTour(true);
      }
    } else if (e.key === "ArrowLeft" && currentIdx > 0) {
      e.preventDefault();
      currentIdx -= 1;
      renderCurrentStep();
    }
  }

  function closeTour(persist) {
    if (persist && activeMode) {
      markSeen(activeMode);
    }
    isOpen = false;
    activeMode = null;
    activeSteps = [];
    currentIdx = 0;
    global.removeEventListener("resize", scheduleReposition);
    global.removeEventListener("scroll", scheduleReposition, true);
    global.removeEventListener("keydown", handleKeyDown);
    if (rootEl && rootEl.parentNode) {
      rootEl.parentNode.removeChild(rootEl);
    }
    rootEl = null;
    backdropEl = null;
    ringEl = null;
    cardEl = null;
  }

  function init(config) {
    cfg = config || {};
    injectStyles(cfg.accentHex || "#312E81", cfg.accentDarkHex || "#1E1B4B");
  }

  function start(mode, options) {
    if (!cfg) return false;
    const tourMode = mode === "pro" ? "pro" : "new";
    const opts = options || {};
    if (!opts.force && hasSeen(tourMode)) return false;

    if (typeof cfg.ensureLobby === "function") {
      try {
        cfg.ensureLobby();
      } catch (_) {}
    }

    const rawSteps = tourMode === "pro" ? cfg.proSteps : cfg.newUserSteps;
    const resolved = resolveSteps(rawSteps);
    if (resolved.length === 0) return false;

    if (isOpen) closeTour(false);

    activeMode = tourMode;
    activeSteps = resolved;
    currentIdx = 0;
    isOpen = true;

    rootEl = document.createElement("div");
    rootEl.className = "aiaon-tour-root";
    rootEl.setAttribute("role", "dialog");
    rootEl.setAttribute("aria-modal", "true");
    rootEl.setAttribute("aria-label", "ทัวร์แนะนำเมนูสนามซ้อมสอบ");

    backdropEl = document.createElement("div");
    backdropEl.className = "aiaon-tour-backdrop";
    backdropEl.addEventListener("click", function () {
      closeTour(true);
    });

    ringEl = document.createElement("div");
    ringEl.className = "aiaon-tour-ring";

    cardEl = document.createElement("div");
    cardEl.className = "aiaon-tour-card";
    cardEl.addEventListener("click", handleCardClick);

    rootEl.appendChild(backdropEl);
    rootEl.appendChild(ringEl);
    rootEl.appendChild(cardEl);
    document.body.appendChild(rootEl);

    global.addEventListener("resize", scheduleReposition);
    global.addEventListener("scroll", scheduleReposition, true);
    global.addEventListener("keydown", handleKeyDown);

    renderCurrentStep();
    return true;
  }

  function reset() {
    try {
      global.localStorage.removeItem(storageKey("new"));
      global.localStorage.removeItem(storageKey("pro"));
    } catch (_) {}
  }

  global.AiAonSpotlightTour = {
    init: init,
    start: start,
    close: function () {
      closeTour(true);
    },
    hasSeen: hasSeen,
    markSeen: markSeen,
    reset: reset,
  };
})(window);
