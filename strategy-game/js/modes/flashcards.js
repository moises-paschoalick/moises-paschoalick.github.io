Game.register('flashcards', (container) => {
  let idx = 0;

  function render() {
    const card = FLASHCARDS[idx];
    container.innerHTML = `
      <h1>🃏 Flashcards</h1>
      <h2>Clique na carta para virar</h2>

      <div class="flashcard-scene" onclick="flipCard()">
        <div class="flashcard" id="flashcard">
          <div class="flashcard-face flashcard-front">
            <div>${card.front}</div>
          </div>
          <div class="flashcard-face flashcard-back">
            <div>${card.back}</div>
          </div>
        </div>
      </div>
      <p class="flashcard-hint">Clique na carta para ver a resposta</p>

      <div class="btn-row" style="justify-content:center;margin-top:1.5rem">
        <button class="btn btn-outline" onclick="fcNav(-1)" ${idx === 0 ? 'disabled' : ''}>← Anterior</button>
        <span class="phase-counter">${idx + 1} / ${FLASHCARDS.length}</span>
        <button class="btn btn-primary" onclick="fcNav(1)" ${idx === FLASHCARDS.length - 1 ? 'disabled' : ''}>Próxima →</button>
      </div>

      ${idx === FLASHCARDS.length - 1 ? `
        <div class="card mt-2" style="text-align:center">
          <p class="text-muted">Chegou ao fim das cartas!</p>
          <div class="btn-row" style="justify-content:center;margin-top:0.75rem">
            <button class="btn btn-secondary" onclick="fcRestart()">Recomeçar</button>
            <button class="btn btn-primary" onclick="Game.navigate('quiz')">Ir para o Quiz</button>
          </div>
        </div>` : ''}`;
  }

  window.flipCard = () => {
    document.getElementById('flashcard').classList.toggle('flipped');
  };

  window.fcNav = (dir) => {
    idx = Math.max(0, Math.min(FLASHCARDS.length - 1, idx + dir));
    render();
    if (idx === FLASHCARDS.length - 1) Game.markDone('flashcards');
  };

  window.fcRestart = () => { idx = 0; render(); };

  render();
});
