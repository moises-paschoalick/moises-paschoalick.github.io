const FLASHCARD_DATA = [
  {
    front: `<pre><code class="language-java">public void inicarEntrega(Pedido pedido) {
    throw new IllegalStateException(
        "Pedido está sendo realizado"
    );
}</code></pre><p style="font-size:12px;color:#8892a4;margin-top:8px">Classe: Realizado</p>`,
    back: `<p><strong>Transição inválida protegida pelo estado.</strong></p>
<p style="margin-top:8px">A classe <code>Realizado</code> sabe que iniciar entrega sem preparar é ilegal. Ela não precisa de if/else — <em>ela mesma</em> rejeita a operação.</p>
<p style="margin-top:8px">Sem o padrão State, quem protege essa lógica? Ninguém.</p>`,
  },
  {
    front: `<pre><code class="language-java">public void preparar(Pedido pedido) {
    pedido.setEstado(new Preparando());
}</code></pre><p style="font-size:12px;color:#8892a4;margin-top:8px">Classe: Realizado</p>`,
    back: `<p><strong>O estado instala o próximo estado.</strong></p>
<p style="margin-top:8px">O <code>Pedido</code> não decide qual é o próximo estado — o estado atual decide. E para instalar, precisa do <code>this</code> do Pedido: <code>pedido.setEstado(...)</code>.</p>
<p style="margin-top:8px">É por isso que cada método recebe <code>Pedido pedido</code> como parâmetro.</p>`,
  },
  {
    front: `<pre><code class="language-java">public class Pedido {
    private EstadoPedido estado;

    public Pedido() {
        this.estado = new Realizado();
    }

    public void preparar() {
        this.estado.preparar(this);
    }
}</code></pre>`,
    back: `<p><strong>Pedido é o Context.</strong></p>
<p style="margin-top:8px">Ele não tem lógica de transição — só delega para o estado atual passando <code>this</code>. O estado é que sabe o que pode e o que não pode.</p>
<p style="margin-top:8px">Isso é encapsulamento: o Pedido não expõe seus estados internos; quem os controla é o próprio estado.</p>`,
  },
  {
    front: `<pre><code class="language-java">public void cancelar(Pedido pedido) {
    // pedido.setEstado(new Cancelado()); ← erro!
    throw new IllegalStateException(
        "Pedido já está cancelado"
    );
}</code></pre><p style="font-size:12px;color:#8892a4;margin-top:8px">Classe: Cancelado</p>`,
    back: `<p><strong>Cancelado não pode "cancelar novamente" em silêncio.</strong></p>
<p style="margin-top:8px">Fazer <code>setEstado(new Cancelado())</code> quando já está cancelado não causa bug grave — mas <em>esconde um uso incorreto silenciosamente</em>.</p>
<p style="margin-top:8px">A exceção é a escolha correta: expõe que alguém está chamando <code>cancelar()</code> em estado inválido.</p>`,
  },
  {
    front: `<pre><code class="language-java">// Interface — todos os estados obedecem
public interface EstadoPedido {
    void preparar(Pedido pedido);
    void inicarEntrega(Pedido pedido);
    void finalizarEntrega(Pedido pedido);
    void cancelar(Pedido pedido);
}</code></pre>`,
    back: `<p><strong>Trade-off: interface vs classe abstrata.</strong></p>
<p style="margin-top:8px">Interface é explícita — o compilador cobra de todos os estados. Mas ao adicionar nova operação, todas as implementações são impactadas.</p>
<p style="margin-top:8px">Classe abstrata com <code>throw new IllegalStateException</code> como padrão evita esse impacto: cada estado sobrescreve apenas o que faz sentido.</p>`,
  },
  {
    front: `<pre><code class="language-java">// Adicionando estado Devolvido
public class Devolvido implements EstadoPedido {

    @Override
    public void cancelar(Pedido pedido) {
        throw new IllegalStateException(
            "Pedido devolvido não pode ser cancelado"
        );
    }
    // demais métodos...
}</code></pre>`,
    back: `<p><strong>OCP em ação — Open/Closed Principle.</strong></p>
<p style="margin-top:8px">Adicionar um novo estado é criar uma nova classe. As classes existentes (<code>Realizado</code>, <code>Preparando</code>...) não precisam ser modificadas.</p>
<p style="margin-top:8px">Só os estados que podem transitar para <code>Devolvido</code> precisam ser ajustados — e o compilador aponta exatamente quais.</p>`,
  },
  {
    front: `<pre><code class="language-java">// Strategy — algoritmo injetado externamente
notebook.setPrecificacao(new PorHora());

// State — estado muda internamente
pedido.preparar(); // Realizado instala Preparando
pedido.iniciarEntrega(); // Preparando instala EntregaIniciada</code></pre>`,
    back: `<p><strong>State vs Strategy: mesma estrutura, intenção diferente.</strong></p>
<p style="margin-top:8px"><strong>Strategy:</strong> variação de algoritmo escolhida externamente. O objeto não muda de comportamento — recebe comportamentos diferentes.</p>
<p style="margin-top:8px"><strong>State:</strong> variação de comportamento automática. O próprio estado instala o próximo. O cliente não decide a transição — o estado decide.</p>`,
  },
  {
    front: `<pre><code class="language-java">public class Pedido {
    private String estado = "REALIZADO";

    public void setEstado(String estado) {
        this.estado = estado;
    }
}

// Em qualquer lugar do sistema:
pedido.setEstado("ENTREGUE");</code></pre>`,
    back: `<p><strong>O problema: estado sem comportamento.</strong></p>
<p style="margin-top:8px">Qualquer parte do sistema pode chamar <code>setEstado("ENTREGUE")</code> sem que o pedido tenha sido preparado ou enviado.</p>
<p style="margin-top:8px">Não há exceção. Não há proteção. O objeto aceita qualquer String. A lógica de "o que é permitido" vaza para quem usa — e se espalha por todo o sistema.</p>`,
  },
];
