---
title: SOLID na prática com Java
slug: solid-na-pratica
date: 2026-05-27
description: Veja como aplicar o princípio da responsabilidade única em Java separando o cálculo de um pedido, a persistência e o envio da confirmação.
tags: [java, solid, boas-práticas]
---

## O que é SOLID?

SOLID é a sigla de cinco princípios de design orientado a objetos. Cada letra corresponde ao nome de um princípio em inglês.

- **S** — Single Responsibility Principle (responsabilidade única)
- **O** — Open/Closed Principle (aberto/fechado)
- **L** — Liskov Substitution Principle (substituição de Liskov)
- **I** — Interface Segregation Principle (segregação de interfaces)
- **D** — Dependency Inversion Principle (inversão de dependência)

Vamos aplicar o primeiro deles, a responsabilidade única, à classe `Pedido` de uma loja.

Imagine que a loja passou a oferecer frete grátis para pedidos acima de R$ 200. Para implementar a regra, você abre a classe `Pedido` e encontra, ao lado do cálculo do total, o código que grava no banco e envia e-mails. Quais dessas rotinas você precisa entender para mudar o valor cobrado?

## Três mudanças chegam à mesma classe

O princípio da responsabilidade única (SRP), o primeiro dos cinco princípios de SOLID, ajuda a identificar regras que mudam por motivos diferentes. Neste esboço em Java, observe o que cada método precisa conhecer.

```java
// Violando SRP
public class Pedido {
    public void calcularTotal() { ... }
    public void salvarNoBanco() { ... }
    public void enviarEmail() { ... }
}
```

`calcularTotal()` depende das regras comerciais. Já `salvarNoBanco()` precisa conhecer a estrutura das tabelas, enquanto `enviarEmail()` lida com o conteúdo e a entrega da mensagem. Uma alteração no frete, a renomeação de uma coluna e uma revisão no texto de confirmação acabam levando três trabalhos distintos para o mesmo arquivo.

## Onde colocar cada regra

Podemos manter o cálculo junto aos dados do pedido e passar o pedido às classes que cuidam da gravação e da confirmação. O exemplo mostra as assinaturas dos métodos de cada classe. As reticências representam suas implementações.

```java
// Respeitando SRP
public class Pedido {
    public void calcularTotal() { ... }
}

public class PedidoRepository {
    public void salvar(Pedido pedido) { ... }
}

public class NotificacaoService {
    public void enviarConfirmacao(Pedido pedido) { ... }
}
```

Agora, ao renomear uma coluna, você ajusta a gravação em `PedidoRepository.salvar(pedido)`. Ao trocar o assunto do e-mail, você abre `NotificacaoService.enviarConfirmacao(pedido)`. O fluxo de finalização coordena essas chamadas e só solicita a confirmação depois que a gravação termina com sucesso.

## Como testar a mudança no frete

A expressão “acima de R$ 200” define um limite preciso. Monte um pedido com R$ 200,00 em produtos e frete de R$ 15,00. O total esperado é R$ 215,00. Depois, aumente o valor dos produtos para R$ 200,01. Com a isenção, o total esperado passa a ser R$ 200,01.

Nos dois casos, o teste exercita o cálculo de `Pedido` e confere o total resultante. Ele pode rodar sem conexão com o banco e sem credenciais de e-mail. Essa é uma forma concreta de avaliar a separação: para verificar uma regra de preço, basta preparar os dados que influenciam o preço.
