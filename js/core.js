/* =========================================================
   Núcleo: registro de módulos y helpers para escribir contenido.
   Cada archivo de /content llama a addModule({...}).
   ========================================================= */
(function () {
  'use strict';

  const MODULES = [];
  window.MODULES = MODULES;
  window.addModule = (m) => MODULES.push(m);

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  window.esc = esc;

  // Quita la indentación común de un bloque de código
  function dedent(src) {
    const lines = src.replace(/^\n+/, '').replace(/\s+$/, '').split('\n');
    const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
    const min = indents.length ? Math.min(...indents) : 0;
    return lines.map((l) => l.slice(min)).join('\n');
  }

  /**
   * Bloque de código.
   * @param {string} lang  lenguaje (js, ts, py, sql, bash, txt…)
   * @param {string} src   código fuente
   * @param {string} [label] etiqueta; usa "✗ ..." o "✓ ..." para marcar mal/bien
   */
  window.code = (lang, src, label) => {
    let t = esc(label || lang);
    if (label && label.startsWith('✗')) t = `<span class="bad">✗</span>${esc(label.slice(1))}`;
    if (label && label.startsWith('✓')) t = `<span class="good">✓</span>${esc(label.slice(1))}`;
    return `<div class="code"><div class="code-head"><span class="t">${t}</span><button class="copy" type="button">Copiar</button></div><pre data-lang="${lang}"><code>${esc(dedent(src))}</code></pre></div>`;
  };

  const ICONS = {
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/></svg>',
    tip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/></svg>',
  };

  /** Recuadro destacado: type = info | warn | tip */
  window.callout = (type, title, html) =>
    `<div class="callout ${type}">${ICONS[type] || ICONS.info}<div><span class="ct">${title}</span>${html.trim().startsWith('<') ? html : `<p>${html}</p>`}</div></div>`;

  /** Rejilla de tarjetas: items = [[etiqueta, título, texto], ...] */
  window.cards = (items, cols = 2) =>
    `<div class="cards${cols === 3 ? ' c3' : ''}">${items
      .map(([k, t, p]) => `<div>${k ? `<span class="k">${k}</span>` : ''}<h4>${t}</h4><p>${p}</p></div>`)
      .join('')}</div>`;

  /** Tabla: head = [...], rows = [[...], ...] */
  window.table = (head, rows) =>
    `<div class="table-wrap"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
      .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
      .join('')}</tbody></table></div>`;

  window.quote = (text, cite) => `<blockquote>${text}${cite ? `<cite>— ${cite}</cite>` : ''}</blockquote>`;
})();
