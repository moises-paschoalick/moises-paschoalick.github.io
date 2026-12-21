Game.register('flashcards', (container) => {
  let idx = 0;
  let flipped = false;

  function render() {
    const card = FLASHCARD_DATA[idx];
    container.innerHTML = `
      <h1>🃏 Flashcards</h1>
      <h2>Código na frente — explicação no verso</h2>

      <div class="flashcard-scene" onclick="fcFlip()">
        <div class="flashcard" id="flashcard">
          <div class="flashcard-face flashcard-front">
            <div style="width:100%;text-align:left;font-size:13px">${card.front}</div>
          </div>
          <div class="flashcard-face flashcard-back">
            <div style="width:100%;text-align:left;font-size:14px;line-height:1.6">${card.back}</div>
          </div>
        </div>
      </div>
      <p class="flashcard-hint">Clique na carta para ${flipped ? 'ver o código' : 'ver a explicação'}</p>

      <div class="btn-row" style="justify-content:center;margin-top:1.5rem">
        <button class="btn btn-outline" onclick="fcNav(-1)" ${idx === 0 ? 'disabled' : ''}>← Anterior</button>
        <span class="phase-counter">${idx + 1} / ${FLASHCARD_DATA.length}</span>
        <button class="btn btn-primary" onclick="fcNav(1)" ${idx === FLASHCARD_DATA.length - 1 ? 'disabled' : ''}>Próxima →</button>
      </div>

      ${idx === FLASHCARD_DATA.length - 1 ? `
        <div class="card mt-2" style="text-align:center">
          <p class="text-muted">Chegou ao fim das cartas!</p>
          <div class="btn-row" style="justify-content:center;margin-top:0.75rem">
            <button class="btn btn-secondary" onclick="fcRestart()">Recomeçar</button>
            <button class="btn btn-primary" onclick="Game.navigate('interview')">Ir para Entrevista</button>
          </div>
        </div>` : ''}`;

    if (flipped) {
      const fc = document.getElementById('flashcard');
      if (fc) fc.classList.add('flipped');
    }

    Prism.highlightAll();
  }

  window.fcFlip = () => {
    flipped = !flipped;
    const fc = document.getElementById('flashcard');
    if (fc) fc.classList.toggle('flipped', flipped);
    const hint = document.querySelector('.flashcard-hint');
    if (hint) hint.textContent = flipped ? 'Clique na carta para ver o código' : 'Clique na carta para ver a explicação';
  };

  window.fcNav = (dir) => {
    flipped = false;
    idx = Math.max(0, Math.min(FLASHCARD_DATA.length - 1, idx + dir));
    render();
    if (idx === FLASHCARD_DATA.length - 1) Game.markDone('flashcards');
  };

  window.fcRestart = () => { idx = 0; flipped = false; render(); };

  render();
});
