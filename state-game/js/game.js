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
      { mode: 'string-problem',  icon: '⚠️', title: 'O Problema do String',  desc: 'O que silenciosamente quebra sem o padrão State' },
      { mode: 'order-simulator', icon: '🎮', title: 'Simulador de Pedido',   desc: 'Navegue o state machine — veja o Java em execução' },
      { mode: 'diagram',         icon: '🗺️', title: 'Diagrama UML',          desc: 'Estrutura do padrão — toque em cada classe' },
      { mode: 'drag-drop',       icon: '🖱️', title: 'Arrastar e Soltar',     desc: 'Monte os papéis GoF com as classes reais' },
      { mode: 'error-hunt',      icon: '🔍', title: 'Caça ao Erro',          desc: 'Encontre os problemas do setEstado(String)' },
      { mode: 'flashcards',      icon: '🃏', title: 'Flashcards',            desc: 'Código na frente, explicação no verso' },
      { mode: 'interview',       icon: '🎤', title: 'Modo Entrevista',       desc: 'Perguntas clássicas sobre State com código' },
    ].map(c => `
      <div class="home-card" onclick="Game.navigate('${c.mode}')">
        <div class="home-card-icon">${c.icon}</div>
        <div class="home-card-title">${c.title}</div>
        <div class="home-card-desc">${c.desc}</div>
      </div>`).join('');

    container.innerHTML = `
      <h1>State Game</h1>
      <p class="text-muted">Aprenda o padrão State com o sistema de pedidos real — do <code>setEstado("PREPARANDO")</code> sem proteção até o objeto que sabe o que pode e o que não pode fazer.</p>
      ${reviewHtml}
      <div class="home-grid">${cards}</div>`;
  }

  function modeLabel(name) {
    const labels = {
      'string-problem':  '⚠️ O Problema do String',
      'order-simulator': '🎮 Simulador de Pedido',
      'diagram':         '🗺️ Diagrama UML',
      'drag-drop':       '🖱️ Arrastar e Soltar',
      'error-hunt':      '🔍 Caça ao Erro',
      'flashcards':      '🃏 Flashcards',
      'interview':       '🎤 Modo Entrevista',
    };
    return labels[name] || name;
  }

  modeList.addEventListener('click', e => {
    const item = e.target.closest('.mode-item');
    if (item) navigate(item.dataset.mode);
  });

  SpacedReview.getAllDone().forEach(m => {
    const el = document.querySelector(`[data-mode="${m}"]`);
    if (el) el.classList.add('done');
  });

  window.addEventListener('load', () => navigate('home'));

  return { register, navigate, markDone };
})();

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
