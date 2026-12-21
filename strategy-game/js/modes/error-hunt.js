Game.register('error-hunt', (container) => {
  const errors = [
    {
      id: 'context-bypass',
      label: 'setTaxType() é chamado mas calculate() ainda usa taxStrategy diretamente, não serviceTaxCalculator',
      correct: true,
      line: 8,
      explanation: 'Linha crítica: <code>taxStrategy.calculate(amount)</code> ignora o Context. Deveria ser <code>serviceTaxCalculator.calculate(amount)</code>.'
    },
    {
      id: 'comment-contradiction',
      label: 'O comentário no código descreve o fluxo correto (TaxCalculator.calculate()) mas o código não segue o comentário',
      correct: true,
      line: -1,
      explanation: 'O comentário dizia: "TaxCalculator.setStrategy() → TaxCalculator.calculate()". O código fazia diferente. Comentário e código em contradição.'
    },
    {
      id: 'ocp-switch',
      label: 'O switch no TaxController viola OCP — adicionar COFINS obriga a abrir este método',
      correct: true,
      line: 3,
      explanation: 'Cada novo imposto adiciona um case. Factory Pattern resolveria: <code>TaxStrategyFactory.get(taxType)</code>.'
    },
    {
      id: 'primitive',
      label: 'Strings mágicas "ISS", "ICMS", "IPI" no switch sem type safety',
      correct: true,
      line: 3,
      explanation: 'Typo em "ICMS" passa pelo compilador e falha em runtime. Um enum ou constante tornaria isso seguro em tempo de compilação.'
    },
  ];

  const linesHtml = CODE.commit3Linhas.map((l, i) => {
    const cls = l.highlight === 'red' ? 'highlight-red' : l.highlight === 'green' ? 'highlight-green' : '';
    const label = l.label ? ` <span style="color:var(--text-muted);font-size:11px">← ${l.label}</span>` : '';
    return `<span class="${cls}" data-line="${i}">${escapeHtml(l.code)}${label}</span>`;
  }).join('\n');

  const checklistHtml = errors.map(e => `
    <li>
      <label style="display:flex;align-items:flex-start;gap:0.75rem;cursor:pointer">
        <input type="checkbox" id="err-${e.id}" style="margin-top:3px">
        <span>${e.label}</span>
      </label>
    </li>`).join('');

  container.innerHTML = `
    <h1>🔍 Caça aos Erros</h1>
    <h2>Analise o commit 3 e marque todos os problemas que encontrar</h2>

    <div class="card">
      <h3>TaxController — commit 3 (ab83249)</h3>
      <pre style="background:#0d0d1a;padding:1rem;border-radius:8px;overflow-x:auto;font-family:var(--font-mono);font-size:13px;line-height:1.8"><code>${linesHtml}</code></pre>
    </div>

    <div class="card">
      <h3>Quais problemas você enxerga?</h3>
      <ul class="checklist">${checklistHtml}</ul>
      <div class="btn-row mt-2">
        <button class="btn btn-primary" onclick="ehCheck()">Verificar</button>
      </div>
      <div class="reveal-box" id="ehResult"></div>
    </div>`;

  window.ehCheck = () => {
    let correct = 0;
    const lines = [];
    errors.forEach(e => {
      const checked = document.getElementById(`err-${e.id}`).checked;
      const ok = checked === e.correct;
      if (ok) correct++;
      if (e.correct && !checked) {
        lines.push(`<div class="answer-line answer-bad"><strong>Não marcado:</strong> ${e.explanation}</div>`);
      } else if (e.correct && checked) {
        lines.push(`<div class="answer-line answer-ok">${e.explanation}</div>`);
      }
    });

    const res = document.getElementById('ehResult');
    res.classList.add('visible');
    res.innerHTML = `
      <div class="answer-line ${correct === errors.length ? 'answer-ok' : 'answer-warn'}">
        ${correct}/${errors.length} identificados corretamente.
      </div>
      ${lines.join('')}`;

    if (correct === errors.length) Game.markDone('error-hunt');
  };
});
