Game.register('interview', (container) => {
  const questions = [
    {
      q: 'Quando usar o padrão Strategy?',
      a: 'Quando há algoritmos intercambiáveis que precisam ser selecionados em tempo de execução. Exemplos: cálculo de impostos (ISS/ICMS/IPI), formas de pagamento (PIX/cartão/boleto), formas de frete (aéreo/terrestre/marítimo).'
    },
    {
      q: 'O que é o erro clássico do Context?',
      a: 'Criar o Context (TaxCalculator), injetar a Strategy com setTaxType(), mas chamar <code>taxStrategy.calculate()</code> diretamente em vez de <code>serviceTaxCalculator.calculate()</code>. O Context recebe a injeção mas é ignorado na execução. Vira um campo sem uso.'
    },
    {
      q: 'Context é obrigatório no Strategy?',
      a: 'Não. <code>CodigoComStrategy.java</code> usa Context via constructor e é válido. <code>TaxController</code> pode chamar a Strategy direto — também válido. Context agrega valor quando há estado compartilhado entre chamadas ou comportamento extra a centralizar (logging, retry, validação).'
    },
    {
      q: 'Strategy elimina TODOS os ifs do sistema?',
      a: 'Não. Remove os ifs da EXECUÇÃO (as classes ISS, ICMS não têm if). Mas o ponto de SELEÇÃO permanece — o switch no TaxController ainda existe. Factory Pattern é que elimina o switch: <code>TaxStrategyFactory.get(taxType)</code>.'
    },
    {
      q: 'Qual a diferença entre Strategy e State?',
      a: '<strong>Strategy:</strong> comportamento escolhido externamente pelo Client. Algoritmos intercambiáveis. O objeto não muda de estado.<br><br><strong>State:</strong> comportamento muda automaticamente conforme estado interno do objeto. Transições são automáticas. Ex: pedido Criado → Pago → Enviado.'
    },
    {
      q: 'Qual a diferença entre Strategy e Template Method?',
      a: '<strong>Strategy</strong> usa composição: a variação de algoritmo é injetada como dependência. Mais flexível — troca em runtime.<br><br><strong>Template Method</strong> usa herança: a classe base define o esqueleto, subclasses preenchem as etapas. Menos flexível — decidido em compile time.'
    },
    {
      q: 'O switch no TaxController viola qual princípio? Como resolver?',
      a: 'Viola OCP — cada novo imposto obriga a abrir e editar o switch. Solução: <strong>Factory Pattern</strong>.<br><br><code>TaxTypeStrategy strategy = TaxStrategyFactory.get(taxType);</code><br><br>A Factory encapsula o switch. O Controller nunca mais muda ao adicionar impostos.'
    },
    {
      q: 'Constructor injection vs setter injection no Context — qual usar?',
      a: '<strong>Constructor:</strong> strategy definida na criação, imutável. Mais seguro, mais testável. Preferível quando a strategy não muda.<br><br><strong>Setter</strong> (<code>setTaxType()</code>): permite trocar a strategy em runtime. Útil quando o mesmo Context precisa executar diferentes strategies ao longo do tempo.'
    },
  ];

  const questionsHtml = questions.map((item, i) => `
    <div class="interview-q">
      <h3>${i + 1}. ${item.q}</h3>
      <button class="btn btn-outline" onclick="ivReveal(${i})">Revelar resposta</button>
      <div class="reveal-box" id="iv-${i}">
        <p>${item.a}</p>
      </div>
    </div>`).join('');

  container.innerHTML = `
    <h1>🎤 Modo Entrevista</h1>
    <h2>Perguntas clássicas sobre Strategy, Context e Factory</h2>
    <p class="text-muted mb-2">Tente responder mentalmente antes de revelar.</p>
    ${questionsHtml}`;

  window.ivReveal = (i) => {
    document.getElementById(`iv-${i}`).classList.add('visible');
    if (i === questions.length - 1) Game.markDone('interview');
  };
});
