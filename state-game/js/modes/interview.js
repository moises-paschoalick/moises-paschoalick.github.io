Game.register('interview', (container) => {
  const questionsHtml = INTERVIEW_QUESTIONS.map((item, i) => {
    const codeBlock = item.code ? `
      <pre style="margin:0.75rem 0"><code class="language-java">${escapeHtml(item.code)}</code></pre>` : '';
    return `
      <div class="interview-q">
        <h3>${i + 1}. ${item.q}</h3>
        ${codeBlock}
        <button class="btn btn-outline" onclick="ivReveal(${i})">Revelar resposta</button>
        <div class="reveal-box" id="iv-${i}">
          <p style="line-height:1.7">${item.a}</p>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <h1>🎤 Modo Entrevista</h1>
    <h2>Perguntas sobre State com código real</h2>
    <p class="text-muted mb-2">Tente responder mentalmente antes de revelar.</p>
    ${questionsHtml}`;

  window.ivReveal = (i) => {
    document.getElementById(`iv-${i}`).classList.add('visible');
    Prism.highlightAll();
    if (i === INTERVIEW_QUESTIONS.length - 1) Game.markDone('interview');
  };
});
