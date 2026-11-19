/* ════════════════════════════════════════════
   좌측 메뉴 — 모든 페이지가 이 파일 하나를 읽는다.
   페이지 추가·이름 변경·순서 변경은 GROUPS만 고치면 된다.
   'g-hunt' 줄은 원본 전용 — publish.js가 배포할 때 지운다.
   id: 그 페이지가 열려 있을 때 메뉴 펼침 상태를 기억하는 키(페이지 코드와 맞춰야 함)
   ════════════════════════════════════════════ */
(function () {
  var GROUPS = [
    { id: 'g-dict', title: '사전', open: true, items: [
      { id: 'it',      title: 'IT 기초 용어',   href: '기획 노트.html' },
      { id: 'dict',    title: 'IT 기술 사전',   href: 'IT 기술 사전.html' },
      { id: 'job',     title: '기획 실무 용어', href: '직무 용어.html' },
      { id: 'ai',      title: '프롬프트 용어',  href: '프롬프트 용어.html' },
    ]},
    { id: 'g-study', title: '공부', open: true, items: [
      { id: 'git',     title: 'Git',           href: 'Git 공부.html' },
      { id: 'cf',      title: 'Cloudflare',    href: 'Cloudflare 공부.html' },
      { id: 'dev',     title: 'AI 개발 흐름',   href: 'AI 개발 흐름.html' },
      { id: 'harness', title: '하네스',         href: '하네스 기초.html' },
      { id: 'codemode', title: 'Code Mode',    href: 'Code Mode 공부.html' },
      { id: 'nlp',     title: 'NLP',           href: 'NLP 기초.html' },
    ]},
    { id: 'g-ai', title: 'AI 팁', items: [
      { id: 'ai',      title: '활용 팁',        href: 'AI 팁.html' },
      { id: 'ai',      title: '프롬프트',       href: '프롬프트.html' },
    ]},
    { id: 'g-ref', title: '자료', items: [
      { id: 'ref',     title: '참고 사이트',    href: '레퍼런스.html' },
      { id: 'api',     title: '공개 API',      href: '공개 API.html' },
    ]},
  ];

  var KEY = 'pn.groups';
  var here = '';
  try { here = decodeURIComponent(location.pathname).split('/').pop(); } catch (e) {}

  /* 페이지 코드가 쓰는 평면 목록: 지금 페이지만 current, 나머지는 링크 */
  var flat = [];
  var curGroup = '';
  GROUPS.forEach(function (g) {
    g.items.forEach(function (it) {
      if (it.href === here) {
        curGroup = g.id;
        flat.push({ id: it.id, title: it.title, current: true, kids: [{ title: '전체', current: true }] });
      } else {
        flat.push({ id: it.id + '-link', title: it.title, href: it.href });
      }
    });
  });

  function load() {
    try { var v = localStorage.getItem(KEY); if (v) return JSON.parse(v); } catch (e) {}
    return GROUPS.filter(function (g) { return g.open; }).map(function (g) { return g.id; });
  }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }

  var caret = '<svg class="caret" viewBox="0 0 10 10"><path d="M3 1.5L7 5l-4 3.5"/></svg>';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* 페이지가 만든 메뉴 항목 HTML(평면 목록과 같은 순서)을 그룹으로 감싼다 */
  window.pnGroup = function (parts) {
    var open = load();
    var i = 0;
    return GROUPS.map(function (g) {
      var body = g.items.map(function () { return parts[i++] || ''; }).join('');
      var isOpen = open.indexOf(g.id) > -1 || g.id === curGroup;
      return '<div class="pn-g' + (isOpen ? ' open' : '') + '" data-g="' + g.id + '">'
        + '<button class="pn-g-h" type="button" aria-expanded="' + isOpen + '">' + caret + esc(g.title) + '</button>'
        + '<div class="pn-g-b"><div class="pn-g-in">' + body + '</div></div></div>';
    }).join('');
  };
  window.PN_MENU = flat;

  document.addEventListener('click', function (e) {
    var h = e.target.closest && e.target.closest('.pn-g-h');
    if (!h) return;
    var g = h.parentElement;
    var isOpen = g.classList.toggle('open');
    h.setAttribute('aria-expanded', isOpen);
    var open = load().filter(function (id) { return id !== g.dataset.g; });
    if (isOpen) open.push(g.dataset.g);
    save(open);
  });

  var css = ''
    + '.pn-g + .pn-g { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line-soft); }'
    + '.pn-g-h { display: flex; align-items: center; gap: 6px; width: 100%; padding: 4px 8px; border: 0; background: none; text-align: left; cursor: var(--hand, pointer); font-family: var(--font-pixel); font-size: 11px; letter-spacing: .08em; color: var(--ink-3); }'
    + '.pn-g-h:hover { color: var(--ink); }'
    + '.pn-g-h .caret { width: 8px; height: 8px; }'
    + '.pn-g.open > .pn-g-h .caret { transform: rotate(90deg); }'
    + '.pn-g-b { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .25s; }'
    + '.pn-g.open > .pn-g-b { grid-template-rows: 1fr; }'
    + '.pn-g-in { overflow: hidden; min-height: 0; }'
    + '.pn-g-in > .node:first-child { margin-top: 2px; }';
  /* 메뉴 항목은 항상 한 줄 (넘치면 잘림) */
  css += '#tree .node-h, #tree .leaf, #tree .grp, #tree .terms a { white-space: nowrap; overflow: hidden; }';

  /* PC: 메뉴 오른쪽 끝을 끌어 너비 조절. 오른쪽 본문은 남는 공간만큼 밀려난다 */
  css += '@media (min-width: 900px) {'
    + ' body .nav { width: var(--pn-nav-w, 248px); }'
    + ' body:not(.nav-closed) .main { margin-left: calc(16px + var(--pn-nav-w, 248px) + var(--pn-nav-gap, 28px)); }'
    + ' .pn-resize { position: absolute; top: 0; bottom: 0; right: -7px; width: 10px; cursor: col-resize; z-index: 2; touch-action: none; }'
    + ' .pn-resize::after { content: ""; position: absolute; top: 12px; bottom: 12px; left: 4px; width: 2px; background: var(--blue); opacity: 0; transition: opacity .15s; }'
    + ' .pn-resize:hover::after, body.pn-resizing .pn-resize::after { opacity: .6; }'
    + ' body.pn-resizing, body.pn-resizing * { cursor: col-resize !important; user-select: none; }'
    + ' body.pn-resizing .main, body.pn-resizing .nav, html.pn-noanim .main, html.pn-noanim .nav { transition: none !important; }'
    + '}'
    + '@media (max-width: 899px) { .pn-resize { display: none; } }';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* 저장한 너비를 첫 화면부터 적용하고, 페이지를 열 때 본문이 미끄러지는 애니메이션은 끈다 */
  document.documentElement.classList.add('pn-noanim');
  try { var w0 = parseFloat(localStorage.getItem('pn.navW')); if (w0 > 248) document.documentElement.style.setProperty('--pn-nav-w', w0 + 'px'); } catch (e) {}
  addEventListener('load', function () {
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.remove('pn-noanim'); }); });
  });

  function initResize() {
    var nav = document.querySelector('.nav'), main = document.querySelector('.main');
    if (!nav || !main) return;
    var root = document.documentElement;
    var pc = matchMedia('(min-width: 900px)');
    var NAV_LEFT = 16, MIN = 248;
    /* 페이지마다 메뉴와 본문 사이 간격이 달라(16 또는 28px) 페이지 CSS의 .main 규칙에서 원래 값을 읽는다 */
    var gap = 28;
    [].some.call(document.styleSheets, function (sh) {
      var rules;
      try { rules = sh.cssRules; } catch (e) { return false; } /* 외부 글꼴 CSS는 읽을 수 없으니 건너뜀 */
      return [].some.call(rules || [], function (r) {
        if (r.selectorText === '.main' && r.style.marginLeft) { gap = Math.max(0, parseFloat(r.style.marginLeft) - NAV_LEFT - MIN); return true; }
      });
    });
    root.style.setProperty('--pn-nav-gap', gap + 'px');

    function maxWidth() {
      var wrap = document.querySelector('.wrap');
      var wrapMax = wrap ? parseFloat(getComputedStyle(wrap).maxWidth) : NaN;
      if (!isFinite(wrapMax)) return MIN;
      var cs = getComputedStyle(main);
      var free = document.documentElement.clientWidth - NAV_LEFT - gap - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - wrapMax;
      return Math.max(MIN, Math.floor(free));
    }
    function apply(w) {
      var v = Math.round(Math.min(Math.max(w, MIN), maxWidth()));
      root.style.setProperty('--pn-nav-w', v + 'px');
      return v;
    }
    var saved = MIN;
    try { saved = parseFloat(localStorage.getItem('pn.navW')) || MIN; } catch (e) {}
    apply(saved);

    var h = document.createElement('div');
    h.className = 'pn-resize';
    h.title = '끌어서 메뉴 너비 조절 · 두 번 클릭하면 원래대로';
    h.setAttribute('aria-hidden', 'true');
    nav.appendChild(h);

    var dragging = false;
    h.addEventListener('pointerdown', function (e) {
      if (!pc.matches) return;
      dragging = true;
      h.setPointerCapture(e.pointerId);
      document.body.classList.add('pn-resizing');
      e.preventDefault();
    });
    h.addEventListener('pointermove', function (e) {
      if (dragging) saved = apply(e.clientX - nav.getBoundingClientRect().left);
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove('pn-resizing');
      try { localStorage.setItem('pn.navW', saved); } catch (e) {}
    }
    h.addEventListener('pointerup', end);
    h.addEventListener('pointercancel', end);
    h.addEventListener('dblclick', function () {
      saved = apply(MIN);
      try { localStorage.removeItem('pn.navW'); } catch (e) {}
    });
    /* 창 크기가 바뀌면 최대 너비 안으로 다시 맞춘다 (저장한 너비는 유지) */
    var want = saved;
    addEventListener('resize', function () { apply(want); });
    h.addEventListener('pointerup', function () { want = saved; });
    h.addEventListener('dblclick', function () { want = MIN; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initResize);
  else initResize();
})();
