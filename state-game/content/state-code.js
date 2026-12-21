const STATE_CODE = {

  beforePattern: {
    pedido: `public class Pedido {

    // Estado sem comportamento — só um dado
    private String estado;

    public Pedido() {
        this.estado = "REALIZADO";
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }
}`,
    controller: `public class OrderController {

    public void processar(Pedido pedido) {
        // Quem usa decide o que pode — lógica espalhada
        if (pedido.getEstado().equals("REALIZADO")) {
            pedido.setEstado("PREPARANDO");
        } else if (pedido.getEstado().equals("PREPARANDO")) {
            pedido.setEstado("ENTREGUE");
        }

        // Nada impede isto:
        pedido.setEstado("ENTREGUE"); // sem nunca ter sido preparado
        // Silencioso. Sem exceção. Estado inválido.
    }
}`,
  },

  afterPattern: {
    estadoInterface: `public interface EstadoPedido {
    void preparar(Pedido pedido);
    void inicarEntrega(Pedido pedido);
    void finalizarEntrega(Pedido pedido);
    void cancelar(Pedido pedido);
}`,
    pedidoContext: `public class Pedido {

    private EstadoPedido estado;

    public Pedido() {
        this.estado = new Realizado();
    }

    public void preparar()         { this.estado.preparar(this); }
    public void iniciarEntrega()   { this.estado.inicarEntrega(this); }
    public void finalizarEntrega() { this.estado.finalizarEntrega(this); }
    public void cancelarPedido()   { this.estado.cancelar(this); }

    public void setEstado(EstadoPedido estado) {
        this.estado = estado;
    }
}`,
  },

  states: {
    realizado: {
      label: 'Realizado',
      preparar: {
        type: 'valid',
        nextState: 'preparando',
        highlightLine: 'pedido.setEstado(new Preparando());',
        code: `public class Realizado implements EstadoPedido {

    @Override
    public void preparar(Pedido pedido) {
        pedido.setEstado(new Preparando());
    }
}`,
      },
      inicarEntrega: {
        type: 'invalid',
        message: 'Pedido está sendo realizado',
        highlightLine: 'throw new IllegalStateException("Pedido está sendo realizado");',
        code: `public class Realizado implements EstadoPedido {

    @Override
    public void inicarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido está sendo realizado");
    }
}`,
      },
      finalizarEntrega: {
        type: 'invalid',
        message: 'Pedido está sendo realizado',
        highlightLine: 'throw new IllegalStateException("Pedido está sendo realizado");',
        code: `public class Realizado implements EstadoPedido {

    @Override
    public void finalizarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido está sendo realizado");
    }
}`,
      },
      cancelar: {
        type: 'valid',
        nextState: 'cancelado',
        highlightLine: 'pedido.setEstado(new Cancelado());',
        code: `public class Realizado implements EstadoPedido {

    @Override
    public void cancelar(Pedido pedido) {
        pedido.setEstado(new Cancelado());
    }
}`,
      },
    },

    preparando: {
      label: 'Preparando',
      preparar: {
        type: 'invalid',
        message: 'Pedido já está sendo preparado',
        highlightLine: 'throw new IllegalStateException("Pedido já está sendo preparado");',
        code: `public class Preparando implements EstadoPedido {

    @Override
    public void preparar(Pedido pedido) {
        throw new IllegalStateException("Pedido já está sendo preparado");
    }
}`,
      },
      inicarEntrega: {
        type: 'valid',
        nextState: 'entregaIniciada',
        highlightLine: 'pedido.setEstado(new EntregaIniciada());',
        code: `public class Preparando implements EstadoPedido {

    @Override
    public void inicarEntrega(Pedido pedido) {
        pedido.setEstado(new EntregaIniciada());
    }
}`,
      },
      finalizarEntrega: {
        type: 'invalid',
        message: 'Pedido não pode ser finalizado pois ainda está sendo preparado',
        highlightLine: 'throw new IllegalStateException("Pedido não pode ser finalizado pois ainda está sendo preparado");',
        code: `public class Preparando implements EstadoPedido {

    @Override
    public void finalizarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido não pode ser finalizado pois ainda está sendo preparado");
    }
}`,
      },
      cancelar: {
        type: 'valid',
        nextState: 'cancelado',
        highlightLine: 'pedido.setEstado(new Cancelado());',
        code: `public class Preparando implements EstadoPedido {

    @Override
    public void cancelar(Pedido pedido) {
        pedido.setEstado(new Cancelado());
    }
}`,
      },
    },

    entregaIniciada: {
      label: 'EntregaIniciada',
      preparar: {
        type: 'invalid',
        message: 'Pedido já foi preparado',
        highlightLine: 'throw new IllegalStateException("Pedido já foi preparado");',
        code: `public class EntregaIniciada implements EstadoPedido {

    @Override
    public void preparar(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi preparado");
    }
}`,
      },
      inicarEntrega: {
        type: 'invalid',
        message: 'Pedido já saiu para o cliente',
        highlightLine: 'throw new IllegalStateException("Pedido já saiu para o cliente");',
        code: `public class EntregaIniciada implements EstadoPedido {

    @Override
    public void inicarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido já saiu para o cliente");
    }
}`,
      },
      finalizarEntrega: {
        type: 'valid',
        nextState: 'entregaFinalizada',
        highlightLine: 'pedido.setEstado(new EntregaFinalizada());',
        code: `public class EntregaIniciada implements EstadoPedido {

    @Override
    public void finalizarEntrega(Pedido pedido) {
        pedido.setEstado(new EntregaFinalizada());
    }
}`,
      },
      cancelar: {
        type: 'invalid',
        message: 'Pedido já saiu para o cliente, não pode ser cancelado',
        highlightLine: 'throw new IllegalStateException("Pedido já saiu para o cliente não pode ser cancelado");',
        code: `public class EntregaIniciada implements EstadoPedido {

    @Override
    public void cancelar(Pedido pedido) {
        throw new IllegalStateException("Pedido já saiu para o cliente não pode ser cancelado");
    }
}`,
      },
    },

    entregaFinalizada: {
      label: 'EntregaFinalizada',
      preparar: {
        type: 'invalid',
        message: 'Pedido já foi entregue',
        highlightLine: 'throw new IllegalStateException("Pedido já foi entregue");',
        code: `public class EntregaFinalizada implements EstadoPedido {

    @Override
    public void preparar(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi entregue");
    }
}`,
      },
      inicarEntrega: {
        type: 'invalid',
        message: 'Pedido já foi entregue',
        highlightLine: 'throw new IllegalStateException("Pedido já foi entregue");',
        code: `public class EntregaFinalizada implements EstadoPedido {

    @Override
    public void inicarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi entregue");
    }
}`,
      },
      finalizarEntrega: {
        type: 'invalid',
        message: 'Pedido já foi entregue',
        highlightLine: 'throw new IllegalStateException("Pedido já foi entregue");',
        code: `public class EntregaFinalizada implements EstadoPedido {

    @Override
    public void finalizarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi entregue");
    }
}`,
      },
      cancelar: {
        type: 'invalid',
        message: 'Pedido já foi entregue, não pode ser cancelado',
        highlightLine: 'throw new IllegalStateException("Pedido já foi entregue não pode ser cancelado");',
        code: `public class EntregaFinalizada implements EstadoPedido {

    @Override
    public void cancelar(Pedido pedido) {
        throw new IllegalStateException("Pedido já foi entregue não pode ser cancelado");
    }
}`,
      },
    },

    cancelado: {
      label: 'Cancelado',
      preparar: {
        type: 'invalid',
        message: 'Pedido não pode ser preparado pois foi cancelado',
        highlightLine: 'throw new IllegalStateException("Pedido não pode ser preparado pois foi cancelado");',
        code: `public class Cancelado implements EstadoPedido {

    @Override
    public void preparar(Pedido pedido) {
        throw new IllegalStateException("Pedido não pode ser preparado pois foi cancelado");
    }
}`,
      },
      inicarEntrega: {
        type: 'invalid',
        message: 'Pedido não pode sair para entrega pois foi cancelado',
        highlightLine: 'throw new IllegalStateException("Pedido não pode sair para entrega pois foi cancelado");',
        code: `public class Cancelado implements EstadoPedido {

    @Override
    public void inicarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido não pode sair para entrega pois foi cancelado");
    }
}`,
      },
      finalizarEntrega: {
        type: 'invalid',
        message: 'Pedido não pode ser finalizado pois foi cancelado',
        highlightLine: 'throw new IllegalStateException("Pedido não pode ser finalizado pois foi cancelado");',
        code: `public class Cancelado implements EstadoPedido {

    @Override
    public void finalizarEntrega(Pedido pedido) {
        throw new IllegalStateException("Pedido não pode ser finalizado pois foi cancelado");
    }
}`,
      },
      cancelar: {
        type: 'invalid',
        message: 'Pedido já está cancelado',
        highlightLine: 'throw new IllegalStateException("Pedido já está cancelado");',
        code: `public class Cancelado implements EstadoPedido {

    @Override
    public void cancelar(Pedido pedido) {
        // pedido.setEstado(new Cancelado()); ← isso seria um erro silencioso
        throw new IllegalStateException("Pedido já está cancelado");
    }
}`,
      },
    },
  },

  errorHuntCode: `public class OrderController {

    private Pedido pedido = new Pedido();

    public void confirmarPedido() {
        pedido.setEstado("PREPARANDO");          // linha 6
    }

    public void despachar() {
        pedido.setEstado("EM_ENTREGA");          // linha 10
    }

    public void entregar() {
        pedido.setEstado("ENTREGUE");            // linha 14
    }

    public void cancelar() {
        pedido.setEstado("CANCELADO");           // linha 18
    }

    public void demonstrarProblema() {
        // Nenhuma proteção — qualquer ordem é possível:
        pedido.setEstado("ENTREGUE");            // linha 23 — entregue sem preparar
        pedido.setEstado("PREPARANDO");          // linha 24 — preparando após entregue
        pedido.setEstado("CANCELADO");           // linha 25 — cancelado após entregue
        // Tudo "funciona". Nenhuma exceção. Estado inválido.
    }
}`,
};
