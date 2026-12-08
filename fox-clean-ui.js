/**
 * FOX Clean Enterprise UI Runtime (v4.4 — Zero-Lag Theme Switch + Targeted Observer)
 * - Maps emojis to crisp Lucide 1.5px outline icons (never leaves any button empty)
 * - Instant 0ms Dark/Light theme switching (freezes CSS transitions for 1 frame, zero SVG rebuild!)
 * - Debounced MutationObserver scanning ONLY newly added nodes (zero main-thread jank)
 */
(function () {
  'use strict';

  const EMOJI_TO_LUCIDE = {
    '➕': 'plus', '✚': 'plus', '➖': 'minus',
    '🗑️': 'trash-2', '🗑': 'trash-2',
    '✏️': 'pencil', '✏': 'pencil', '📝': 'pencil',
    '🖨️': 'printer', '🖨': 'printer',
    '❌': 'x', '✖️': 'x', '✖': 'x', '❎': 'x',
    '✅': 'check', '✔️': 'check', '✔': 'check', '☑️': 'check-square',
    '🔍': 'search', '🔎': 'search',
    '🔄': 'refresh-cw', '🔁': 'refresh-cw', '♻️': 'refresh-cw',
    '👁️': 'eye', '👁': 'eye', '💾': 'save',
    '⚙️': 'settings', '⚙': 'settings', '🛠️': 'wrench', '🔧': 'wrench',
    '🛒': 'shopping-cart', '🛍️': 'shopping-bag',
    '📦': 'package', '🗃️': 'archive', '📁': 'folder', '📂': 'folder-open',
    '👥': 'users', '👤': 'user', '🤝': 'handshake', '👨‍🏫': 'graduation-cap',
    '💰': 'wallet', '💵': 'banknote', '💸': 'banknote', '💳': 'credit-card', '🏦': 'landmark',
    '📊': 'bar-chart-3', '📈': 'trending-up', '📉': 'trending-down',
    '🧾': 'receipt', '📄': 'file-text', '📋': 'clipboard-list', '📑': 'files',
    '📱': 'smartphone', '💻': 'laptop', '🖥️': 'monitor', '📷': 'camera',
    '☁️': 'cloud', '🌐': 'globe', '📡': 'wifi',
    '🛡️': 'shield', '🛡': 'shield', '🔒': 'lock', '🔓': 'unlock', '🔐': 'lock', '🔑': 'key-round',
    '🚀': 'zap', '⚡': 'zap', '🔥': 'flame', '⭐': 'star', '👑': 'crown', '💎': 'gem', '✨': 'sparkles',
    '🔔': 'bell', '🚨': 'alert-triangle', '⚠️': 'alert-triangle', '⚠': 'alert-triangle', 'ℹ️': 'info',
    '📤': 'upload', '📥': 'download', '🔗': 'link', '📎': 'paperclip',
    '💬': 'message-square', '📩': 'mail', '📧': 'mail', '📞': 'phone', '☎️': 'phone',
    '⏰': 'clock', '⏱️': 'timer', '⏳': 'hourglass', '📅': 'calendar', '📆': 'calendar',
    '🏠': 'home', '🏪': 'store', '🏢': 'building-2', '🚪': 'log-out',
    '☕': 'coffee', '🍽️': 'utensils', '🍔': 'utensils', '🥤': 'cup-soda',
    '🎮': 'gamepad-2', '🕹️': 'gamepad-2', '📺': 'tv',
    '🦷': 'stethoscope', '🏥': 'hospital', '💊': 'pill',
    '🏋️': 'dumbbell', '🏋': 'dumbbell', '🎫': 'ticket', '❄️': 'snowflake',
    '🎓': 'graduation-cap', '📚': 'book-open', '📖': 'book-open',
    '🏷️': 'tag', '🏷': 'tag', '🎁': 'gift', '🎯': 'target', '🧠': 'cpu', '🤖': 'cpu',
    '◀️': 'chevron-left', '▶️': 'chevron-right', '⬆️': 'arrow-up', '⬇️': 'arrow-down',
  };

  const MAPPED_KEYS = Object.keys(EMOJI_TO_LUCIDE).sort((a, b) => b.length - a.length);
  const MAPPED_RE = new RegExp('(' + MAPPED_KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g');
  const STRAY_EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{FE0F}\u{200D}]/gu;
  const AR_DIGITS_RE = /[٠-٩]/g;
  const toEnDigits = (s) => s.replace(AR_DIGITS_RE, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

  function renderLucide(root) {
    try {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons({ attrs: { 'stroke-width': 1.5, width: 16, height: 16 }, root: root || document });
      }
    } catch (_) {}
  }

  function replaceEmojisInSubtree(root) {
    if (!root || root.nodeType !== 1) return false;
    let changed = false;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) {
        const p = n.parentElement;
        if (!p || p.tagName === 'SCRIPT' || p.tagName === 'STYLE' || p.tagName === 'TEXTAREA' || p.tagName === 'OPTION' || p.isContentEditable) continue;
        if (n.nodeValue && AR_DIGITS_RE.test(n.nodeValue)) {
          AR_DIGITS_RE.lastIndex = 0;
          n.nodeValue = toEnDigits(n.nodeValue);
        }
        if (n.nodeValue && (MAPPED_RE.test(n.nodeValue) || STRAY_EMOJI_RE.test(n.nodeValue))) {
          MAPPED_RE.lastIndex = 0; STRAY_EMOJI_RE.lastIndex = 0;
          nodes.push(n);
        }
      }
      for (const textNode of nodes) {
        const parent = textNode.parentNode;
        if (!parent) continue;
        const val = textNode.nodeValue;
        const frag = document.createDocumentFragment();
        let lastIdx = 0, match, addedIcon = false;
        MAPPED_RE.lastIndex = 0;
        while ((match = MAPPED_RE.exec(val)) !== null) {
          if (match.index > lastIdx) {
            const before = val.slice(lastIdx, match.index).replace(STRAY_EMOJI_RE, '');
            if (before) frag.appendChild(document.createTextNode(before));
          }
          const iconName = EMOJI_TO_LUCIDE[match[0]];
          if (iconName) {
            const iEl = document.createElement('i');
            iEl.setAttribute('data-lucide', iconName);
            iEl.style.marginInlineEnd = '4px';
            frag.appendChild(iEl);
            addedIcon = true;
          }
          lastIdx = match.index + match[0].length;
        }
        if (lastIdx < val.length) {
          const rest = val.slice(lastIdx).replace(STRAY_EMOJI_RE, '');
          if (rest) frag.appendChild(document.createTextNode(rest));
        }
        if (!addedIcon && !frag.textContent.trim() && (parent.tagName === 'BUTTON' || parent.tagName === 'A')) {
          const fb = document.createElement('i');
          fb.setAttribute('data-lucide', 'circle-dot');
          frag.appendChild(fb);
        }
        parent.replaceChild(frag, textNode);
        changed = true;
      }
    } catch (_) {}
    return changed;
  }

  // Inject zero-lag theme-switch helper style
  const freezeCss = document.createElement('style');
  freezeCss.textContent = '.fox-theme-switching *, .fox-theme-switching *::before, .fox-theme-switching *::after { transition: none !important; animation: none !important; }';
  (document.head || document.documentElement).appendChild(freezeCss);

  function applySavedTheme() {
    const saved = localStorage.getItem('fox_ui_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
  }

  // Instant 0ms lag-free theme switch (no SVG rebuild, no transition storm!)
  window.toggleFoxTheme = function () {
    const html = document.documentElement;
    html.classList.add('fox-theme-switching');
    const cur = html.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('fox_ui_theme', next);
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('fox-theme-switching')));
  };

  window.foxRefreshIcons = function (root) {
    const target = root || document.body;
    replaceEmojisInSubtree(target);
    renderLucide(target);
  };

  applySavedTheme();

  const pendingRoots = new Set();
  let timer = null;
  function flushPending() {
    timer = null;
    let needsLucide = false;
    for (const el of pendingRoots) {
      if (document.contains(el)) {
        if (replaceEmojisInSubtree(el) || el.querySelector?.('[data-lucide]')) needsLucide = true;
      }
    }
    pendingRoots.clear();
    if (needsLucide) renderLucide(document);
  }

  document.addEventListener('DOMContentLoaded', () => {
    applySavedTheme();
    replaceEmojisInSubtree(document.body);
    renderLucide(document);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType === 1 && node.tagName !== 'SVG' && !node.classList?.contains('lucide')) {
            pendingRoots.add(node);
          }
        }
      }
      if (pendingRoots.size > 0 && !timer) {
        timer = setTimeout(flushPending, 120);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
