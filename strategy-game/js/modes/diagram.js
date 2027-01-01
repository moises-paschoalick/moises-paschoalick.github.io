Game.register('diagram', (container) => {
  // Coordenadas % da imagem para as 5 áreas
  const areas = [
    { id: 1, label: '① Context',            top: '4%',  left: '12%', w: '38%', h: '34%',
      title: 'Context — TaxCalculator',
      text: 'Armazena a strategy no campo <code>taxType</code> e delega via <code>calculate()</code>. Não conhece ISS, ICMS ou IPI diretamente. Método de injeção: <code>setTaxType()</code>.' },
    { id: 2, label: '② Strategy',           top: '5%',  left: '58%', w: '30%', h: '28%',
      title: 'Strategy Interface — TaxTypeStrategy',
      text: 'Define o contrato: <code>BigDecimal calculate(BigDecimal amount)</code>. É a abstração que o Context conhece. Implementada por ISS, ICMS e IPI.' },
    { id: 3, label: '③ ConcreteStrategies', top: '40%', left: '53%', w: '35%', h: '30%',
      title: 'Concrete Strategies — ISS, ICMS, IPI',
      text: 'Cada um implementa <code>TaxTypeStrategy</code> com sua regra de cálculo. Adicionar COFINS = criar nova classe, zero modificações no código existente.' },
    { id: 4, label: '④ Client',             top: '44%', left: '22%', w: '30%', h: '17%',
      title: 'Client — TaxController',
      text: 'Faz o switch para escolher a strategy concreta e a injeta no Context via <code>setTaxType()</code>. Depois chama <code>serviceTaxCalculator.calculate(amount)</code>.' },
    { id: 5, label: '⑤ Código de uso',      top: '63%', left: '7%',  w: '43%', h: '34%',
      title: 'Fluxo correto do Client',
      text: '<code>str = new ISS()</code><br><code>context.setTaxType(str)</code><br><code>context.calculate(amount)</code> ← use o Context, não taxStrategy diretamente.' },
  ];

  const areasHtml = areas.map(a => `
    <div class="diagram-area" data-id="${a.id}"
      style="top:${a.top};left:${a.left};width:${a.w};height:${a.h};">
    </div>`).join('');

  const popupsHtml = areas.map(a => `
    <div class="diagram-popup" id="popup-${a.id}">
      <div class="diagram-popup-title">${a.label}</div>
      <strong>${a.title}</strong>
      <p style="margin-top:0.4rem;font-size:12px">${a.text}</p>
    </div>`).join('');

  container.innerHTML = `
    <h1>🗺️ Diagrama Interativo</h1>
    <h2>Toque nos elementos numerados para ver o mapeamento com o código real</h2>
    <div class="card">
      <p class="text-muted diagram-hint">Arraste o diagrama para o lado para ver tudo.</p>
      <div class="diagram-scroll"><div class="diagram-wrapper">
        <img src="assets/strategy-diagram.webp" alt="Strategy UML Diagram">
        ${areasHtml}
        ${popupsHtml}
      </div></div>
    </div>
    <div class="card mt-2">
      <h3>Mapeamento completo</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <tr style="border-bottom:1px solid #2a2a4a">
          <th style="text-align:left;padding:0.5rem;color:var(--text-muted)">Papel GoF</th>
          <th style="text-align:left;padding:0.5rem;color:var(--text-muted)">Classe real</th>
        </tr>
        ${[
          ['① Context','TaxCalculator'],
          ['② Strategy','TaxTypeStrategy'],
          ['③ ConcreteStrategies','ISS, ICMS, IPI'],
          ['④ Client','TaxController'],
          ['⑤ Código de uso','switch + setTaxType() + calculate()'],
        ].map(([papel,classe]) => `
          <tr style="border-bottom:1px solid #1e1e30">
            <td style="padding:0.5rem;color:var(--accent)">${papel}</td>
            <td style="padding:0.5rem;font-family:var(--font-mono)">${classe}</td>
          </tr>`).join('')}
      </table>
    </div>`;

  // Eventos
  let openPopup = null;
  container.querySelectorAll('.diagram-area').forEach(area => {
    area.addEventListener('click', e => {
      e.stopPropagation();
      const id = area.dataset.id;
      const popup = document.getElementById(`popup-${id}`);
      const rect = area.getBoundingClientRect();
      const wrapper = area.parentElement.getBoundingClientRect();

      if (openPopup && openPopup !== popup) {
        openPopup.classList.remove('open');
      }
      popup.classList.toggle('open');
      openPopup = popup.classList.contains('open') ? popup : null;

      // posiciona popup
      if (popup.classList.contains('open')) {
        const top = rect.bottom - wrapper.top + 8;
        const left = Math.min(rect.left - wrapper.left, wrapper.width - 280);
        popup.style.top = top + 'px';
        popup.style.left = Math.max(0, left) + 'px';
      }
    });
  });

  document.addEventListener('click', () => {
    if (openPopup) { openPopup.classList.remove('open'); openPopup = null; }
  });

  Game.markDone('diagram');
});
