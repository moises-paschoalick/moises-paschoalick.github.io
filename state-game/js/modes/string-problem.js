Game.register('string-problem', (container) => {
  container.innerHTML = `
    <h1>⚠️ O Problema do String</h1>
    <h2>O que silenciosamente quebra sem o padrão State</h2>

    <div class="two-panels">
      <div class="panel panel-wrong">
        <p class="panel-label">❌ Sem State — estado como String</p>
        <pre><code class="language-java">${escapeHtml(STATE_CODE.beforePattern.pedido)}</code></pre>
      </div>
      <div class="panel panel-right">
        <p class="panel-label">✓ Com State — estado como objeto</p>
        <pre><code class="language-java">${escapeHtml(STATE_CODE.afterPattern.pedidoContext)}</code></pre>
      </div>
    </div>

    <div class="card">
      <h3>O problema</h3>
      <pre><code class="language-java">${escapeHtml(STATE_CODE.beforePattern.controller)}</code></pre>
    </div>

    <div class="card">
      <p style="font-size:1rem;font-weight:600;margin-bottom:1rem">
        O que pode acontecer na linha <code>pedido.setEstado("ENTREGUE")</code> (painel esquerdo) que é
        <strong>impossível</strong> com o padrão State?
      </p>
      <div class="btn-row">
        <button class="btn btn-primary" onclick="spReveal()">Revelar análise</button>
      </div>
      <div class="reveal-box" id="spReveal">
        <div class="answer-line answer-bad">
          <span><code>pedido.setEstado("ENTREGUE")</code> coloca o objeto no estado ENTREGUE sem que o pedido tenha sido preparado ou enviado. Sem exceção. Sem aviso.</span>
        </div>
        <div class="answer-line answer-bad">
          <span>Qualquer lugar do sistema pode forçar qualquer transição — o <code>Pedido</code> não tem como se proteger. A lógica de "o que é permitido" vaza para quem usa.</span>
        </div>
        <div class="answer-line answer-ok">
          <span>Com State, <code>Realizado.finalizarEntrega()</code> lança <code>IllegalStateException</code>. A transição inválida é impossível — o próprio estado rejeita.</span>
        </div>
        <div class="answer-line answer-ok">
          <span>Adicionar um novo estado? Cria uma classe. O compilador garante que ela implementa o contrato. Nenhum código existente muda.</span>
        </div>
        <div class="flow-diagram mt-2">
          <span class="flow-step">Realizado</span><br>
          <span class="flow-arrow">  ├─→ preparar()       </span><span class="flow-ok">→ Preparando ✓</span><br>
          <span class="flow-arrow">  └─→ finalizarEntrega()</span><span class="flow-error"> → IllegalStateException ✗</span><br>
          <span class="flow-step">Preparando</span><br>
          <span class="flow-arrow">  ├─→ iniciarEntrega() </span><span class="flow-ok">→ EntregaIniciada ✓</span><br>
          <span class="flow-arrow">  └─→ cancelar()       </span><span class="flow-ok">→ Cancelado ✓</span><br>
          <span class="flow-step">EntregaIniciada</span><br>
          <span class="flow-arrow">  └─→ finalizarEntrega()</span><span class="flow-ok">→ EntregaFinalizada ✓</span>
        </div>
      </div>
    </div>`;

  window.spReveal = () => {
    document.getElementById('spReveal').classList.add('visible');
    Game.markDone('string-problem');
  };
});
