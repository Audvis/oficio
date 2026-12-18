/* =========================================================
   App: enrutado por hash, render de vistas, búsqueda,
   progreso (localStorage), tema y resaltado de código.
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $('#app');
  const MODULES = window.MODULES;
  const byId = Object.fromEntries(MODULES.map((m) => [m.id, m]));
  const CATS = ['Todos', ...new Set(MODULES.map((m) => m.cat))];

  const ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  };

  /* ---------------- Progreso ---------------- */
  const KEY = 'oficio:progress';
  const store = (() => {
    let s;
    try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { s = {}; }
    s.checks = s.checks || {};
    s.done = s.done || {};
    return s;
  })();
  const save = () => localStorage.setItem(KEY, JSON.stringify(store));
  const checksOf = (id) => store.checks[id] || [];
  function pct(m) {
    if (store.done[m.id]) return 100;
    const total = (m.checklist || []).length;
    return total ? Math.round((checksOf(m.id).length / total) * 100) : 0;
  }
  const totals = () => {
    const items = MODULES.reduce((a, m) => a + m.checklist.length, 0);
    const checked = MODULES.reduce((a, m) => a + checksOf(m.id).length, 0);
    const done = MODULES.filter((m) => pct(m) === 100).length;
    return { items, checked, done };
  };

  /* ---------------- Tema ---------------- */
  const themeBtn = $('#themeBtn');
  function paintThemeIcon() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeBtn.innerHTML = dark ? ICON.sun : ICON.moon;
    $('meta[name="theme-color"]').setAttribute('content', dark ? '#0d0d0f' : '#faf9f6');
  }
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('oficio:theme', next);
    paintThemeIcon();
  });
  paintThemeIcon();

  /* ---------------- Resaltado de sintaxis ---------------- */
  const KW_CODE = new Set('const let var function return if else for while do switch case break continue new class extends import from export default async await try catch finally throw typeof instanceof in of this super null undefined true false def lambda pass yield with as elif None True False self interface type implements public private protected readonly static enum func package defer struct fn mut impl pub use match raise assert is not and or void abstract override'.split(' '));
  const KW_SQL = new Set('select from where join on group by order insert into values update set delete create table index primary key references and or not null begin commit rollback limit left inner having unique foreign alter drop distinct explain analyze as in is default transaction isolation level serializable for share'.split(' '));
  const KW_DOCKER = new Set('from run copy cmd workdir expose env arg entrypoint user as'.split(' '));
  const kwFor = (lang) => (lang === 'sql' ? KW_SQL : lang === 'docker' || lang === 'dockerfile' ? KW_DOCKER : KW_CODE);

  function highlight(pre) {
    const lang = pre.dataset.lang;
    const codeEl = pre.firstElementChild;
    const src = codeEl.textContent;
    if (['txt', 'text', 'md'].includes(lang)) return;
    const hashComment = ['py', 'python', 'bash', 'sh', 'yaml', 'yml', 'docker', 'dockerfile', 'toml'].includes(lang);
    const dashComment = lang === 'sql';
    const comment = ['\\/\\/[^\\n]*', '\\/\\*[\\s\\S]*?\\*\\/'];
    if (hashComment) comment.push('#[^\\n]*');
    if (dashComment) comment.push('--[^\\n]*');
    const re = new RegExp(
      `(${comment.join('|')})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_$][\\w$]*\\b)(?=\\s*\\()|(\\b[A-Za-z_][\\w]*\\b)`,
      'g'
    );
    const KW = kwFor(lang);
    const ci = KW !== KW_CODE; // SQL y Dockerfile no distinguen mayúsculas
    const isKw = (w) => KW.has(ci ? w.toLowerCase() : w);
    let out = '';
    let last = 0;
    src.replace(re, (m, c, s, n, f, w, i) => {
      out += esc(src.slice(last, i));
      if (c) out += `<span class="tk-c">${esc(c)}</span>`;
      else if (s) out += `<span class="tk-s">${esc(s)}</span>`;
      else if (n) out += `<span class="tk-n">${n}</span>`;
      else if (f) out += isKw(f) ? `<span class="tk-k">${f}</span>` : `<span class="tk-f">${f}</span>`;
      else if (w) out += isKw(w) ? `<span class="tk-k">${w}</span>` : w;
      last = i + m.length;
      return m;
    });
    out += esc(src.slice(last));
    codeEl.innerHTML = out;
  }

  /* ---------------- Utilidades de vista ---------------- */
  const pad = (n) => String(n).padStart(2, '0');
  const strip = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function modCard(m, i) {
    const p = pct(m);
    return `<a href="#/m/${m.id}" class="mod-card${m.id === 'ia' ? ' ai' : ''}${p === 100 ? ' done' : ''} reveal" style="animation-delay:${Math.min(i, 12) * 40}ms" data-cat="${m.cat}">
      <div class="top"><span class="n">${m.n}</span><span class="cat">${m.cat}</span></div>
      <h3>${m.title}</h3>
      <p>${m.tagline}</p>
      <div class="foot"><span>${m.sections.length} temas · ${m.time}</span><span class="bar"><i style="width:${p}%"></i></span><span>${p}%</span></div>
    </a>`;
  }

  function moduleGridSection(withHead = true) {
    return `
      ${withHead ? `<div class="section-head">
        <div><span class="eyebrow"><span class="dot"></span>El temario</span><h2>${MODULES.length} módulos, de los cimientos a la frontera.</h2></div>
        <p>Cada módulo explica los conceptos, muestra código real, señala qué cambia con la IA y termina con un checklist para medir tu dominio. Tu progreso se guarda en este navegador.</p>
      </div>` : ''}
      <div class="chips" id="chips">${CATS.map((c, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
      <div class="mod-grid" id="modGrid">${MODULES.map(modCard).join('')}</div>`;
  }

  function bindChips() {
    const chips = $('#chips');
    if (!chips) return;
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      $$('.chip', chips).forEach((c) => c.classList.toggle('on', c === b));
      const cat = b.dataset.cat;
      $('#modGrid').innerHTML = MODULES.filter((m) => cat === 'Todos' || m.cat === cat).map(modCard).join('');
    });
  }

  function stagesHTML(compact) {
    return `<div class="timeline">${window.ROADMAP.map((s) => `
      <div class="stage">
        <div class="stage-meta"><span class="eyebrow">${s.stage}</span><div class="when">${s.when}</div></div>
        <div>
          <h3>${s.title}</h3>
          <p>${s.text}</p>
          ${compact ? '' : `<div class="stage-cols">
            <div><h4>Qué dominar</h4><ul>${s.skills.map((x) => `<li>${x}</li>`).join('')}</ul></div>
            <div><h4>Módulos clave</h4><ul>${s.modules.map((id) => byId[id] ? `<li><a href="#/m/${id}">${byId[id].n} · ${byId[id].title}</a></li>` : '').join('')}</ul></div>
            <div><h4>Cómo usar la IA aquí</h4><ul>${s.ai.map((x) => `<li>${x}</li>`).join('')}</ul></div>
          </div>`}
        </div>
      </div>`).join('')}</div>`;
  }

  /* ---------------- Vistas ---------------- */
  function viewHome() {
    const nSections = MODULES.reduce((a, m) => a + m.sections.length, 0);
    const nChecks = MODULES.reduce((a, m) => a + m.checklist.length, 0);
    const nCode = MODULES.reduce((a, m) => a + (m.sections.map((s) => s.html).join('').match(/class="code"/g) || []).length, 0);
    return `
    <section class="hero">
      <div class="wrap">
        <span class="eyebrow reveal"><span class="dot"></span>Guía del oficio · edición ${new Date().getFullYear()}</span>
        <h1 class="reveal" style="animation-delay:60ms">La IA escribe código. <em>Tú</em> construyes software.</h1>
        <p class="hero-lead reveal" style="animation-delay:120ms">Todo lo que necesitas para ser un desarrollador excelente hoy: fundamentos sólidos, arquitectura, buenas prácticas, testing, seguridad, sistemas en producción y el método para trabajar con agentes de IA sin perder el criterio.</p>
        <div class="hero-cta reveal" style="animation-delay:180ms">
          <a href="#/m/fundamentos" class="btn btn-primary">Empezar por los fundamentos ${ICON.arrow}</a>
          <a href="#/ruta" class="btn btn-ghost">Ver la ruta de aprendizaje</a>
        </div>
        <div class="hero-stats reveal" style="animation-delay:240ms">
          <div><b>${MODULES.length}</b><span>módulos</span></div>
          <div><b>${nSections}</b><span>temas en profundidad</span></div>
          <div><b>${nCode}</b><span>ejemplos de código</span></div>
          <div><b>${nChecks}</b><span>puntos de checklist</span></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <div><span class="eyebrow"><span class="dot"></span>Manifiesto</span><h2>Lo que cambió y lo que nunca cambia.</h2></div>
          <p>Escribir líneas de código dejó de ser el cuello de botella. Lo escaso ahora es saber qué construir, cómo debe estar estructurado y si lo que se generó es correcto, seguro y mantenible.</p>
        </div>
        <div class="manifesto">${window.MANIFESTO.map((x, i) => `<article><span class="num">${pad(i + 1)}</span><h3>${x[0]}</h3><p>${x[1]}</p></article>`).join('')}</div>
      </div>
    </section>

    <section class="section" id="modulos">
      <div class="wrap">${moduleGridSection()}</div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-head">
          <div><span class="eyebrow"><span class="dot"></span>Ruta</span><h2>De cero a staff, por etapas.</h2></div>
          <p>No se aprende todo a la vez. Esta es una progresión realista: qué dominar en cada etapa, qué módulos priorizar y cómo apoyarte en la IA sin saltarte el aprendizaje.</p>
        </div>
        ${stagesHTML(true)}
        <div style="margin-top:28px"><a href="#/ruta" class="btn btn-ghost">Ver la ruta completa ${ICON.arrow}</a></div>
      </div>
    </section>

    <div class="wrap">
      <div class="band">
        <div><h2>El código es barato.<br/>El criterio, no.</h2></div>
        <div><p>Empieza por el módulo que más te cueste. Marca el checklist con honestidad: la meta no es leer, es poder hacerlo sin ayuda.</p><a href="#/m/ia" class="btn btn-primary">Ir a «Desarrollar con IA» ${ICON.arrow}</a></div>
      </div>
    </div>`;
  }

  function viewModules() {
    return `<div class="wrap"><div class="page-head">
      <span class="eyebrow"><span class="dot"></span>Temario completo</span>
      <h1>Todos los módulos</h1>
      <p>Organizados de los fundamentos a la práctica profesional. Puedes seguirlos en orden o saltar a lo que necesites; cada uno es autocontenido.</p>
    </div>${moduleGridSection(false)}<div style="height:96px"></div></div>`;
  }

  function sidebarHTML(activeId, drawerOnly) {
    const groups = {};
    MODULES.forEach((m) => (groups[m.cat] = groups[m.cat] || []).push(m));
    return `<aside class="sidebar${drawerOnly ? ' drawer-only' : ''}" id="sidebar">
      <div class="mobile-nav">
        <a class="side-link" href="#/">Inicio</a>
        <a class="side-link" href="#/modulos">Módulos</a>
        <a class="side-link" href="#/ruta">Ruta de aprendizaje</a>
        <a class="side-link" href="#/progreso">Mi progreso</a>
      </div>
      ${Object.entries(groups).map(([cat, ms]) => `<div class="side-group"><h5>${cat}</h5>${ms.map((m) => {
        const p = pct(m);
        return `<a class="side-link${m.id === activeId ? ' active' : ''}" href="#/m/${m.id}"><span class="sn">${m.n}</span>${m.title}<span class="st${p === 100 ? ' full' : p > 0 ? ' half' : ''}"></span></a>`;
      }).join('')}</div>`).join('')}
    </aside>`;
  }

  function viewModule(m) {
    const idx = MODULES.indexOf(m);
    const prev = MODULES[idx - 1];
    const next = MODULES[idx + 1];
    const checks = checksOf(m.id);
    const toc = [
      ...m.sections.map((s) => [s.id, s.title]),
      ['ia', 'En la era de la IA'],
      ['checklist', 'Checklist de dominio'],
      ['recursos', 'Para profundizar'],
    ];
    return `<div class="wrap docs">
      ${sidebarHTML(m.id)}
      <article class="article">
        <div class="crumbs"><a href="#/">Inicio</a><span>/</span><a href="#/modulos">Módulos</a><span>/</span><span>${m.title}</span></div>
        <header class="art-head reveal">
          <div class="eyebrow"><span><span class="dot"></span>Módulo ${m.n}</span><span>${m.cat}</span></div>
          <h1>${m.title}</h1>
          <p class="tagline">${m.tagline}</p>
          <div class="meta-row">
            <span class="pill">${ICON.layers}${m.level}</span>
            <span class="pill">${ICON.clock}${m.time}</span>
            <span class="pill">${m.sections.length} temas</span>
            <button class="done-btn${store.done[m.id] ? ' on' : ''}" id="doneBtn">${ICON.check}<span>${store.done[m.id] ? 'Completado' : 'Marcar como completado'}</span></button>
          </div>
        </header>
        <div class="prose">
          <p class="intro">${m.intro}</p>
          ${m.sections.map((s, i) => `<section><h2 id="s-${s.id}"><span class="hn">${m.n}.${i + 1}</span>${s.title}</h2>${s.html}</section>`).join('')}
          <section class="ai-block"><span class="eyebrow">Cambio de paradigma</span><h2 id="s-ia">En la era de la IA</h2>${m.ai}</section>
          <section>
            <h2 id="s-checklist"><span class="hn">Autoevaluación</span>Checklist de dominio</h2>
            <p>Marca solo lo que podrías hacer o explicar hoy, sin consultar nada. Se guarda en este navegador.</p>
            <ul class="checklist" id="checklist">${m.checklist.map((c, i) => `<li><label><input type="checkbox" data-i="${i}"${checks.includes(i) ? ' checked' : ''}/><span>${c}</span></label></li>`).join('')}</ul>
            <div class="check-meta"><span id="checkCount">${checks.length} de ${m.checklist.length} completados</span><span>${pct(m)}%</span></div>
          </section>
          <section>
            <h2 id="s-recursos"><span class="hn">Bibliografía</span>Para profundizar</h2>
            <div class="resources">${m.resources.map(([ty, t, a]) => `<div class="res"><span class="ty">${ty}</span><div><b>${t}</b><span>${a}</span></div></div>`).join('')}</div>
          </section>
        </div>
        <nav class="pager">
          ${prev ? `<a href="#/m/${prev.id}"><small>← Anterior</small><b>${prev.title}</b></a>` : '<span></span>'}
          ${next ? `<a class="next" href="#/m/${next.id}"><small>Siguiente →</small><b>${next.title}</b></a>` : ''}
        </nav>
      </article>
      <nav class="toc" id="toc"><h5>En esta página</h5>${toc.map(([id, t]) => `<a href="#/m/${m.id}/${id}" data-id="s-${id}">${t}</a>`).join('')}</nav>
    </div>`;
  }

  function viewRoadmap() {
    return `<div class="wrap">
      <div class="page-head">
        <span class="eyebrow"><span class="dot"></span>Ruta de aprendizaje</span>
        <h1>Una progresión realista, etapa por etapa.</h1>
        <p>Los tiempos son orientativos para alguien que dedica 10–15 horas semanales. Lo importante no es la velocidad sino pasar a la siguiente etapa cuando puedes demostrar la anterior con proyectos reales.</p>
      </div>
      ${stagesHTML(false)}
      <section class="section" style="border-top:0">
        <div class="section-head">
          <div><span class="eyebrow"><span class="dot"></span>Hábitos</span><h2>La rutina que compone a largo plazo.</h2></div>
          <p>El talento se nota poco; los hábitos sostenidos durante años se notan muchísimo.</p>
        </div>
        <div class="manifesto">${window.HABITS.map((x, i) => `<article><span class="num">${pad(i + 1)}</span><h3>${x[0]}</h3><p>${x[1]}</p></article>`).join('')}</div>
      </section>
    </div>`;
  }

  function viewProgress() {
    const t = totals();
    return `<div class="wrap">
      <div class="page-head">
        <span class="eyebrow"><span class="dot"></span>Mi progreso</span>
        <h1>Lo que ya dominas.</h1>
        <p>Tu progreso se guarda solo en este navegador (localStorage). Nada se envía a ningún servidor.</p>
      </div>
      <div class="progress-summary">
        <div><b>${t.done}<small style="font-size:22px;color:var(--muted)"> / ${MODULES.length}</small></b><span>módulos completados</span></div>
        <div><b>${t.checked}<small style="font-size:22px;color:var(--muted)"> / ${t.items}</small></b><span>puntos de checklist</span></div>
        <div><b>${t.items ? Math.round((t.checked / t.items) * 100) : 0}%</b><span>dominio global estimado</span></div>
      </div>
      <div class="mod-grid">${MODULES.map(modCard).join('')}</div>
      <p style="margin:32px 0 96px"><button class="reset-link" id="resetBtn">Reiniciar todo el progreso</button></p>
    </div>`;
  }

  function viewNotFound() {
    return `<div class="wrap"><div class="page-head"><span class="eyebrow">404</span><h1>Esta página no existe.</h1><p><a href="#/" style="border-bottom:1px solid">Volver al inicio</a></p></div></div>`;
  }

  /* ---------------- Comportamientos por vista ---------------- */
  let spy;
  function enhanceModule(m) {
    $$('pre[data-lang]', app).forEach(highlight);

    $('#doneBtn').addEventListener('click', (e) => {
      store.done[m.id] = !store.done[m.id];
      if (!store.done[m.id]) delete store.done[m.id];
      save();
      const on = !!store.done[m.id];
      e.currentTarget.classList.toggle('on', on);
      e.currentTarget.lastElementChild.textContent = on ? 'Completado' : 'Marcar como completado';
      refreshSidebarDots();
    });

    $('#checklist').addEventListener('change', (e) => {
      const i = +e.target.dataset.i;
      const set = new Set(checksOf(m.id));
      e.target.checked ? set.add(i) : set.delete(i);
      store.checks[m.id] = [...set].sort((a, b) => a - b);
      save();
      $('#checkCount').textContent = `${set.size} de ${m.checklist.length} completados`;
      $('#checkCount').nextElementSibling.textContent = `${pct(m)}%`;
      refreshSidebarDots();
    });

    // Scrollspy del índice
    const links = $$('#toc a');
    const map = new Map(links.map((a) => [a.dataset.id, a]));
    spy && spy.disconnect();
    spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.remove('active'));
          const a = map.get(en.target.id);
          a && a.classList.add('active');
        }
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    $$('.prose h2[id]', app).forEach((h) => spy.observe(h));
  }

  function refreshSidebarDots() {
    $$('#sidebar .side-link[href^="#/m/"]').forEach((a) => {
      const m = byId[a.getAttribute('href').split('/')[2]];
      const p = pct(m);
      a.querySelector('.st').className = `st${p === 100 ? ' full' : p > 0 ? ' half' : ''}`;
    });
  }

  /* ---------------- Router ---------------- */
  let current = '';
  function route() {
    const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
    const [page, id, sec] = parts;
    const key = page === 'm' ? `m/${id}` : page || 'home';
    document.body.classList.remove('drawer');

    // Misma página de módulo: solo desplazarse a la sección
    if (key === current && page === 'm') {
      scrollToSection(sec);
      return;
    }
    current = key;

    let html;
    let title = 'Oficio — Guía del desarrollador de software';
    if (!page) html = viewHome();
    else if (page === 'modulos') { html = viewModules(); title = 'Módulos · Oficio'; }
    else if (page === 'ruta') { html = viewRoadmap(); title = 'Ruta de aprendizaje · Oficio'; }
    else if (page === 'progreso') { html = viewProgress(); title = 'Mi progreso · Oficio'; }
    else if (page === 'm' && byId[id]) { html = viewModule(byId[id]); title = `${byId[id].title} · Oficio`; }
    else html = viewNotFound();

    const needsDrawer = !(page === 'm' && byId[id]);
    app.innerHTML = html + (needsDrawer ? sidebarHTML(null, true) : '');
    document.title = title;

    // Nav activa
    $$('#nav a').forEach((a) => {
      const r = a.dataset.r;
      const on = (r === 'home' && !page) || r === page || (r === 'ia' && page === 'm' && id === 'ia') || (r === 'modulos' && page === 'm' && id !== 'ia');
      a.classList.toggle('active', on);
    });

    bindChips();
    if (page === 'm' && byId[id]) {
      enhanceModule(byId[id]);
      if (sec) requestAnimationFrame(() => scrollToSection(sec, 'instant'));
      else window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (page === 'progreso') {
      $('#resetBtn').addEventListener('click', () => {
        if (confirm('¿Borrar todo tu progreso guardado en este navegador?')) {
          store.checks = {};
          store.done = {};
          save();
          current = '';
          route();
        }
      });
    }
    onScroll();
  }

  function scrollToSection(sec, behavior = 'smooth') {
    if (!sec) return window.scrollTo({ top: 0, behavior });
    const el = document.getElementById(`s-${sec}`);
    el && el.scrollIntoView({ behavior, block: 'start' });
  }

  window.addEventListener('hashchange', route);

  /* ---------------- Scroll: cabecera y barra de lectura ---------------- */
  const header = $('#header');
  const bar = $('#readProgress');
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = current.startsWith('m/') && h > 0 ? `${(y / h) * 100}%` : '0';
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- Copiar código ---------------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.copy');
    if (!b) return;
    const text = b.closest('.code').querySelector('code').textContent;
    navigator.clipboard.writeText(text).then(() => {
      b.textContent = 'Copiado ✓';
      setTimeout(() => (b.textContent = 'Copiar'), 1400);
    }).catch(() => { b.textContent = 'No se pudo copiar'; });
  });

  /* ---------------- Menú móvil ---------------- */
  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('drawer'));
  $('#drawerBg').addEventListener('click', () => document.body.classList.remove('drawer'));

  /* ---------------- Búsqueda ---------------- */
  const INDEX = [];
  MODULES.forEach((m) => {
    INDEX.push({ t: m.title, sub: `Módulo ${m.n} · ${m.cat}`, href: `#/m/${m.id}`, body: `${m.tagline} ${strip(m.intro)}`, w: 3 });
    m.sections.forEach((s) => INDEX.push({ t: s.title, sub: `${m.n} · ${m.title}`, href: `#/m/${m.id}/${s.id}`, body: strip(s.html), w: 2 }));
    INDEX.push({ t: `Checklist · ${m.title}`, sub: `${m.n} · ${m.title}`, href: `#/m/${m.id}/checklist`, body: m.checklist.join(' '), w: 1 });
  });
  INDEX.push({ t: 'Ruta de aprendizaje', sub: 'Etapas de junior a staff', href: '#/ruta', body: window.ROADMAP.map((s) => `${s.title} ${s.text} ${s.skills.join(' ')}`).join(' '), w: 2 });
  INDEX.forEach((e) => { e.nt = norm(e.t); e.nb = norm(e.body); });

  const modal = $('#searchModal');
  const input = $('#searchInput');
  const results = $('#results');
  let sel = 0;
  let hits = [];

  function openSearch() {
    modal.classList.add('open');
    input.value = '';
    renderResults('');
    setTimeout(() => input.focus(), 10);
  }
  function closeSearch() { modal.classList.remove('open'); }

  const hl = (text, q) => {
    if (!q) return esc(text);
    const i = norm(text).indexOf(q);
    if (i < 0) return esc(text);
    return `${esc(text.slice(0, i))}<mark>${esc(text.slice(i, i + q.length))}</mark>${esc(text.slice(i + q.length))}`;
  };

  function renderResults(qRaw) {
    const q = norm(qRaw.trim());
    if (!q) {
      hits = INDEX.filter((e) => e.w === 3).slice(0, 8);
    } else {
      const terms = q.split(/\s+/);
      hits = INDEX.map((e) => {
        let score = 0;
        for (const t of terms) {
          const inT = e.nt.includes(t);
          const inB = e.nb.includes(t);
          if (!inT && !inB) return null;
          score += (inT ? 10 : 0) + (inB ? 2 : 0);
        }
        if (e.nt.startsWith(terms[0])) score += 6;
        return { e, score: score + e.w };
      }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12).map((x) => x.e);
    }
    sel = 0;
    if (!hits.length) {
      results.innerHTML = `<div class="empty">Sin resultados para «${esc(qRaw)}». Prueba con otra palabra.</div>`;
      return;
    }
    results.innerHTML = hits.map((e, i) => {
      let snippet = e.sub;
      if (q) {
        const first = q.split(/\s+/)[0];
        const at = e.nb.indexOf(first);
        if (at >= 0 && !e.nt.includes(first)) {
          const start = Math.max(0, at - 50);
          snippet = `${e.sub} — ${start ? '…' : ''}${hl(e.body.slice(start, at + 90), first)}…`;
        }
      }
      return `<a class="result${i === 0 ? ' sel' : ''}" href="${e.href}"><b>${hl(e.t, q.split(/\s+/)[0])}</b><span>${snippet}</span></a>`;
    }).join('');
  }

  input.addEventListener('input', () => renderResults(input.value));
  input.addEventListener('keydown', (e) => {
    const items = $$('.result', results);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((a, i) => a.classList.toggle('sel', i === sel));
      items[sel].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && items[sel]) {
      location.hash = items[sel].getAttribute('href');
      closeSearch();
    }
  });
  results.addEventListener('click', (e) => { if (e.target.closest('.result')) closeSearch(); });
  modal.addEventListener('click', (e) => { if (e.target === modal) closeSearch(); });
  $('#searchBtn').addEventListener('click', openSearch);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.classList.contains('open') ? closeSearch() : openSearch(); }
    else if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape') { closeSearch(); document.body.classList.remove('drawer'); }
  });

  route();
})();
