---
title: Captura de Mudanças em Banco de Dados com CDC, Kafka Connect e Debezium
slug: cdc-kafka-debezium
date: 2024-11-09
description: Como capturar alterações em tempo real no banco de dados usando CDC, Kafka Connect e Debezium — sem sobrecarregar sua aplicação.
tags: [debezium, kafka, cdc, banco-de-dados]
---

## O problema: Como lidar com mudanças de dados em tempo real?

Imagine um sistema monolítico fechado, onde alterações são complexas e desafiadoras. Nesse cenário, a captura de dados para integração com outros sistemas pode ser um processo inviável.

Em sistemas modernos, a integração de dados em tempo real entre diferentes fontes é um grande desafio. A **detecção** e **propagação** de **alterações** nos bancos de dados para outras plataformas ou aplicações é essencial para manter a consistência e a sincronização das informações.

### Problemas de Consultas Regulares

**Desempenho:** Consultas frequentes sobrecarregam o banco de dados, afetando a performance de outras operações críticas.

**Eficiência:** Verificações recorrentes consomem mais recursos e podem não detectar todas as alterações, especialmente em grandes bancos de dados.

### Soluções Alternativas: Leitura de Logs de Transação

Uma abordagem mais eficiente seria utilizar leitores de logs que monitoram diretamente os arquivos de log de transação do banco de dados. Esses logs são projetados para backup e recuperação e são uma fonte confiável para capturar todas as **alterações**, incluindo **exclusões** de registros.

**Por que utilizar logs de transação?**

**Confiabilidade:** Captura todas as alterações de forma consistente.

**Desempenho:** Minimiza a carga no banco de dados de origem, já que a leitura é feita em arquivos de log.

---

## Conceitos de CDC e ETL: A base da integração de dados

### CDC (Change Data Capture)

**O processo de captura dos dados que sofreu alguma alteração.**

CDC — Change Data Capture, ou Captura de Dados de Mudança, é uma metodologia que detecta alterações em tabelas ou bancos de dados e as propaga para sistemas de destino. A principal vantagem é a captura em tempo real das operações de inserção, atualização e exclusão, permitindo a sincronização imediata entre os sistemas.

> O Debezium é um tipo de CDC.

### ETL (Extract, Transform, Load)

ETL é um processo amplamente conhecido no mundo da análise de dados e big data. Ele envolve a **extração** de dados de diversas fontes, sua **transformação** para adequação às necessidades de destino e o **carregamento** em um sistema de armazenamento ou análise.

> O sistema que receberá os dados do Kafka desempenhará o papel de um processo ETL.

---

## Kafka Connect: O Conector Universal

**Kafka Connect** é um framework de integração que permite conectar o Apache Kafka a diferentes sistemas de maneira escalável e distribuída. Ele é ideal para pipelines de dados contínuos, capturando e entregando eventos em tempo real.

![Arquitetura com Traffic Router, serviços e sincronização de dados](../images/traffic-router-architecture.png)

**Sink data** é um outro Kafka Connect que vai "despejar o fluxo" (sink) de dados em um sistema. Não é obrigatório ter esse outro conector — você pode criar um microsserviço que "escuta" o tópico do Kafka diretamente.

*Lembre-se de que, à medida que mais conectores são criados, a complexidade aumenta, assim como a chance de um conector perder a conexão.*

**Por que usar Kafka Connect?**

**Simplicidade:** Reduz o esforço de desenvolvimento ao integrar diferentes fontes de dados.

**Escalabilidade:** Suporta altos volumes de dados de forma eficiente.

---

## Debezium: Captura de Mudança em Tempo Real

Debezium é uma plataforma de CDC open-source que se integra ao Kafka Connect para monitorar bancos de dados como MySQL, PostgreSQL, MongoDB, entre outros. Ele lê os logs de transações do banco e envia eventos ao Kafka, propagando as mudanças para consumidores downstream.

### Resumo para Preguiçosos :-)

**O princípio básico do Debezium:** Software (plataforma distribuída) que fica "ouvindo" as mudanças que têm no banco de dados e replica essa mudança em outro sistema.

**Vantagens do Debezium:**
- Detecção de eventos em tempo real
- Compatibilidade com múltiplos bancos de dados
- Alta disponibilidade e resiliência

**Como ela funciona?** O Debezium monitora bancos de dados em tempo real via **arquivos de log**, permitindo que aplicativos transmitam alterações de linhas na ordem de confirmação.

**Por que foi criado?** Simplificar, retirar a funcionalidade de monitorar o banco da aplicação. Não criar um sistema para replicar essas mudanças do banco.

**Quem criou?** **Red Hat** — é um projeto open-source construído sobre o **Apache Kafka**.

**Conectores disponíveis:**
- MongoDB
- MySQL
- PostgreSQL
- Cassandra e etc.

---

## Hands-on: Criando uma Pipeline de CDC com Kafka Connect e Debezium

### Pré-requisitos

- Docker
- DBeaver
- Editor (VSCode)

### Passo 1: Criar o diretório e arquivo compose.yaml

```bash
mkdir debezium
cd debezium
touch docker-compose.yaml
code .
```

**Containers gerados pelo docker compose:**
- DB Postgres
- Kafka / Zookeeper
- Kafdrop (UI para visualizar os tópicos do Kafka)
- Kafka Connect — Debezium
- kafka-connect-ui (UI para interagir com a API do Debezium)

