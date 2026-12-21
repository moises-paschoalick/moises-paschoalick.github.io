const INTERVIEW_QUESTIONS = [
  {
    q: 'Qual a diferença entre Strategy e State se a estrutura de classes é idêntica?',
    code: null,
    a: `<strong>Strategy:</strong> o algoritmo é escolhido <em>externamente</em> pelo cliente. O objeto (Context) recebe a Strategy e não muda de comportamento sozinho.<br><br>
<strong>State:</strong> o comportamento muda <em>automaticamente</em> conforme o estado interno do objeto. O próprio estado atual instala o próximo — o cliente não decide a transição.<br><br>
No Strategy, o notebook escolhe se cobra por hora ou por dia. No State, o pedido passa de Realizado para Preparando porque alguém chamou <code>preparar()</code> — e o estado Realizado é que decide aceitar ou não.`,
  },
  {
    q: 'Por que cada método de EstadoPedido recebe `Pedido pedido` como parâmetro?',
    code: `public interface EstadoPedido {
    void preparar(Pedido pedido);
    void inicarEntrega(Pedido pedido);
    // ...
}`,
    a: `O estado precisa instalar o próximo estado no Pedido. Para isso, precisa chamar <code>pedido.setEstado(new ProximoEstado())</code>.<br><br>
Sem o <code>this</code> do Pedido, o estado saberia o que fazer mas não teria como efetivar a transição. Passar <code>Pedido</code> como parâmetro é o mecanismo que permite ao estado mudar o contexto.`,
  },
  {
    q: 'O código abaixo está correto? O que acontece se cancelar() for chamado num pedido já cancelado?',
    code: `public class Cancelado implements EstadoPedido {

    @Override
    public void cancelar(Pedido pedido) {
        pedido.setEstado(new Cancelado()); // correto?
    }
}`,
    a: `<strong>Não está correto.</strong> Fazer <code>setEstado(new Cancelado())</code> quando o estado já é <code>Cancelado</code> não causa crash — mas <em>esconde um uso incorreto silenciosamente</em>. O sistema aceita a chamada sem reclamar.<br><br>
O correto é lançar <code>IllegalStateException</code>:<br>
<code>throw new IllegalStateException("Pedido já está cancelado");</code><br><br>
Isso expõe quem está chamando <code>cancelar()</code> em estado inválido — que é exatamente o que o padrão State deve fazer.`,
  },
  {
    q: 'Como adicionar o estado "Devolvido" sem modificar as classes existentes? Qual princípio isso demonstra?',
    code: null,
    a: `1. Criar a classe <code>Devolvido implements EstadoPedido</code><br>
2. Definir quais transições fazem sentido nela<br>
3. Nos estados que podem transitar para <code>Devolvido</code> (ex: <code>EntregaFinalizada</code>), adicionar a transição correspondente<br><br>
As demais classes (<code>Realizado</code>, <code>Preparando</code>, <code>Cancelado</code>...) não precisam ser alteradas.<br><br>
Isso demonstra o <strong>OCP — Open/Closed Principle</strong>: aberto para extensão (nova classe), fechado para modificação (classes existentes intactas).`,
  },
  {
    q: 'Interface ou classe abstrata para EstadoPedido — qual usar e por quê?',
    code: `// Opção A — Interface
public interface EstadoPedido {
    void preparar(Pedido pedido);
    void cancelar(Pedido pedido);
    // ao adicionar método: TODOS os estados devem implementar
}

// Opção B — Classe Abstrata
public abstract class EstadoPedido {
    public void preparar(Pedido p)  { throw new IllegalStateException(); }
    public void cancelar(Pedido p)  { throw new IllegalStateException(); }
    // ao adicionar método: herda o throw, ninguém quebra
}`,
    a: `<strong>Depende da necessidade.</strong><br><br>
<strong>Interface:</strong> mais explícita — o compilador garante que nenhum estado "esqueça" de implementar uma operação. Custo: ao adicionar operação, todas as implementações são impactadas e precisam ser atualizadas.<br><br>
<strong>Classe abstrata:</strong> mais prática — cada estado sobrescreve apenas o que faz sentido, herdando o <code>throw</code> padrão para o resto. Custo: menos visibilidade de quais estados tratam quais operações.<br><br>
O comentário no código original aponta esse trade-off: <em>"caso for adicionar mais um estado vai precisar alterar as classes — solução usar classe abstrata"</em>.`,
  },
  {
    q: 'O que o código abaixo tem de errado em relação ao padrão State? Como refatorar?',
    code: `public class OrderController {

    public void processar(Pedido pedido) {
        if (pedido.getEstado().equals("REALIZADO")) {
            pedido.setEstado("PREPARANDO");
        } else if (pedido.getEstado().equals("PREPARANDO")) {
            pedido.setEstado("EM_ENTREGA");
        } else if (pedido.getEstado().equals("EM_ENTREGA")) {
            pedido.setEstado("ENTREGUE");
        }
    }
}`,
    a: `Dois problemas:<br><br>
<strong>1. Encapsulamento quebrado:</strong> o Controller conhece os estados internos do Pedido e decide as transições. Quem deveria decidir é o próprio estado.<br><br>
<strong>2. Lógica de negócio no Controller:</strong> viola SRP — o Controller deveria só receber o request e delegar; não orquestrar regras de transição.<br><br>
<strong>Refatoração:</strong> o Controller chama apenas <code>pedido.processar()</code>. O Pedido delega para o estado atual. O estado decide se aceita ou lança <code>IllegalStateException</code>. O Controller não precisa saber nada sobre estados.`,
  },
  {
    q: 'Por que o estado EntregaIniciada não permite cancelamento? Isso não é uma restrição de negócio arbitrária?',
    code: `public class EntregaIniciada implements EstadoPedido {

    @Override
    public void cancelar(Pedido pedido) {
        throw new IllegalStateException(
            "Pedido já saiu para o cliente não pode ser cancelado"
        );
    }
}`,
    a: `Não é arbitrária — é uma <strong>regra de negócio real</strong>: uma vez que o produto saiu para entrega, o cancelamento não é mais operacionalmente viável sem acionar outro processo (ex: devolução).<br><br>
O que o padrão State faz é <em>tornar essa regra explícita e centralizada</em>. Sem o padrão, essa verificação ficaria espalhada: o Controller, o Service e o frontend precisariam conhecer e checar esse estado.<br><br>
Com State, a classe <code>EntregaIniciada</code> é a fonte única da verdade sobre o que pode acontecer nesse estado.`,
  },
];
