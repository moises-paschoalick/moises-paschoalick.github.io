Game.register('quiz', (container) => {
  let current = 0;
  let score = 0;
  let answered = false;

  function render() {
    if (current >= QUIZ.length) {
      renderScore();
      return;
    }
    const q = QUIZ[current];
    const opts = q.options.map((o, i) => `
      <li class="quiz-option" data-idx="${i}">${o}</li>`).join('');

    container.innerHTML = `
      <div class="phase-nav">
        <span class="phase-counter">Pergunta ${current + 1} de ${QUIZ.length}</span>
        <span class="text-muted">Score: ${score}</span>
      </div>
      <h1>Quiz de Papéis</h1>
      <div class="card">
        <h3>${q.q}</h3>
        <ul class="quiz-options" id="quizOptions">${opts}</ul>
        <div class="quiz-feedback" id="quizFeedback"></div>
        <div class="btn-row" id="quizNext" style="display:none">
          <button class="btn btn-primary" onclick="quizNext()">Próxima →</button>
        </div>
      </div>`;

    document.getElementById('quizOptions').addEventListener('click', e => {
      if (answered) return;
      const li = e.target.closest('.quiz-option');
      if (!li) return;
      answered = true;
      const idx = parseInt(li.dataset.idx);
      const correct = idx === q.answer;
      if (correct) score++;

      document.querySelectorAll('.quiz-option').forEach((el, i) => {
        if (i === q.answer) el.classList.add('correct');
        else if (i === idx && !correct) el.classList.add('wrong');
      });

      const fb = document.getElementById('quizFeedback');
      fb.className = `quiz-feedback show ${correct ? 'ok' : 'err'}`;
      fb.innerHTML = (correct ? '✔ Correto! ' : '✗ Não era esse. ') + q.explanation;
      document.getElementById('quizNext').style.display = 'flex';
    });
  }

  function renderScore() {
    const pct = Math.round((score / QUIZ.length) * 100);
    container.innerHTML = `
      <h1>Quiz de Papéis</h1>
      <div class="card score-display">
        <div class="score-number">${score}/${QUIZ.length}</div>
        <div class="score-label">${pct}% de acertos</div>
        <p class="mt-2 text-muted">${pct >= 80 ? 'Excelente! Você domina os papéis do padrão.' : pct >= 60 ? 'Bom! Revise os pontos errados.' : 'Continue praticando. Tente os flashcards também.'}</p>
        <div class="btn-row" style="justify-content:center">
          <button class="btn btn-primary" onclick="Game.navigate('quiz')">Tentar novamente</button>
          <button class="btn btn-secondary" onclick="Game.navigate('flashcards')">Ir para Flashcards</button>
        </div>
      </div>`;
    Game.markDone('quiz');
  }

  window.quizNext = () => {
    current++;
    answered = false;
    render();
  };

  render();
});
