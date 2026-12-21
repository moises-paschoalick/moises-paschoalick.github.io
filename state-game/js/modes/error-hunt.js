Game.register('error-hunt', (container) => {
  const problems = [
    { id: 'encapsulamento', label: '<code>setEstado(String)</code> expõe os internals do Pedido — viola encapsulamento' },
    { id: 'invalido',       label: 'Transição <code>REALIZADO → ENTREGUE</code> é possível na linha 23 sem nunca ter preparado o pedido' },
    { id: 'srp',            label: 'Lógica de transição de estados no Controller — viola SRP (o Controller não deveria conhecer os estados)' },
    { id: 'extensao',       label: 'Adicionar novo estado (ex: DEVOLVIDO) exige caçar todos os <code>setEstado()</code> no sistema' },
  ];

  container.innerHTML = `
    <h1>🔍 Caça ao Erro</h1>
    <h2>Encontre os problemas deste código sem o padrão State</h2>

    <div class="card">
      <pre><code class="language-java">${escapeHtml(STATE_CODE.errorHuntCode)}</code></pre>
    </div>

    <div class="card">
      <p style="font-weight:600;margin-bottom:1rem">Marque os problemas que você identifica:</p>
      <ul class="checklist">
        ${problems.map(p => `
          <li>
            <label style="display:flex;align-items:flex-start;gap:0.75rem;cursor:pointer">
              <input type="checkbox" id="prob-${p.id}" style="margin-top:3px;flex-shrink:0">
              <span>${p.label}</span>
            </label>
          </li>`).join('')}
      </ul>
      <div class="btn-row mt-2">
        <button class="btn btn-primary" onclick="ehReveal()">Revelar gabarito</button>
      </div>
      <div class="reveal-box" id="ehResult"></div>
    </div>`;

  window.ehReveal = () => {
    const resultEl = document.getElementById('ehResult');
    resultEl.classList.add('visible');
    resultEl.innerHTML = `
      <div class="answer-line answer-bad">
        <span><strong>Encapsulamento:</strong> <code>setEstado(String)</code> permite qualquer string — o Pedido não pode se defender. Sem State, qualquer código pode forçar qualquer transição.</span>
      </div>
      <div class="answer-line answer-bad">
        <span><strong>Estado inválido (linha 23):</strong> <code>pedido.setEstado("ENTREGUE")</code> diretamente, sem preparar nem despachar. Silencioso, sem exceção.</span>
      </div>
      <div class="answer-line answer-bad">
        <span><strong>SRP:</strong> o Controller conhece "PREPARANDO", "EM_ENTREGA", "ENTREGUE", "CANCELADO" — nomes de estado que são detalhe interno do domínio. Isso vaza para a camada errada.</span>
      </div>
      <div class="answer-line answer-bad">
        <span><strong>Extensão:</strong> adicionar "DEVOLVIDO" exige um grep em todo o projeto para encontrar todos os <code>setEstado()</code> e <code>getEstado().equals()</code> que precisam tratar o novo estado.</span>
      </div>
      <hr style="border-color:#2a2a4a;margin:1rem 0">
      <div class="answer-line answer-ok">
        <span>Com State, cada problema desaparece: o Pedido delega para o estado, que decide o que pode; transições inválidas lançam exceção; o Controller não conhece estados internos; adicionar estado é criar uma classe.</span>
      </div>`;
    Game.markDone('error-hunt');
  };
});
