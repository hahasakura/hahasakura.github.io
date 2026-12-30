(() => {
  'use strict';

  const root = document.documentElement;
  const select = (selector) => document.querySelector(selector);
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const themeButton = select('#theme');
  const menu = select('#menu');
  const nav = select('#navigation');
  const header = select('.site-nav');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => select(link.hash));

  function setTheme(theme) {
    root.dataset.theme = theme;
    themeButton.setAttribute('aria-label', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
  }

  try {
    if (localStorage.getItem('hhcortex.site.theme') === 'dark') setTheme('dark');
  } catch { /* Storage may be disabled on a local preview. */ }

  themeButton.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try {
      localStorage.setItem('hhcortex.site.theme', root.dataset.theme);
    } catch { /* Theme changes still work for this page. */ }
  });

  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '收起导航' : '展开导航');
  }

  menu.addEventListener('click', () => {
    toggleMenu(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) links[0].focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && nav.classList.contains('open')) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) toggleMenu(false);
  });
  matchMedia('(max-width: 900px)').addEventListener('change', () => toggleMenu(false));

  const notes = select('dialog');
  select('.release').addEventListener('click', () => {
    if (nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
    notes.showModal();
  });
  notes.addEventListener('click', event => {
    if (event.target !== notes) return;
    const rect = notes.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) notes.close();
  });

  // The demo uses a local, deterministic run. Inspecting a node never advances it.
  const workspace = select('#workflow');
  const inspector = workspace.querySelector('.inspector');
  const nodes = [...workspace.querySelectorAll('[data-node]')];
  const views = [...workspace.querySelectorAll('[data-tab]')];
  const expand = select('#expand');
  const advance = select('#advance');
  const rework = select('#rework');
  const steps = ['brief', 'code', 'review', 'test', 'approval', 'pr'];
  const titles = ['需求澄清', '代码实现', '代码审查', '自动化测试', '人工验收', '合并请求'];
  let current = 4;
  let selected = current;
  let revised = false;
  let scope = '全部筛选结果';

  function showView(key, reveal = true) {
    for (const view of views) {
      const active = view.dataset.tab === key;
      view.setAttribute('aria-pressed', String(active));
      document.getElementById(view.dataset.tab).hidden = !active;
    }
    if (reveal) inspector.scrollIntoView({ block: 'nearest' });
  }

  function inspect(index, reveal = true) {
    selected = index;
    const pending = selected > current;
    const done = selected < current || current === 5;
    const info = [
      current === 0 ? '订单列表需要增加 CSV 导出功能。请选择导出范围。' :
        '已确认导出' + scope + '，文件包含订单编号、金额和状态。',
      'Codex 在 Docker 沙箱中实现了 CSV 导出接口和下载按钮。' +
        (revised ? '本次返工补充了空结果提示。' : '可以在代码变更中查看示例。'),
      'Claude Code 已核对筛选条件、导出字段和访问权限，未发现阻塞问题。',
      'pytest 已验证导出范围与 CSV 编码。' + (revised ? '新增的空结果测试也已通过。' : ''),
      '导出范围为' + scope + '，代码审查与测试均已通过。' +
        (revised ? '没有匹配订单时将显示提示。' : '请确认是否创建合并请求。'),
      '合并请求已生成，包含代码变更、测试结果和验收记录。最终合并由仓库成员确认。',
    ];
    nodes.forEach((button, n) => {
      button.setAttribute('aria-pressed', String(n === selected));
      button.dataset.state = n < current || current === 5 ? 'done' : n === current ? 'active' : 'pending';
    });
    workspace.dataset.stage = steps[current];
    select('#node-title').textContent = titles[selected];
    select('#node-status').textContent = pending ? '尚未执行' : done ? '已完成' : current === 4 || current === 0 ? '等待确认' : '检查通过';
    select('#node-status').dataset.state = nodes[selected].dataset.state;
    select('#node-description').textContent = pending ? '此节点将在前置任务完成后执行。当前步骤为' + titles[current] + '。' : info[selected];
    select('.choices').hidden = !(selected === 0 && current === 0);
    rework.hidden = selected !== 4 || current !== 4 || revised;
    advance.textContent = selected !== current ? '返回' + titles[current] :
      ['确认并派发', '查看审查结果', '查看测试', '进入验收', '通过验收', '重新演示'][current];

    const log = select('#records ol');
    log.replaceChildren();
    const completedCount = current === 5 ? steps.length : current;
    for (let n = 0; n < completedCount; n++) {
      const item = document.createElement('li');
      item.textContent = titles[n] + '  /  ' + info[n];
      log.append(item);
    }
    if (current === 0) log.textContent = '等待确认导出范围。';
    const query = scope === '当前页' ? 'orders.current_page()' : 'orders.filtered()';
    const lines = ['+ def export_orders(orders):', '+     rows = ' + query];
    if (revised) lines.push('+     if not rows:', '+         return empty_result_notice()');
    lines.push('+     return to_csv(rows, fields=["id", "amount", "status"])');
    select('#diff code').textContent = current ? lines.join('\n') : '需求确认后会在这里展示代码变更。';
    showView('detail', reveal);
  }

  function restart() {
    current = 0;
    revised = false;
    scope = '全部筛选结果';
    select('.choices input').checked = true;
    inspect(0);
  }
  nodes.forEach((node, index) => node.addEventListener('click', () => inspect(index)));
  views.forEach(view => view.addEventListener('click', () => showView(view.dataset.tab)));
  select('#restart').addEventListener('click', restart);
  advance.addEventListener('click', () => {
    if (selected !== current) return inspect(current);
    if (current === 5) return restart();
    if (current === 0) scope = select('.choices input:checked').value;
    current++;
    inspect(current);
  });
  rework.addEventListener('click', () => {
    revised = true;
    current = 1;
    inspect(current);
    advance.focus({ preventScroll: true });
  });
  // Initial rendering must not scroll past the introduction.
  inspect(current, false);

  function expandWorkspace(open) {
    const holder = workspace.parentElement;
    holder.style.minHeight = open ? holder.offsetHeight + 'px' : '';
    workspace.classList.toggle('expanded', open);
    expand.setAttribute('aria-pressed', String(open));
    expand.title = open ? '退出放大' : '放大工作台';
    expand.setAttribute('aria-label', expand.title);
    for (const item of [header, select('.hero'), select('#tools'), select('#features'), select('#deploy'), select('footer'), select('.skip')]) {
      item.inert = open;
    }
    if (!open) expand.focus({ preventScroll: true });
  }
  expand.addEventListener('click', () => expandWorkspace(!workspace.classList.contains('expanded')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && workspace.classList.contains('expanded')) expandWorkspace(false);
  });

  const options = [...document.querySelectorAll('.tabs button')];
  const copyButton = select('#copy');
  const feedback = copyButton.querySelector('span');
  let reset;
  options.forEach(option => option.addEventListener('click', () => {
    for (const item of options) {
      item.setAttribute('aria-pressed', String(item === option));
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== option;
    }
    feedback.textContent = '复制命令';
  }));
  copyButton.addEventListener('click', async () => {
    const code = select('.instructions:not([hidden]) code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      feedback.textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* Keep selection for manual copy. */ }
      if (copied) selection.removeAllRanges();
      feedback.textContent = copied ? '已复制' : '已选中，请手动复制';
    }
    clearTimeout(reset);
    reset = setTimeout(() => { feedback.textContent = '复制命令'; }, 2500);
  });

  // The sticky desktop diagram mirrors each article's inline, accessible illustration.
  const stage = select('.feature-stage');
  const chapters = [...document.querySelectorAll('.chapters article')];
  const diagrams = chapters.map(article => {
    const figure = article.querySelector('.figure').cloneNode(true);
    stage.append(figure);
    return figure;
  });
  const art = select('.parallax');
  const hero = select('#overview');
  // Follow the workflow's connectors out into the page margins.
  for (let i = 0; i < 44; i++) {
    const path = document.createElementNS(art.namespaceURI, 'path');
    const y = i * 8;
    path.setAttribute('d', 'M-20 ' + (106 + y) + 'C135 ' + (135 + y * .25) +
      ' 120 ' + (485 - y * .5) + ' 430 384 S1130 590 1280 318 S1500 ' + (240 + y) + ' 1620 ' + (80 + y));
    art.append(path);
  }
  let scheduled = false;
  let chapterIndex = -1;
  let sectionIndex = -1;

  function updateView() {
    scheduled = false;
    const y = window.scrollY;
    const mid = window.innerHeight / 2;
    const atBottom = y + window.innerHeight >= root.scrollHeight - 2;
    const active = atBottom ? links.length - 1 :
      sections.findLastIndex(section => section.getBoundingClientRect().top <= mid * .55);
    const chapter = Math.max(0, chapters.findLastIndex(item => item.getBoundingClientRect().top <= mid + 25));
    const height = hero.offsetHeight;

    header.classList.toggle('is-compact', y > 30);
    if (sectionIndex !== active) {
      links[sectionIndex]?.removeAttribute('aria-current');
      links[active]?.setAttribute('aria-current', 'location');
      sectionIndex = active;
    }
    if (chapterIndex !== chapter) {
      chapters.forEach((item, index) => {
        item.classList.toggle('active', index === chapter);
        diagrams[index].classList.toggle('active', index === chapter);
      });
      chapterIndex = chapter;
    }
    if (motion.matches && y <= height + 100 && window.innerWidth > 760) {
      art.style.setProperty('--progress', Math.min(1, Math.max(0, y / height)));
    }
  }

  function scheduleUpdate() {
    if (!scheduled) requestAnimationFrame(updateView);
    scheduled = true;
  }

  root.classList.add('js');
  updateView();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  motion.addEventListener('change', scheduleUpdate);

  if (motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('waiting');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '90px' });
    document.querySelectorAll('.reveal-item').forEach(item => {
      if (item.getBoundingClientRect().top <= innerHeight) return;
      item.classList.add('waiting');
      observer.observe(item);
    });
  }
})();
