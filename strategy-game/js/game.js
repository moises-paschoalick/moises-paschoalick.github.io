const Game = (() => {
  const modes = {};
  const main = document.getElementById('gameMain');
  const modeList = document.getElementById('modeList');

  function register(name, initFn) {
    modes[name] = initFn;
  }

  function navigate(modeName) {
    document.querySelectorAll('.mode-item').forEach(el => {
      el.classList.toggle('active', el.dataset.mode === modeName);
    });
    main.innerHTML = '';
    main.onclick = main.onkeydown = null;
    main.classList.remove('picking');
    showActiveMode();
    if (modes[modeName]) {
      modes[modeName](main);
      Prism.highlightAll();
    } else {
      renderHome(main);
    }
  }

  // No celular: centraliza o modo na faixa e volta ao começo do conteúdo
  function showActiveMode() {
    const active = modeList.querySelector('.active');
    if (active) modeList.scrollLeft = active.offsetLeft - (modeList.clientWidth - active.offsetWidth) / 2;
    const layout = document.querySelector('.game-layout');
    const top = layout.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > top) window.scrollTo(0, top);
  }

  function markDone(modeName) {
    SpacedReview.markDone(modeName);
    const el = document.querySelector(`[data-mode="${modeName}"]`);
    if (el) el.classList.add('done');
  }

  function renderHome(container) {
    const pending = SpacedReview.getPending();
    let reviewHtml = '';
    if (pending.length > 0) {
      const items = pending.map(m => `
        <div class="review-item">
          <span>${modeLabel(m)}</span>
          <button class="btn btn-outline" onclick="Game.navigate('${m}')">Revisar</button>
        </div>`).join('');
      reviewHtml = `
        <div class="review-panel">
          <h3>📅 Revisar hoje</h3>
          ${items}
        </div>`;
    }

    const cards = [
      { mode: 'code-evolution', icon: '📈', title: 'Evolução do Código', desc: 'Os 3 commits reais — do if/else ao Strategy' },
      { mode: 'context-error',  icon: '⚠️', title: 'O Erro do Context',  desc: 'A cena central: Context criado mas não usado' },
      { mode: 'quiz',           icon: '❓', title: 'Quiz de Papéis',     desc: 'TaxCalculator, ISS, TaxTypeStrategy — qual é qual?' },
      { mode: 'diagram',        icon: '🗺️', title: 'Diagrama Interativo', desc: 'Toque nos elementos do UML' },
      { mode: 'flashcards',     icon: '🃏', title: 'Flashcards',         desc: 'Vire as cartas e fixe o padrão' },
      { mode: 'drag-drop',      icon: '🖱️', title: 'Arrastar e Soltar',  desc: 'Monte os papéis GoF com os nomes reais' },
      { mode: 'error-hunt',     icon: '🔍', title: 'Caça aos Erros',     desc: 'Encontre os erros no commit 3' },
      { mode: 'sprint-sim',     icon: '🏃', title: 'Simulador de Sprints', desc: 'OCP na prática — 4 impostos, 4 sprints' },
      { mode: 'interview',      icon: '🎤', title: 'Modo Entrevista',    desc: 'Perguntas clássicas com respostas reveláveis' },
    ].map(c => `
      <div class="home-card" onclick="Game.navigate('${c.mode}')">
        <div class="home-card-icon">${c.icon}</div>
        <div class="home-card-title">${c.title}</div>
        <div class="home-card-desc">${c.desc}</div>
      </div>`).join('');

    container.innerHTML = `
      <h1>Strategy Game</h1>
      <p class="text-muted">Aprenda o padrão Strategy com o código real do sistema tributário — incluindo o erro que o comentário descrevia mas o código não seguia.</p>
      ${reviewHtml}
      <div class="home-grid">${cards}</div>`;
  }

  function modeLabel(name) {
    const labels = {
      'code-evolution': '📈 Evolução do Código',
      'context-error':  '⚠️ O Erro do Context',
      'quiz':           '❓ Quiz de Papéis',
      'diagram':        '🗺️ Diagrama Interativo',
      'flashcards':     '🃏 Flashcards',
      'drag-drop':      '🖱️ Arrastar e Soltar',
      'error-hunt':     '🔍 Caça aos Erros',
      'sprint-sim':     '🏃 Simulador de Sprints',
      'interview':      '🎤 Modo Entrevista',
    };
    return labels[name] || name;
  }

  // init
  modeList.addEventListener('click', e => {
    const item = e.target.closest('.mode-item');
    if (item) navigate(item.dataset.mode);
  });

  // refresh done markers from localStorage
  SpacedReview.getAllDone().forEach(m => {
    const el = document.querySelector(`[data-mode="${m}"]`);
    if (el) el.classList.add('done');
  });

  // Diferir navigate até todos os scripts (mode files) terem carregado
  window.addEventListener('load', () => navigate('home'));

  return { register, navigate, markDone };
})();
