Game.register('diagram', (container) => {

  const CLASS_DATA = {
    'Qual o papel do Client no padrão State do Pedido?': {
      title: 'Client',
      role: 'Usa o Context — não conhece os estados',
      hint: 'O Client cria um Pedido e chama operações. Não sabe em qual estado o pedido está — e não precisa saber. O objeto protege a si mesmo.',
      code: `public class Client {

    public void realizarPedido() {
        Pedido pedido = new Pedido(); // começa em Realizado

        pedido.preparar();           // Realizado → Preparando
        pedido.iniciarEntrega();     // Preparando → EntregaIniciada
        pedido.finalizarEntrega();   // EntregaIniciada → EntregaFinalizada

        // Sem if/else. O pedido gerencia as próprias transições.
    }

    public void acompanharPedido() {
        Pedido pedido = new Pedido();

        // Tentar finalizar sem preparar — o estado rejeita:
        pedido.finalizarEntrega();
        // throws IllegalStateException("Pedido está sendo realizado")
    }
}`,
    },

    'Por que o Pedido delega as operações ao estado atual passando this?': {
      title: 'Pedido',
      role: 'Context — delega todas as operações ao estado atual',
      hint: 'Pedido não tem lógica de transição. Cada método chama o equivalente no estado atual, passando <code>this</code> para que o estado instale o próximo.',
      code: `public class Pedido {

    private EstadoPedido estado;

    public Pedido() {
        this.estado = new Realizado();
    }

    // Delegação pura — sem if/else, sem switch
    public void preparar()         { this.estado.preparar(this); }
    public void iniciarEntrega()   { this.estado.inicarEntrega(this); }
    public void finalizarEntrega() { this.estado.finalizarEntrega(this); }
    public void cancelarPedido()   { this.estado.cancelar(this); }

    // O estado chama setEstado(new ProximoEstado()) passando 'this'
    public void setEstado(EstadoPedido estado) {
        this.estado = estado;
    }

    public EstadoPedido getEstado() {
        return estado;
    }
}`,
    },

    'Qual o contrato definido pela interface EstadoPedido?': {
      title: 'EstadoPedido',
      role: '«interface» — contrato que todos os estados implementam',
      hint: 'Define as 4 operações possíveis. Cada estado concreto implementa o que faz sentido e lança <code>IllegalStateException</code> nas operações inválidas.',
      code: `public interface EstadoPedido {
    void preparar(Pedido pedido);
    void inicarEntrega(Pedido pedido);
    void finalizarEntrega(Pedido pedido);
    void cancelar(Pedido pedido);
}

// Alternativa: classe abstrata com comportamento padrão
// Vantagem: ao adicionar novo método, só os estados relevantes precisam sobrescrever
//
// public abstract class EstadoPedido {
//     public void preparar(Pedido p) {
//         throw new IllegalStateException("Operação inválida no estado atual");
//     }
//     public void inicarEntrega(Pedido p) {
//         throw new IllegalStateException("Operação inválida no estado atual");
//     }
//     public void finalizarEntrega(Pedido p) {
//         throw new IllegalStateException("Operação inválida no estado atual");
//     }
//     public void cancelar(Pedido p) {
//         throw new IllegalStateException("Operação inválida no estado atual");
//     }
// }`,
    },

    'Quais transições o estado Realizado permite?': {
      title: 'Realizado',
      role: 'Concrete State — estado inicial do pedido',
      hint: 'Aceita <code>preparar()</code> e <code>cancelar()</code>. Rejeita tentativas de iniciar ou finalizar a entrega diretamente.',
      code: `public class Realizado implements EstadoPedido {

    @Override
    public void preparar(Pedido pedido) {
        pedido.setEstado(new Preparando()); // ✓ transição válida
    }

    @Override
    public void inicarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido está sendo realizado");
    }

    @Override
    public void finalizarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido está sendo realizado");
    }

    @Override
    public void cancelar(Pedido pedido) {
        pedido.setEstado(new Cancelado()); // ✓ transição válida
    }
}`,
    },

    'Quais transições o estado Preparando permite?': {
      title: 'Preparando',
      role: 'Concrete State',
      hint: 'Aceita <code>inicarEntrega()</code> e <code>cancelar()</code>. Rejeita tentar preparar novamente ou finalizar sem ter saído.',
      code: `public class Preparando implements EstadoPedido {

    @Override
    public void preparar(Pedido pedido) {
        throw new IllegalStateException("Pedido já está sendo preparado");
    }

    @Override
    public void inicarEntrega(Pedido pedido) {
        pedido.setEstado(new EntregaIniciada()); // ✓ transição válida
    }

    @Override
    public void finalizarEntrega(Pedido pedido) {
        throw new IllegalStateException(
            "Pedido não pode ser finalizado pois ainda está sendo preparado");
    }

    @Override
    public void cancelar(Pedido pedido) {
        pedido.setEstado(new Cancelado()); // ✓ transição válida
    }
}`,
    },

    'Por que EntregaIniciada não permite cancelamento?': {
      title: 'EntregaIniciada',
      role: 'Concrete State',
      hint: 'O pedido já saiu para o cliente. Cancelamento não é mais possível. Apenas <code>finalizarEntrega()</code> faz sentido neste estado.',
      code: `public class EntregaIniciada implements EstadoPedido {

    @Override
    public void preparar(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi preparado");
    }

    @Override
    public void inicarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido já saiu para o cliente");
    }

    @Override
    public void finalizarEntrega(Pedido pedido) {
        pedido.setEstado(new EntregaFinalizada()); // ✓ única transição válida
    }

    @Override
    public void cancelar(Pedido pedido) {
        // Pedido já está a caminho — sem volta
        throw new IllegalStateException(
            "Pedido já saiu para o cliente não pode ser cancelado");
    }
}`,
    },

    'Por que EntregaFinalizada e Cancelado são estados finais?': {
      title: 'EntregaFinalizada · Cancelado',
      role: 'Concrete State (final) — ciclo de vida encerrado',
      hint: 'Estados finais: toda operação lança <code>IllegalStateException</code>. O ciclo de vida do pedido encerrou e não há transição possível.',
      code: `public class EntregaFinalizada implements EstadoPedido {
    // Estado final — pedido encerrado com sucesso

    @Override
    public void preparar(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi entregue");
    }
    @Override
    public void inicarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi entregue");
    }
    @Override
    public void finalizarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi entregue");
    }
    @Override
    public void cancelar(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi entregue não pode ser cancelado");
    }
}

public class Cancelado implements EstadoPedido {
    // Estado final — pedido cancelado

    @Override
    public void preparar(Pedido pedido) {
        throw new IllegalStateException("Pedido não pode ser preparado pois foi cancelado");
    }
    @Override
    public void inicarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido não pode sair para entrega pois foi cancelado");
    }
    @Override
    public void finalizarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido não pode ser finalizado pois foi cancelado");
    }
    @Override
    public void cancelar(Pedido pedido) {
        // pedido.setEstado(new Cancelado()); ← erro silencioso — deveria lançar
        throw new IllegalStateException("Pedido já está cancelado");
    }
}`,
    },
  };

  const SVG_MARKUP = `<svg width="100%" viewBox="0 0 680 820" role="img" xmlns="http://www.w3.org/2000/svg">
  <title>Diagrama UML State — Pedido com Client corrigido</title>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arrowOpen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M1 1L9 5L1 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  <mask id="imagine-text-gaps-tbbims" maskUnits="userSpaceOnUse"><rect x="0" y="0" width="680" height="820" fill="white"/><rect x="85.84375" y="583.25" width="48.56753158569336" height="21.5" fill="black" rx="2"/><rect x="38.000003814697266" y="612.5" width="108.234375" height="19" fill="black" rx="2"/><rect x="38.000003814697266" y="630.5" width="136.57421875" height="20.25" fill="black" rx="2"/><rect x="34" y="666.5" width="134.50389862060547" height="20.25" fill="black" rx="2"/><rect x="34" y="682.5000610351562" width="108.5859375" height="20.25" fill="black" rx="2"/><rect x="34" y="698.5" width="170.89154052734375" height="19" fill="black" rx="2"/><rect x="113.28515625" y="43.25" width="53.95478057861328" height="21.5" fill="black" rx="2"/><rect x="40" y="72.5" width="137.07244873046875" height="19" fill="black" rx="2"/><rect x="40" y="102.5" width="66.43749618530273" height="19" fill="black" rx="2"/><rect x="40" y="120.5" width="77.04296112060547" height="20.25" fill="black" rx="2"/><rect x="40" y="138.5" width="106.5546875" height="20.25" fill="black" rx="2"/><rect x="40" y="156.5" width="117.55078125" height="20.25" fill="black" rx="2"/><rect x="40" y="174.5" width="114.73828125" height="19" fill="black" rx="2"/><rect x="40" y="192.5" width="174.9921875" height="19" fill="black" rx="2"/><rect x="40" y="210.5" width="85.46092987060547" height="20.25" fill="black" rx="2"/><rect x="36" y="250.5" width="127.10736083984375" height="20.25" fill="black" rx="2"/><rect x="36" y="264.5" width="33.9765625" height="19" fill="black" rx="2"/><rect x="292.6836242675781" y="64.5" width="47.12982940673828" height="18.999995231628418" fill="black" rx="2"/><rect x="484.53125" y="40.5" width="69.03416442871094" height="19" fill="black" rx="2"/><rect x="469.19921875" y="53.25" width="100.13760375976562" height="21.5" fill="black" rx="2"/><rect x="400" y="86.5" width="160.20703125" height="20.25" fill="black" rx="2"/><rect x="400" y="104.50000762939453" width="186.69140625" height="20.25" fill="black" rx="2"/><rect x="400" y="122.5" width="200.71484375" height="20.25" fill="black" rx="2"/><rect x="400" y="140.5" width="159.3671875" height="20.25" fill="black" rx="2"/><rect x="70.91990661621094" y="363.25" width="72.69425201416016" height="21.5" fill="black" rx="2"/><rect x="38.000003814697266" y="392.5" width="98.52336120605469" height="20.25" fill="black" rx="2"/><rect x="38.000003814697266" y="422.5" width="84.48438262939453" height="20.25" fill="black" rx="2"/><rect x="38.000003814697266" y="440.5" width="110.96875" height="20.25" fill="black" rx="2"/><rect x="38.000003814697266" y="458.5" width="83.64453887939453" height="20.25" fill="black" rx="2"/><rect x="34" y="492.5" width="66.828125" height="20.25" fill="black" rx="2"/><rect x="34" y="508.5" width="122.12109375" height="20.25" fill="black" rx="2"/><rect x="34" y="520.5" width="177.140625" height="19" fill="black" rx="2"/><rect x="228.16213989257812" y="363.25" width="86.21035766601562" height="21.5" fill="black" rx="2"/><rect x="202" y="392.5" width="98.52336120605469" height="20.25" fill="black" rx="2"/><rect x="202" y="422.5" width="84.484375" height="20.25" fill="black" rx="2"/><rect x="202" y="440.5" width="110.96875" height="20.25" fill="black" rx="2"/><rect x="202" y="458.5" width="83.64453125" height="20.25" fill="black" rx="2"/><rect x="198" y="492.5" width="93.3125" height="20.25" fill="black" rx="2"/><rect x="198" y="508.5" width="144.25" height="20.25" fill="black" rx="2"/><rect x="198" y="520.5" width="177.140625" height="19" fill="black" rx="2"/><rect x="383.0078125" y="363.25" width="111.984375" height="21.5" fill="black" rx="2"/><rect x="366" y="392.5" width="98.52337646484375" height="20.25" fill="black" rx="2"/><rect x="366" y="422.5" width="84.484375" height="20.25" fill="black" rx="2"/><rect x="366" y="440.5" width="110.96875" height="20.25" fill="black" rx="2"/><rect x="366" y="458.5" width="124.9921875" height="20.25" fill="black" rx="2"/><rect x="362.0000305175781" y="492.5" width="107.3359375" height="20.25" fill="black" rx="2"/><rect x="362.0000305175781" y="508.5" width="157.12109375" height="20.25" fill="black" rx="2"/><rect x="362.0000305175781" y="520.5" width="182.6875" height="20.25" fill="black" rx="2"/><rect x="528.4395141601562" y="363.25" width="127.12109375" height="21.5" fill="black" rx="2"/><rect x="534" y="392.5" width="98.5233383178711" height="20.25" fill="black" rx="2"/><rect x="534" y="422.5" width="84.484375" height="20.25" fill="black" rx="2"/><rect x="534" y="440.5" width="110.96878814697266" height="20.25" fill="black" rx="2"/><rect x="534" y="458.5" width="83.64453125" height="20.25" fill="black" rx="2"/><rect x="557.8633422851562" y="337.5" width="68.77041625976562" height="19" fill="black" rx="2"/><rect x="530" y="492.5" width="96.919677734375" height="19" fill="black" rx="2"/><rect x="530" y="508.5" width="131.7890625" height="20.25" fill="black" rx="2"/><rect x="530" y="520.5" width="137.78515625" height="20.25" fill="black" rx="2"/></mask></defs>

  <!-- CLIENT -->
  <g onclick="sendPrompt('Qual o papel do Client no padrão State do Pedido?')" style="cursor:pointer">
    <rect x="30" y="580" width="160" height="72" rx="4" stroke-width="0.8" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:0.8px"/>
    <rect x="30" y="580" width="160" height="26" rx="4" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:1px"/>
    <text x="110" y="594" text-anchor="middle" dominant-baseline="central" style="fill:rgb(211,209,199);font-size:14px;font-weight:500">Client</text>
    <line x1="30" y1="606" x2="190" y2="606" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="42" y="622" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ realizarPedido()</text>
    <text x="42" y="640" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ acompanharPedido()</text>
  </g>

  <!-- post-it Client -->
  <rect x="30" y="662" width="160" height="56" rx="3" style="fill:rgb(38,38,36);stroke:rgba(222,220,209,0.3);stroke-width:0.5px"/>
  <line x1="110" y1="652" x2="110" y2="662" stroke="rgb(156,154,146)" stroke-width="0.5" stroke-dasharray="3 2" opacity="0.5"/>
  <text x="38" y="676" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">pedido = new Pedido()</text>
  <text x="38" y="692" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">pedido.preparar()</text>
  <text x="38" y="708" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">// estado muda internamente</text>

  <!-- Seta Client → Pedido -->
  <path d="M110 580 L110 238" fill="none" stroke="rgb(156,154,146)" stroke-width="0.7" stroke-dasharray="5 3" opacity="0.65" marker-end="url(#arrow)" mask="url(#imagine-text-gaps-tbbims)"/>

  <!-- Seta Client → Realizado -->
  <path d="M190 610 L106 478" fill="none" stroke="rgb(156,154,146)" stroke-width="0.7" stroke-dasharray="5 3" opacity="0.45" marker-end="url(#arrow)" mask="url(#imagine-text-gaps-tbbims)"/>

  <!-- PEDIDO (Context) -->
  <g onclick="sendPrompt('Por que o Pedido delega as operações ao estado atual passando this?')" style="cursor:pointer">
    <rect x="30" y="40" width="220" height="198" rx="4" stroke-width="0.8" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:0.8px"/>
    <rect x="30" y="40" width="220" height="26" rx="4" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:1px"/>
    <text x="140" y="54" text-anchor="middle" dominant-baseline="central" style="fill:rgb(211,209,199);font-size:14px;font-weight:500">Pedido</text>
    <line x1="30" y1="66" x2="250" y2="66" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="44" y="82" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">- estado: EstadoPedido</text>
    <line x1="30" y1="96" x2="250" y2="96" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="44" y="112" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ Pedido()</text>
    <text x="44" y="130" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ preparar()</text>
    <text x="44" y="148" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ iniciarEntrega()</text>
    <text x="44" y="166" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ finalizarEntrega()</text>
    <text x="44" y="184" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ cancelarPedido()</text>
    <text x="44" y="202" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ setEstado(e: EstadoPedido)</text>
    <text x="44" y="220" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ getEstado()</text>
  </g>

  <!-- post-it delegação -->
  <rect x="32" y="248" width="164" height="30" rx="3" style="fill:rgb(38,38,36);stroke:rgba(222,220,209,0.3);stroke-width:0.5px"/>
  <line x1="140" y1="238" x2="120" y2="248" stroke="rgb(156,154,146)" stroke-width="0.5" stroke-dasharray="3 2" opacity="0.5"/>
  <text x="40" y="260" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">this.estado.preparar(</text>
  <text x="40" y="274" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">  <tspan font-style="italic">this</tspan>)</text>

  <!-- SETA AGREGAÇÃO Pedido → EstadoPedido -->
  <line x1="250" y1="82" x2="390" y2="82" stroke="rgb(156,154,146)" stroke-width="0.7" opacity="0.7" marker-end="url(#arrow)" mask="url(#imagine-text-gaps-tbbims)"/>
  <polygon points="250,82 262,77 274,82 262,87" fill="rgb(48,48,46)" stroke="rgb(156,154,146)" stroke-width="0.8" opacity="0.8"/>
  <text x="316" y="74" text-anchor="middle" dominant-baseline="central" opacity="0.7" style="fill:rgb(194,192,182);font-size:12px">estado</text>

  <!-- INTERFACE EstadoPedido -->
  <g onclick="sendPrompt('Qual o contrato definido pela interface EstadoPedido?')" style="cursor:pointer">
    <rect x="390" y="40" width="258" height="148" rx="4" stroke-width="0.8" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:0.8px"/>
    <rect x="390" y="40" width="258" height="26" rx="4" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:1px"/>
    <text x="519" y="50" text-anchor="middle" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">«interface»</text>
    <text x="519" y="64" text-anchor="middle" dominant-baseline="central" style="fill:rgb(211,209,199);font-size:14px;font-weight:500">EstadoPedido</text>
    <line x1="390" y1="66" x2="648" y2="66" stroke="white" stroke-width="0.5" opacity="0.5" mask="url(#imagine-text-gaps-tbbims)"/>
    <line x1="390" y1="80" x2="648" y2="80" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="404" y="96" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ preparar(pedido: Pedido)</text>
    <text x="404" y="114" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ inicarEntrega(pedido: Pedido)</text>
    <text x="404" y="132" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ finalizarEntrega(pedido: Pedido)</text>
    <text x="404" y="150" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ cancelar(pedido: Pedido)</text>
  </g>

  <!-- Triângulo implementação -->
  <line x1="519" y1="188" x2="519" y2="330" stroke="rgb(156,154,146)" stroke-width="0.7" stroke-dasharray="5 3" opacity="0.6"/>
  <polygon points="519,188 511,203 527,203" fill="rgb(48,48,46)" stroke="rgb(156,154,146)" stroke-width="0.8" opacity="0.75"/>

  <!-- barra horizontal e verticals -->
  <line x1="106" y1="330" x2="634" y2="330" stroke="rgb(156,154,146)" stroke-width="0.7" stroke-dasharray="5 3" opacity="0.6"/>
  <line x1="106" y1="330" x2="106" y2="360" stroke="rgb(156,154,146)" stroke-width="0.7" stroke-dasharray="5 3" opacity="0.6"/>
  <line x1="248" y1="330" x2="248" y2="360" stroke="rgb(156,154,146)" stroke-width="0.7" stroke-dasharray="5 3" opacity="0.6"/>
  <line x1="400" y1="330" x2="400" y2="360" stroke="rgb(156,154,146)" stroke-width="0.7" stroke-dasharray="5 3" opacity="0.6"/>
  <line x1="544" y1="330" x2="544" y2="360" stroke="rgb(156,154,146)" stroke-width="0.7" stroke-dasharray="5 3" opacity="0.6"/>
  <line x1="634" y1="330" x2="634" y2="360" stroke="rgb(156,154,146)" stroke-width="0.7" stroke-dasharray="5 3" opacity="0.6"/>

  <!-- REALIZADO -->
  <g onclick="sendPrompt('Quais transições o estado Realizado permite?')" style="cursor:pointer">
    <rect x="30" y="360" width="154" height="118" rx="4" stroke-width="0.8" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:0.8px"/>
    <rect x="30" y="360" width="154" height="26" rx="4" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:1px"/>
    <text x="107" y="374" text-anchor="middle" dominant-baseline="central" style="fill:rgb(211,209,199);font-size:14px;font-weight:500">Realizado</text>
    <line x1="30" y1="386" x2="184" y2="386" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="42" y="402" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">- pedido: Pedido</text>
    <line x1="30" y1="416" x2="184" y2="416" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="42" y="432" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ preparar(p)</text>
    <text x="42" y="450" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ inicarEntrega(p)</text>
    <text x="42" y="468" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ cancelar(p)</text>
  </g>
  <rect x="30" y="488" width="154" height="46" rx="3" style="fill:rgb(38,38,36);stroke:rgba(222,220,209,0.3);stroke-width:0.5px"/>
  <line x1="107" y1="478" x2="107" y2="488" stroke="rgb(156,154,146)" stroke-width="0.5" stroke-dasharray="3 2" opacity="0.5"/>
  <text x="38" y="502" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">preparar()</text>
  <text x="38" y="518" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">  → new Preparando()</text>
  <text x="38" y="530" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">cancelar() → new Cancelado()</text>

  <!-- PREPARANDO -->
  <g onclick="sendPrompt('Quais transições o estado Preparando permite?')" style="cursor:pointer">
    <rect x="194" y="360" width="154" height="118" rx="4" stroke-width="0.8" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:0.8px"/>
    <rect x="194" y="360" width="154" height="26" rx="4" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:1px"/>
    <text x="271" y="374" text-anchor="middle" dominant-baseline="central" style="fill:rgb(211,209,199);font-size:14px;font-weight:500">Preparando</text>
    <line x1="194" y1="386" x2="348" y2="386" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="206" y="402" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">- pedido: Pedido</text>
    <line x1="194" y1="416" x2="348" y2="416" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="206" y="432" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ preparar(p)</text>
    <text x="206" y="450" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ inicarEntrega(p)</text>
    <text x="206" y="468" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ cancelar(p)</text>
  </g>
  <rect x="194" y="488" width="154" height="46" rx="3" style="fill:rgb(38,38,36);stroke:rgba(222,220,209,0.3);stroke-width:0.5px"/>
  <line x1="271" y1="478" x2="271" y2="488" stroke="rgb(156,154,146)" stroke-width="0.5" stroke-dasharray="3 2" opacity="0.5"/>
  <text x="202" y="502" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">inicarEntrega()</text>
  <text x="202" y="518" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">  → new EntregaIniciada()</text>
  <text x="202" y="530" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">cancelar() → new Cancelado()</text>

  <!-- ENTREGA INICIADA -->
  <g onclick="sendPrompt('Por que EntregaIniciada não permite cancelamento?')" style="cursor:pointer">
    <rect x="358" y="360" width="162" height="118" rx="4" stroke-width="0.8" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:0.8px"/>
    <rect x="358" y="360" width="162" height="26" rx="4" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:1px"/>
    <text x="439" y="374" text-anchor="middle" dominant-baseline="central" style="fill:rgb(211,209,199);font-size:14px;font-weight:500">EntregaIniciada</text>
    <line x1="358" y1="386" x2="520" y2="386" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="370" y="402" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">- pedido: Pedido</text>
    <line x1="358" y1="416" x2="520" y2="416" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="370" y="432" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ preparar(p)</text>
    <text x="370" y="450" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ inicarEntrega(p)</text>
    <text x="370" y="468" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ finalizarEntrega(p)</text>
  </g>
  <rect x="358" y="488" width="162" height="46" rx="3" style="fill:rgb(38,38,36);stroke:rgba(222,220,209,0.3);stroke-width:0.5px"/>
  <line x1="439" y1="478" x2="439" y2="488" stroke="rgb(156,154,146)" stroke-width="0.5" stroke-dasharray="3 2" opacity="0.5"/>
  <text x="366" y="502" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">finalizarEntrega()</text>
  <text x="366" y="518" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">  → new EntregaFinalizada()</text>
  <text x="366" y="530" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">demais → IllegalStateException</text>

  <!-- ESTADOS FINAIS (empilhados) -->
  <rect x="536" y="350" width="132" height="118" rx="4" fill="none" stroke="rgb(156,154,146)" stroke-width="0.5" opacity="0.15"/>
  <rect x="531" y="355" width="132" height="118" rx="4" fill="none" stroke="rgb(156,154,146)" stroke-width="0.5" opacity="0.25"/>
  <g onclick="sendPrompt('Por que EntregaFinalizada e Cancelado são estados finais?')" style="cursor:pointer">
    <rect x="526" y="360" width="132" height="118" rx="4" stroke-width="0.8" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:0.8px"/>
    <rect x="526" y="360" width="132" height="26" rx="4" style="fill:rgb(68,68,65);stroke:rgb(180,178,169);stroke-width:1px"/>
    <text x="592" y="374" text-anchor="middle" dominant-baseline="central" style="fill:rgb(211,209,199);font-size:14px;font-weight:500">EntregaFinalizada</text>
    <line x1="526" y1="386" x2="658" y2="386" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="538" y="402" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">- pedido: Pedido</text>
    <line x1="526" y1="416" x2="658" y2="416" stroke="white" stroke-width="0.5" opacity="0.5"/>
    <text x="538" y="432" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ preparar(p)</text>
    <text x="538" y="450" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ inicarEntrega(p)</text>
    <text x="538" y="468" dominant-baseline="central" style="fill:rgb(180,178,169);font-size:12px">+ cancelar(p)</text>
  </g>
  <text x="592" y="347" text-anchor="middle" dominant-baseline="central" opacity="0.45" style="fill:rgb(194,192,182);font-size:12px">Cancelado</text>
  <rect x="526" y="488" width="132" height="46" rx="3" style="fill:rgb(38,38,36);stroke:rgba(222,220,209,0.3);stroke-width:0.5px"/>
  <line x1="592" y1="478" x2="592" y2="488" stroke="rgb(156,154,146)" stroke-width="0.5" stroke-dasharray="3 2" opacity="0.5"/>
  <text x="534" y="502" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">// estados finais</text>
  <text x="534" y="518" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">// toda operação lança</text>
  <text x="534" y="530" dominant-baseline="central" style="fill:rgb(194,192,182);font-size:12px">// IllegalStateException</text>

</svg>`;

  container.innerHTML = `
    <h1>🗺️ Diagrama UML</h1>
    <h2>Estrutura do padrão State — sistema de pedidos</h2>

    <div class="card">
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:1rem">
        Toque em qualquer classe para ver o código Java completo.
      </p>
      <p class="text-muted diagram-hint">Arraste o diagrama para o lado para ver tudo.</p>
      <div class="diagram-svg-wrapper">
        ${SVG_MARKUP}
      </div>
    </div>

    <div id="diagram-panel" class="diagram-panel" style="display:none"></div>`;

  window.sendPrompt = (question) => {
    const data = CLASS_DATA[question];
    if (!data) return;

    const panel = document.getElementById('diagram-panel');
    panel.style.display = 'block';
    panel.innerHTML = `
      <div class="diagram-panel-header">
        <span class="diagram-panel-title">${data.title}</span>
        <span class="diagram-panel-role">${data.role}</span>
        <button onclick="document.getElementById('diagram-panel').style.display='none'" class="btn-close">✕</button>
      </div>
      <p class="diagram-panel-hint">${data.hint}</p>
      <pre><code class="language-java">${escapeHtml(data.code)}</code></pre>`;

    Prism.highlightAllUnder(panel);
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    Game.markDone('diagram');
  };
});
