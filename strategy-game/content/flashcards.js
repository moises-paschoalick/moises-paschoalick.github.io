const FLASHCARDS = [
  {
    front: 'O que é o <strong>Context</strong> no Strategy?',
    back: 'Armazena a Strategy e delega a execução.<br><br>No exemplo: <code>TaxCalculator</code> com <code>setTaxType()</code> e <code>calculate()</code>.<br><br>Não conhece ISS, ICMS ou IPI diretamente.'
  },
  {
    front: 'Como ficou o TaxController no <strong>commit 2</strong>?',
    back: 'Context nunca usado.<br><br><code>taxStrategy.calculate(amount)</code> chamado direto.<br><br>TaxCalculator existia como campo mas nunca aparecia no fluxo.'
  },
  {
    front: 'O que havia de errado no <strong>commit 3</strong>?',
    back: '<code>setTaxType()</code> foi adicionado ✓<br><br>Mas ainda havia:<br><code>taxStrategy.calculate(amount)</code> ✗<br><br>Deveria ser:<br><code>serviceTaxCalculator.calculate(amount)</code> ✓'
  },
  {
    front: 'Qual a linha a corrigir no commit 3?',
    back: 'Trocar:<br><code>taxStrategy.calculate(amount)</code><br><br>Por:<br><code>serviceTaxCalculator.calculate(amount)</code><br><br>Uma linha. Context passa a ser usado.'
  },
  {
    front: 'Strategy elimina o <strong>switch</strong> do TaxController?',
    back: 'Não.<br><br>O switch permanece no Client (TaxController).<br><br><strong>Factory Pattern</strong> é que elimina o switch de seleção:<br><code>TaxStrategyFactory.get(taxType)</code>'
  },
  {
    front: 'Strategy resolve qual <strong>SOLID</strong>?',
    back: '<strong>OCP</strong> — Aberto para extensão, fechado para modificação.<br>Adicionar COFINS = criar nova classe, zero modificações.<br><br><strong>SRP</strong> — Cada imposto em sua própria classe com uma única razão para mudar.'
  },
  {
    front: 'Diferença: <strong>Strategy</strong> vs <strong>State</strong>?',
    back: '<strong>Strategy:</strong> comportamento escolhido externamente pelo Client. Algoritmos intercambiáveis.<br><br><strong>State:</strong> comportamento muda automaticamente conforme estado interno. Transições automáticas.'
  },
  {
    front: '<strong>Constructor injection</strong> vs <strong>setter injection</strong> no Context?',
    back: '<strong>Constructor:</strong> strategy imutável após criação. CodigoComStrategy.java usa assim.<br><br><strong>Setter:</strong> permite trocar em runtime. TaxCalculator usa setTaxType(). Mais flexível.'
  },
  {
    front: 'O que o polimorfismo resolve aqui?',
    back: 'Mesmo chamando <code>taxStrategy.calculate()</code> na interface,<br>Java executa dinamicamente <code>ISS.calculate()</code>.<br><br>Isso é Strategy. Mesmo sem Context, o polimorfismo já está funcionando.'
  },
];
