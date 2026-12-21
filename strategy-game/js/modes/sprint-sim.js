Game.register('sprint-sim', (container) => {
  let sprint = 0;

  const sprints = [
    {
      num: 1, tax: 'ISS', pct: 11,
      code: `public class ISS implements TaxTypeStrategy {\n    @Override\n    public BigDecimal calculate(BigDecimal amount) {\n        return amount.multiply(BigDecimal.valueOf(11))\n                     .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);\n    }\n}`,
      question: 'Você precisou modificar TaxCalculator ou alguma classe existente?',
      answer: 'Não. Apenas criou ISS.java. TaxCalculator, TaxTypeStrategy e TaxController não foram tocados. OCP respeitado.'
    },
    {
      num: 2, tax: 'ICMS', pct: 4,
      code: `public class ICMS implements TaxTypeStrategy {\n    @Override\n    public BigDecimal calculate(BigDecimal amount) {\n        return amount.multiply(BigDecimal.valueOf(4))\n                     .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);\n    }\n}`,
      question: 'Você modificou algum código existente?',
      answer: 'Não. Apenas criou ICMS.java. Dois impostos, duas classes criadas, zero modificações. O padrão está funcionando.'
    },
    {
      num: 3, tax: 'IPI', pct: 15,
      code: `public class IPI implements TaxTypeStrategy {\n    @Override\n    public BigDecimal calculate(BigDecimal amount) {\n        return amount.multiply(BigDecimal.valueOf(15))\n                     .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);\n    }\n}\n\n// No TaxController, o switch cresceu:\nTaxTypeStrategy taxStrategy = switch (taxType) {\n    case "ISS"  -> new ISS();\n    case "ICMS" -> new ICMS();\n    case "IPI"  -> new IPI();  // ← novo case\n    default     -> throw new IllegalArgumentException(...);\n};`,
      question: 'O switch no TaxController cresceu. Isso viola OCP?',
      answer: 'Sim. Cada novo imposto adiciona um case ao switch. Strategy resolve o problema das CLASSES de cálculo, mas o ponto de seleção (o switch) ainda viola OCP. Factory Pattern é a solução: TaxStrategyFactory.get(taxType).'
    },
    {
      num: 4, tax: 'COFINS', pct: 3,
      code: `public class COFINS implements TaxTypeStrategy {\n    @Override\n    public BigDecimal calculate(BigDecimal amount) {\n        return amount.multiply(BigDecimal.valueOf(3))\n                     .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);\n    }\n}\n\n// Como eliminar o switch?\n// TaxStrategyFactory.get(taxType) →\n//   retorna a Concrete Strategy sem if/switch no Controller`,
      question: 'Como eliminar o switch do TaxController?',
      answer: 'Factory Pattern. TaxStrategyFactory.get("COFINS") devolve new COFINS() sem expor o switch ao Controller. Adicionar um novo imposto = criar a classe + registrar na Factory. O Controller nunca muda.'
    },
  ];

  function render() {
    const taxesDone = sprints.slice(0, sprint + 1).map(s => s.tax);
    const stepsHtml = sprints.map((s, i) => {
      const state = i < sprint ? 'done' : i === sprint ? 'active' : '';
      return `
        <div class="sprint-step ${state}">
          <span class="sprint-badge">Sprint ${s.num}</span>
          <strong>${s.tax} (${s.pct}%)</strong>
          ${state !== '' ? `<pre style="margin-top:0.5rem;font-size:12px;background:#0d0d1a;padding:0.75rem;border-radius:6px;overflow-x:auto"><code class="language-java">${escapeHtml(s.code)}</code></pre>` : ''}
          ${state === 'active' ? `
            <p class="mt-1"><strong>${s.question}</strong></p>
            <div class="btn-row">
              <button class="btn btn-primary" onclick="sprintReveal(${i})">Ver resposta</button>
            </div>
            <div class="reveal-box" id="sprint-reveal-${i}">
              <p>${s.answer}</p>
              ${i < sprints.length - 1
                ? `<div class="btn-row mt-1"><button class="btn btn-primary" onclick="sprintNext()">Sprint ${i+2}: ${sprints[i+1].tax} →</button></div>`
                : `<div class="card mt-2" style="text-align:center"><p><strong>4 sprints. 4 impostos. Zero modificações nas classes de cálculo.</strong></p><p class="text-muted mt-1">Isso é OCP na prática.</p><div class="btn-row" style="justify-content:center"><button class="btn btn-secondary" onclick="Game.navigate('sprint-sim')">Recomeçar</button></div></div>`}
            </div>` : ''}
        </div>`;
    }).join('');

    container.innerHTML = `
      <h1>🏃 Simulador de Sprints</h1>
      <h2>Sistema Tributário — OCP na prática</h2>
      <div class="card mb-2">
        <p class="text-muted">Impostos implementados: <strong>${taxesDone.join(', ')}</strong></p>
      </div>
      ${stepsHtml}`;

    Prism.highlightAll();
  }

  window.sprintReveal = (i) => {
    document.getElementById(`sprint-reveal-${i}`).classList.add('visible');
  };

  window.sprintNext = () => {
    sprint++;
    render();
    if (sprint === sprints.length - 1) Game.markDone('sprint-sim');
  };

  render();
});
