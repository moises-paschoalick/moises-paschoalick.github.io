Game.register('context-error', (container) => {
  container.innerHTML = `
    <h1>⚠️ O Erro do Context</h1>
    <h2>A cena central: Context criado mas não utilizado corretamente</h2>

    <div class="two-panels">
      <div class="panel panel-wrong">
        <p class="panel-label">Opção A — Sem Context (simplificada)</p>
        <pre><code class="language-java">${escapeHtml(CODE.opcaoA)}</code></pre>
        <div class="flow-diagram mt-1">
          <span class="flow-step">Client</span><br>
          <span class="flow-arrow">  ↓</span><br>
          <span class="flow-step">TaxCalculatorContext</span><br>
          <span class="flow-arrow">  ↓ constructor injection</span><br>
          <span class="flow-step">context.calculate()</span><br>
          <span class="flow-arrow">  ↓</span><br>
          <span class="flow-step">ICMSStrategy.calculate()</span>
        </div>
        <p class="text-muted mt-1" style="font-size:12px">✓ Context usado via constructor. Correto e direto.</p>
      </div>

      <div class="panel panel-right">
        <p class="panel-label">Opção B — Com Context via setter (GoF)</p>
        <pre><code class="language-java">${escapeHtml(CODE.opcaoB)}</code></pre>
        <div class="flow-diagram mt-1">
          <span class="flow-step">TaxController</span><br>
          <span class="flow-arrow">  ↓ switch</span><br>
          <span class="flow-ok">serviceTaxCalculator.setTaxType(strategy)</span><br>
          <span class="flow-arrow">  ↓</span><br>
          <span class="flow-ok">serviceTaxCalculator.calculate(amount)</span><br>
          <span class="flow-arrow">  ↓</span><br>
          <span class="flow-step">ISS.calculate()</span>
        </div>
        <p class="text-muted mt-1" style="font-size:12px">✓ Context usado via setter. GoF clássico.</p>
      </div>
    </div>

    <div class="card">
      <h3>O Erro que ocorreu</h3>
      <pre><code class="language-java">${escapeHtml(CODE.commit3)}</code></pre>
      <div class="btn-row">
        <button class="btn btn-primary" onclick="document.getElementById('errorReveal').classList.add('visible')">
          Revelar análise
        </button>
      </div>
      <div class="reveal-box" id="errorReveal">
        <div class="answer-line answer-ok">Funcionalmente: <strong>CORRETO</strong> — o polimorfismo funciona, ISS.calculate() é chamado</div>
        <div class="answer-line answer-ok">É Strategy: <strong>SIM</strong> — TaxTypeStrategy + ISS/ICMS/IPI = padrão implementado</div>
        <div class="answer-line answer-bad">Arquiteturalmente: <strong>TaxCalculator virou um campo inútil</strong> — setTaxType() é chamado mas calculate() ainda usa taxStrategy diretamente</div>
        <br>
        <p><strong>Duas decisões válidas a partir daqui:</strong></p>
        <p>🔹 <strong>Opção A:</strong> Remove TaxCalculator — Client usa Strategy direto (mais simples)</p>
        <p>🔹 <strong>Opção B:</strong> Corrige para <code>serviceTaxCalculator.calculate(amount)</code> (GoF clássico)</p>
        <br>
        <pre><code class="language-java">${escapeHtml(CODE.commit3Correto)}</code></pre>
      </div>
    </div>

    <div class="card">
      <h3>Por que o código funcionou mesmo com o erro?</h3>
      <div class="flow-diagram">
        <span class="flow-step">taxStrategy.calculate(amount)</span><br>
        <span class="flow-arrow">  ↓ Java resolve via polimorfismo</span><br>
        <span class="flow-step">ISS.calculate(amount)</span><br>
        <span class="flow-arrow">  ↓</span><br>
        <span class="flow-ok">Resultado correto ✓</span>
      </div>
      <p class="mt-2 text-muted">Polimorfismo garante que a chamada na interface chega à implementação concreta. O erro não era funcional — era arquitetural. O Context ficou de fora do fluxo de execução.</p>
    </div>`;

  Prism.highlightAll();
  Game.markDone('context-error');
});
