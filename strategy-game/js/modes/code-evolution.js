Game.register('code-evolution', (container) => {
  let phase = 0;

  const phases = [
    {
      title: 'Fase 1 — O Código Ruim (CodigoSemStrategy.java)',
      subtitle: 'Antes de qualquer padrão. O if/if/if original.',
      content: () => `
        <pre><code class="language-java">${escapeHtml(CODE.semStrategy)}</code></pre>
        <p class="mt-2">Identifique os problemas:</p>
        <ul class="checklist" id="checkProblems">
          <li><label><input type="checkbox" value="ocp"> OCP violado — adicionar COFINS exige abrir esta classe</label></li>
          <li><label><input type="checkbox" value="srp"> SRP violado — esta classe muda por vários motivos (cada percentual, cada novo imposto)</label></li>
          <li><label><input type="checkbox" value="prim"> Obsessão por tipos primitivos — String mágica "ICMS", "ISS" sem type safety</label></li>
          <li><label><input type="checkbox" value="grow"> Classe vai crescer infinitamente com novos impostos</label></li>
        </ul>
        <div class="btn-row">
          <button class="btn btn-secondary" onclick="checkProblems()">Verificar</button>
        </div>
        <div class="reveal-box" id="problemReveal">
          <div class="answer-line answer-ok">OCP: correto. Cada novo imposto obriga a modificar esta classe.</div>
          <div class="answer-line answer-ok">SRP: correto. Um único motivo para mudar? Não — muda quando o percentual muda, quando um tipo novo entra, quando a lógica de cálculo muda.</div>
          <div class="answer-line answer-ok">Tipos primitivos: correto. String mágica = sem autocomplete, sem typo safety, runtime error se errar.</div>
          <div class="answer-line answer-ok">Crescimento: correto. O próximo imposto será mais um if.</div>
        </div>`,
      afterRender: () => {
        window.checkProblems = () => {
          document.getElementById('problemReveal').classList.add('visible');
        };
      }
    },
    {
      title: 'Fase 2 — A Interface (TaxTypeStrategy.java)',
      subtitle: 'O contrato é definido. Todos os algoritmos falarão a mesma língua.',
      content: () => `
        <pre><code class="language-java">${escapeHtml(CODE.taxTypeStrategy)}</code></pre>
        <div class="flow-diagram">
          <span class="flow-step">TaxTypeStrategy</span><br>
          <span class="flow-arrow">    ↓ implementado por</span><br>
          <span class="flow-step">ISS &nbsp;| ICMS | IPI</span>
        </div>
        <p class="mt-2 text-muted">Agora cada imposto <em>precisa</em> implementar <code>calculate(BigDecimal amount)</code>. O compilador garante o contrato.</p>`
    },
    {
      title: 'Fase 3 — Concrete Strategies (ISS, ICMS, IPI)',
      subtitle: 'Cada algoritmo em sua própria classe. Uma única responsabilidade.',
      content: () => `
        <pre><code class="language-java">${escapeHtml(CODE.concreteStrategies)}</code></pre>
        <div class="card mt-2">
          <p>Quantas classes precisamos criar para adicionar <strong>COFINS</strong>?</p>
          <button class="btn btn-outline mt-1" onclick="this.replaceWith(document.createTextNode('1 classe. Zero modificações no código existente. OCP respeitado.'))">Revelar</button>
        </div>`
    },
    {
      title: 'Fase 4 — O Context (TaxCalculator.java)',
      subtitle: 'Armazena e delega. Não sabe qual imposto está por baixo.',
      content: () => `
        <pre><code class="language-java">${escapeHtml(CODE.taxCalculator)}</code></pre>
        <div class="flow-diagram">
          <span class="flow-step">TaxCalculator.setTaxType(strategy)</span><br>
          <span class="flow-arrow">    ↓</span><br>
          <span class="flow-step">TaxCalculator.calculate(amount)</span><br>
          <span class="flow-arrow">    ↓ delega para</span><br>
          <span class="flow-step">ISS.calculate(amount)</span>
        </div>`
    },
    {
      title: 'Fase 5 — O Erro do Commit 2 ⚠️',
      subtitle: 'commit 003aef4 — "apply Strategy Pattern"',
      content: () => `
        <div class="two-panels">
          <div>
            <p class="panel-label">O que foi feito</p>
            <pre><code class="language-java">${escapeHtml(CODE.commit2)}</code></pre>
          </div>
          <div>
            <p class="panel-label">O que deveria ser</p>
            <div class="flow-diagram">
              <span class="flow-step">TaxController</span><br>
              <span class="flow-arrow">    ↓ switch</span><br>
              <span class="flow-ok">serviceTaxCalculator.setTaxType(strategy)</span><br>
              <span class="flow-arrow">    ↓</span><br>
              <span class="flow-ok">serviceTaxCalculator.calculate(amount)</span><br>
              <span class="flow-arrow">    ↓</span><br>
              <span class="flow-step">ISS.calculate()</span>
            </div>
          </div>
        </div>
        <div class="reveal-box visible">
          <div class="answer-line answer-warn">TaxCalculator existe como campo mas nunca aparece no fluxo de chamadas.</div>
          <div class="answer-line answer-bad"><code>taxStrategy.calculate(amount)</code> chama o algoritmo diretamente — o Context é ignorado.</div>
          <div class="answer-line answer-ok">O polimorfismo funciona? Sim. É Strategy? Sim. Mas o Context virou um campo sem uso.</div>
        </div>`
    },
    {
      title: 'Fase 6 — O Meio-Erro do Commit 3 ⚠️⚠️',
      subtitle: 'commit ab83249 — "fix: ajust using context strategy"',
      content: () => `
        <div class="two-panels">
          <div class="panel panel-wrong">
            <p class="panel-label">O comentário no código dizia ✓</p>
            <div class="flow-diagram" style="font-size:12px">
              <span>// O Fluxo correto do Strategy</span><br>
              <span>// Controller</span><br>
              <span class="flow-arrow">//     ↓</span><br>
              <span>// switch</span><br>
              <span class="flow-arrow">//     ↓</span><br>
              <span class="flow-ok">// TaxCalculator.setStrategy()</span><br>
              <span class="flow-arrow">//     ↓</span><br>
              <span class="flow-ok">// TaxCalculator.calculate()</span><br>
              <span class="flow-arrow">//     ↓</span><br>
              <span>// ISS.calculate()</span>
            </div>
          </div>
          <div class="panel panel-wrong">
            <p class="panel-label">O código fazia ✗</p>
            <pre style="font-size:12px; background:#0d0d1a; border-radius:6px; padding:0.75rem; overflow-x:auto"><code class="language-java">serviceTaxCalculator.setTaxType(taxStrategy);
<span class="highlight-red">BigDecimal tax = taxStrategy.calculate(amount);</span>
<span style="color:#8892a4">// ↑ deveria ser:
// serviceTaxCalculator.calculate(amount)</span></code></pre>
          </div>
        </div>
        <div class="reveal-box visible">
          <div class="answer-line answer-ok"><code>setTaxType()</code> foi adicionado — meio caminho certo.</div>
          <div class="answer-line answer-bad"><code>taxStrategy.calculate(amount)</code> ainda chama a Strategy diretamente. O Context recebeu a injeção mas não foi usado para calcular.</div>
          <div class="answer-line answer-warn">O comentário descrevia o fluxo correto. O código não seguia o comentário.</div>
        </div>
        <p class="mt-2 text-muted">Próximo: veja as duas formas corretas de resolver →</p>`
    },
  ];

  function render() {
    const p = phases[phase];
    container.innerHTML = `
      <div class="phase-nav">
        <button class="btn btn-outline" onclick="evolStep(-1)" ${phase === 0 ? 'disabled' : ''}>← Anterior</button>
        <span class="phase-counter">Fase ${phase + 1} de ${phases.length}</span>
        <button class="btn btn-primary" onclick="evolStep(1)" ${phase === phases.length - 1 ? 'disabled' : ''}>Próxima →</button>
      </div>
      <h1>${p.title}</h1>
      <h2>${p.subtitle}</h2>
      <div class="card">${p.content()}</div>`;

    if (p.afterRender) p.afterRender();
    Prism.highlightAll();

    if (phase === phases.length - 1) {
      Game.markDone('code-evolution');
    }
  }

  window.evolStep = (dir) => {
    phase = Math.max(0, Math.min(phases.length - 1, phase + dir));
    render();
  };

  render();
});

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