### Passo 2: docker-compose.yaml

```yaml
version: '1'
name: 'kafka-debezium'

services:
  postgres:
    image: postgres
    container_name: postgres
    hostname: postgres
    ports:
      - 5432:5432
    volumes:
      - ./data:/var/lib/postgresql/data
    expose:
      - 5432
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: 1234567
  
  zookeeper:
    image: confluentinc/cp-zookeeper:latest
    container_name: zookeeper
    hostname: zookeeper
    ports:
      - 2181:2181
    expose:
      - 2181
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000

  kafka:
    image: confluentinc/cp-kafka:latest
    hostname: kafka
    container_name: kafka
    depends_on:
      - zookeeper
    ports:
      - 9092:9092
    links:
     - zookeeper
    expose:
      - 9092
      - 9999
      - 19092
      - 29092
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092,PLAINTEXT_HOST://localhost:29092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: PLAINTEXT:PLAINTEXT,PLAINTEXT_HOST:PLAINTEXT
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
  
  kafdrop:
    container_name: kafdrop
    hostname: kafdrop
    image: obsidiandynamics/kafdrop:latest
    restart: unless-stopped
    depends_on:
      - kafka
    ports:
      - 19000:9000
    environment:
      KAFKA_BROKERCONNECT: kafka:9092
  
  connect-debezium:
    image: quay.io/debezium/connect:2.4
    container_name: connect-debezium
    hostname: connect-debezium
    restart: unless-stopped
    depends_on:
      - kafka
    ports:
      - 8083:8083
    links:
     - kafka
     - postgres
    expose:
       - 8083
    environment:
      - BOOTSTRAP_SERVERS=kafka:9092
      - GROUP_ID=1
      - CONFIG_STORAGE_TOPIC=kafka_connect_configs
      - OFFSET_STORAGE_TOPIC=kafka_connect_offsets
      - STATUS_STORAGE_TOPIC=kafka_connect_statuses

  kafka-connect-ui:
    image: landoop/kafka-connect-ui:latest
    hostname: kafka-connect-ui
    container_name: kafka-connect-ui
    ports:
      - 8000:8000
    environment:
      CONNECT_URL: connect-debezium:8083
      PROXY: 'true'
    depends_on:
      - connect-debezium
```

### Passo 3: Subir os containers

```bash
docker compose up
```

**URLs das ferramentas após o start:**

| Ferramenta | URL |
|---|---|
| Kafdrop | http://localhost:19000/ |
| Kafka Connect UI | http://localhost:8000/ |
| Debezium API | http://localhost:8083/connectors/ |

### Passo 4: Criar a tabela no banco

Conecte pelo DBeaver e execute:

```sql
CREATE TABLE tb_sales (
  id int8 generated by default as identity,
  amount float8,
  date date,
  deals int4,
  visited int4,
  date_creation timestamp NOT NULL DEFAULT now(),
  date_modified timestamp NOT NULL DEFAULT now(),
  PRIMARY KEY (id)
);
```

As colunas de auditoria `date_creation` e `date_modified` serão os dados que vamos alterar e visualizar, enviando essas alterações para um tópico no Kafka.

### Passo 5: Alterar o WAL level

No **PostgreSQL**, o parâmetro **WAL level** determina a quantidade de informações gravadas no **Write-Ahead Logging (WAL)**. Para integrar o Debezium, é necessário aumentar o nível para `logical`:

```sql
SHOW wal_level;
ALTER SYSTEM SET wal_level = logical;
```

Após a alteração, reinicie o Postgres:

```bash
docker restart postgres
```

### Passo 6: Criar o conector no Kafka Connect UI

Acesse `http://localhost:8000/` e registre o conector com o payload abaixo:

```json
{
  "name": "postgres-1",
  "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
  "database.user": "postgres",
  "database.dbname": "postgres",
  "topic.creation.default.partitions": "1",
  "topic.creation.default.cleanup.policy": "compact",
  "tasks.max": "1",
  "database.server.name": "dbezium-sync",
  "schema.include.list": "public",
  "schema.history.internal.kafka.bootstrap.servers": "kafka:9092",
  "database.port": "5432",
  "plugin.name": "pgoutput",
  "topic.prefix": "dbezium-sync",
  "schema.history.internal.kafka.topic": "schema-changes.dbezium-sync",
  "database.hostname": "postgres",
  "database.password": "1234567",
  "topic.creation.default.replication.factor": "1",
  "table.include.list": "public.tb_sales"
}
```

### Passo 7: Fazer um insert e visualizar no Kafdrop

```sql
INSERT INTO tb_sales
(visited, deals, amount, date, date_creation, date_modified)
VALUES (83, 66, 5501.0, '2023-01-11', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
```

Acesse o Kafdrop em `http://localhost:19000/` e veja a mensagem publicada no tópico `dbezium-sync.public.tb_sales`.

---

## Conclusão

A integração do **Kafka Connect** com o **Debezium** fornece uma solução robusta e escalável para captura e transmissão de alterações de dados em tempo real. Além disso, é possível expandir essa arquitetura criando um microsserviço para sincronizar os dados e implementar uma camada de transformação, permitindo um processamento mais dinâmico e personalizado dos dados capturados.
