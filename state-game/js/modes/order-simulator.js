Game.register('order-simulator', (container) => {
  let currentState = 'realizado';
  let challengeMode = false;
  let challengeErrors = 0;

  const stateLabels = {
    realizado:        'Realizado',
    preparando:       'Preparando',
    entregaIniciada:  'EntregaIniciada',
    entregaFinalizada:'EntregaFinalizada',
    cancelado:        'Cancelado',
  };

  const operations = [
    { key: 'preparar',        label: 'preparar()' },
    { key: 'inicarEntrega',   label: 'iniciarEntrega()' },
    { key: 'finalizarEntrega',label: 'finalizarEntrega()' },
    { key: 'cancelar',        label: 'cancelarPedido()' },
  ];

  function highlightCode(code, line, type) {
    const cssClass = type === 'valid' ? 'highlight-green' : 'highlight-red';
    const escaped = escapeHtml(code);
    const escapedLine = escapeHtml(line);
    return escaped.replace(
      escapedLine,
      `<mark class="${cssClass}">${escapedLine}</mark>`
    );
  }

  function render() {
    const stateLabel = stateLabels[currentState];
    const isFinal = currentState === 'entregaFinalizada' || currentState === 'cancelado';

    const challengeBar = challengeMode ? `
      <div class="challenge-bar">
        <span class="challenge-label">🏆 Desafio: leve o pedido até EntregaFinalizada sem exceções</span>
        <span class="challenge-errors">Erros: <strong>${challengeErrors}</strong></span>
      </div>` : '';

    const opButtons = operations.map(op => `
      <button class="op-btn" onclick="simOp('${op.key}')" id="btn-${op.key}">
        <span style="color:#8892a4;font-size:inherit">pedido.</span>${op.label}
      </button>`).join('');

    container.innerHTML = `
      <h1>🎮 Simulador de Pedido</h1>
      <h2>Toque em uma operação — veja o Java em execução</h2>

      ${challengeBar}

      <div class="state-display">
        <span class="state-display-label">Estado atual:</span>
        <span class="state-display-value" id="stateValue">${stateLabel}</span>
        ${isFinal ? `<span class="state-transition-badge ${currentState === 'entregaFinalizada' ? 'badge-valid' : 'badge-invalid'}">estado final</span>` : ''}
      </div>

      <div class="op-buttons">${opButtons}</div>

      <div class="code-result" id="codeResult">
        <div class="code-result-label" id="codeResultLabel"></div>
        <pre id="codeResultPre"><code id="codeResultCode" class="language-java"></code></pre>
      </div>

      <div class="btn-row">
        <button class="btn btn-outline" onclick="simReset()">↺ Reiniciar</button>
        ${!challengeMode ? `<button class="btn btn-secondary" onclick="simStartChallenge()">🏆 Modo Desafio</button>` : ''}
      </div>

      <div class="reveal-box" id="simResult"></div>`;
  }

  window.simOp = (opKey) => {
    const stateData = STATE_CODE.states[currentState];
    const op = stateData[opKey];
    if (!op) return;

    const resultBox = document.getElementById('codeResult');
    const labelEl = document.getElementById('codeResultLabel');
    const codeEl = document.getElementById('codeResultCode');
    const stateEl = document.getElementById('stateValue');

    // clear previous fired states
    document.querySelectorAll('.op-btn').forEach(b => {
      b.classList.remove('fired-valid', 'fired-invalid');
    });

    const btn = document.getElementById(`btn-${opKey}`);

    if (op.type === 'valid') {
      btn.classList.add('fired-valid');
      labelEl.innerHTML = `<span class="text-green">✓ Transição válida</span> — ${stateLabels[currentState]}.${opKey}()`;
      codeEl.innerHTML = highlightCode(op.code, op.highlightLine, 'valid');
      currentState = op.nextState;
      stateEl.textContent = stateLabels[currentState];

      // update final state badge
      const isFinal = currentState === 'entregaFinalizada' || currentState === 'cancelado';
      const badge = document.querySelector('.state-transition-badge');
      if (isFinal && !badge) {
        const display = document.querySelector('.state-display');
        const newBadge = document.createElement('span');
        newBadge.className = `state-transition-badge ${currentState === 'entregaFinalizada' ? 'badge-valid' : 'badge-invalid'}`;
        newBadge.textContent = 'estado final';
        display.appendChild(newBadge);
      }

      if (challengeMode && currentState === 'entregaFinalizada') {
        simChallengeComplete();
      }
    } else {
      btn.classList.add('fired-invalid');
      labelEl.innerHTML = `<span class="text-red">✗ IllegalStateException</span> — "${op.message}"`;
      codeEl.innerHTML = highlightCode(op.code, op.highlightLine, 'invalid');
      if (challengeMode) challengeErrors++;
      const errEl = document.querySelector('.challenge-errors strong');
      if (errEl) errEl.textContent = challengeErrors;
    }

    resultBox.classList.add('visible');
    Prism.highlightElement(codeEl);
    if (window.innerWidth <= 768) resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  window.simReset = () => {
    currentState = 'realizado';
    challengeErrors = 0;
    render();
  };

  window.simStartChallenge = () => {
    challengeMode = true;
    challengeErrors = 0;
    currentState = 'realizado';
    render();
  };

  window.simChallengeComplete = () => {
    const resultBox = document.getElementById('simResult');
    resultBox.classList.add('visible');
    if (challengeErrors === 0) {
      resultBox.innerHTML = `
        <div class="answer-line answer-ok">Perfeito! Caminho feliz completo sem nenhum erro.</div>
        <div class="answer-line answer-ok">Realizado → Preparando → EntregaIniciada → EntregaFinalizada</div>`;
    } else {
      resultBox.innerHTML = `
        <div class="answer-line answer-warn">Chegou lá com ${challengeErrors} erro(s). O estado sempre protege as transições inválidas.</div>`;
    }
    Game.markDone('order-simulator');
    challengeMode = false;
  };

  render();
});
