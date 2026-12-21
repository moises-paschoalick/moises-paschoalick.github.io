const QUIZ = [
  {
    q: 'No sistema tributário, quem é o <strong>Context</strong>?',
    options: ['TaxCalculator', 'TaxTypeStrategy', 'TaxController', 'ISS'],
    answer: 0,
    explanation: 'TaxCalculator armazena a strategy (campo <code>taxType</code>) e delega a execução via <code>calculate()</code>. Não sabe se é ISS, ICMS ou IPI.'
  },
  {
    q: 'Quem é a <strong>Strategy interface</strong>?',
    options: ['TaxCalculator', 'TaxTypeStrategy', 'TaxController', 'TaxRequestDTO'],
    answer: 1,
    explanation: 'TaxTypeStrategy define o contrato: <code>BigDecimal calculate(BigDecimal amount)</code>. É a abstração que o Context conhece.'
  },
  {
    q: 'Quem são os <strong>Concrete Strategies</strong>?',
    options: ['TaxCalculator e TaxController', 'ISS, ICMS, IPI', 'TaxTypeStrategy e ISS', 'TaxRequestDTO'],
    answer: 1,
    explanation: 'ISS, ICMS e IPI implementam TaxTypeStrategy cada um com sua regra de cálculo. São os algoritmos intercambiáveis.'
  },
  {
    q: 'Quem é o <strong>Client</strong> do padrão?',
    options: ['TaxCalculator', 'TaxTypeStrategy', 'TaxController', 'ISS'],
    answer: 2,
    explanation: 'TaxController escolhe qual Concrete Strategy usar (o switch) e injeta no Context via setTaxType().'
  },
  {
    q: 'O método para injetar a strategy no Context se chama:',
    options: ['setStrategy()', 'setTaxType()', 'inject()', 'configure()'],
    answer: 1,
    explanation: 'No código real do repositório, o método é <code>setTaxType(TaxTypeStrategy taxType)</code> — não setStrategy().'
  },
  {
    q: 'No commit 2, qual foi o erro arquitetural?',
    options: [
      'ISS não implementou TaxTypeStrategy',
      'TaxCalculator não teve setTaxType() chamado',
      'taxStrategy.calculate() foi chamado direto, bypasando o Context',
      'O switch violou OCP'
    ],
    answer: 2,
    explanation: 'TaxCalculator existia mas nunca aparecia no fluxo. <code>taxStrategy.calculate(amount)</code> chamava o algoritmo diretamente, tornando o Context inútil.'
  },
  {
    q: 'No commit 3, o que mudou em relação ao commit 2?',
    options: [
      'setTaxType() foi adicionado e calculate() passou a usar o Context',
      'setTaxType() foi adicionado mas calculate() ainda chamava taxStrategy diretamente',
      'O switch foi removido',
      'TaxCalculator foi deletado'
    ],
    answer: 1,
    explanation: 'Commit 3 adicionou <code>serviceTaxCalculator.setTaxType(taxStrategy)</code> (correto), mas a linha seguinte ainda era <code>taxStrategy.calculate(amount)</code> (errado).'
  },
  {
    q: 'O switch no TaxController viola qual princípio?',
    options: ['SRP', 'OCP', 'LSP', 'ISP'],
    answer: 1,
    explanation: 'OCP — Open/Closed. Adicionar COFINS obriga a abrir e editar o switch. Factory Pattern resolve isso.'
  },
  {
    q: 'Strategy elimina TODOS os ifs/switch do sistema?',
    options: ['Sim, o switch some completamente', 'Não, o switch permanece no Client', 'Depende do compilador', 'Sim, se usar lambda'],
    answer: 1,
    explanation: 'Strategy remove o if/switch da EXECUÇÃO (as classes de cálculo ficam limpas), mas o ponto de SELEÇÃO permanece no Client. Factory é que elimina o switch de seleção.'
  },
  {
    q: 'Context é obrigatório no padrão Strategy?',
    options: [
      'Sim, sem Context não é Strategy',
      'Não, o Client pode usar a Strategy diretamente',
      'Só em Java com Spring',
      'Sim, é obrigatório no GoF'
    ],
    answer: 1,
    explanation: 'CodigoComStrategy.java usa Context via constructor e é válido. TaxController pode chamar a Strategy direto e também é válido. Context agrega valor quando há estado compartilhado.'
  },
];
