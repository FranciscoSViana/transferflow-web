# TransferFlow Web

Aplicação web para agendamento e consulta de transferências
financeiras, desenvolvida como parte de uma avaliação técnica
de desenvolvimento de software.

O frontend integra-se à API REST TransferFlow, responsável
pelo processamento das regras financeiras, cálculo das taxas
e armazenamento dos agendamentos.

## Repositórios

| Projeto | Repositório |
|---------|-------------|
| Backend | https://github.com/FranciscoSViana/transferflow-api |
| Frontend | https://github.com/FranciscoSViana/transferflow-web |

## Funcionalidades

### Agendamento de transferências

- Informar conta de origem e conta de destino.
- Informar o valor da transferência.
- Selecionar a data da transferência.
- Validar os dados informados.
- Simular a taxa financeira antes da confirmação.
- Apresentar o valor total da operação.
- Confirmar o agendamento.
- Apresentar os dados do agendamento registrado.
- Tratar falhas de comunicação e validação.

### Extrato de transferências

- Consultar todos os agendamentos registrados.
- Apresentar indicadores financeiros consolidados.
- Pesquisar por identificador ou número de conta.
- Ordenar os registros.
- Paginar os resultados.
- Atualizar os dados.
- Acessar os detalhes de uma transferência.
- Apresentar estados de carregamento, erro e lista vazia.

### Detalhes da transferência

- Consultar uma transferência pelo identificador.
- Apresentar as contas de origem e destino.
- Apresentar o valor da transferência.
- Apresentar a taxa financeira registrada.
- Apresentar o valor total.
- Apresentar as datas de agendamento e transferência.
- Tratar identificadores inválidos.
- Tratar transferências inexistentes.
- Permitir retornar ao extrato.
- Permitir iniciar um novo agendamento.

## Tecnologias

| Tecnologia | Versão |
|------------|--------|
| Node.js | 24.15.0 |
| npm | 11.12.1 |
| Angular | 21.2.28 |
| Angular CLI | 21.2.34 |
| Angular Material | 21.2.14 |
| Angular CDK | 21.2.14 |
| TypeScript | 5.9.3 |
| RxJS | 7.8.2 |
| Vitest | 4.1.12 |
| lossless-json | 4.3.4 |
| SCSS | Estilização |

As versões exatas das dependências são controladas pelo
arquivo package-lock.json.

## Arquitetura

A aplicação utiliza uma arquitetura modular organizada
por funcionalidades e responsabilidades.

```text
src/
├── app/
│   ├── core/
│   │   ├── interceptors/
│   │   ├── models/
│   │   └── services/
│   ├── shared/
│   │   ├── components/
│   │   ├── material/
│   │   ├── models/
│   │   ├── services/
│   │   └── validators/
│   ├── layout/
│   ├── features/
│   │   ├── transfers/
│   │   │   ├── models/
│   │   │   ├── pages/
│   │   │   │   ├── transfer-schedule/
│   │   │   │   ├── transfer-statement/
│   │   │   │   └── transfer-details/
│   │   │   └── services/
│   │   └── not-found/
│   ├── app-routing.module.ts
│   └── app.module.ts
├── environments/
├── index.html
├── main.ts
└── styles.scss
```

A estrutura acima representa a organização lógica
dos principais módulos da aplicação.

### Core

Responsável pela infraestrutura compartilhada,
tratamento de erros, interceptadores HTTP e serviços
de uso global.

### Shared

Responsável pelos componentes reutilizáveis,
validadores, modelos, serviços utilitários e integração
com Angular Material.

### Layout

Responsável pela estrutura visual da aplicação,
cabeçalho, rodapé e navegação.

### Features

Responsável pelas funcionalidades de negócio.

Os módulos de funcionalidades são carregados sob demanda
por meio de lazy loading.

## Decisões arquiteturais

### Organização modular

A aplicação utiliza NgModules para organizar as
funcionalidades e delimitar suas responsabilidades.

### Lazy loading

Os módulos de funcionalidades são carregados sob demanda,
reduzindo o tamanho do bundle inicial.

O provider de internacionalização do paginador está
associado ao módulo de transferências, evitando sua
inclusão desnecessária no bundle inicial.

### Gerenciamento de estado

Angular Signals são utilizados para representar estados
de interface e valores derivados.

RxJS é utilizado para comunicação HTTP, gerenciamento
de operações assíncronas e cancelamento de subscriptions.

### Formulários

Os formulários utilizam Reactive Forms tipados e
validadores específicos para as regras de entrada.

### Precisão monetária

Valores monetários são representados internamente
por strings decimais.

A biblioteca lossless-json é utilizada para preservar
a precisão dos números recebidos e enviados pela API.

Operações de consolidação e comparação monetária
utilizam BigInt e unidades monetárias mínimas.

O frontend não recalcula as taxas financeiras.

O backend é a fonte de verdade para o cálculo das taxas
e para a confirmação dos agendamentos.

### Datas e internacionalização

A aplicação utiliza:

- Localidade pt-BR.
- Fuso horário America/Sao_Paulo.
- Datas no formato ISO yyyy-MM-dd na comunicação HTTP.
- Datas no formato dd/MM/yyyy na apresentação.
- Valores monetários formatados em reais.
- Paginação e mensagens em português.

### Tratamento de erros

As respostas de erro da API são normalizadas por
um serviço centralizado e um interceptor HTTP.

A aplicação apresenta mensagens específicas para:

- Dados inválidos.
- Taxa financeira não aplicável.
- Transferência inexistente.
- Falhas de comunicação.
- Indisponibilidade do backend.
- Respostas inesperadas.

Não são realizadas tentativas automáticas de repetição
de requisições de criação de transferências.

Quando o resultado de uma confirmação é incerto,
a interface orienta o usuário a consultar o extrato
antes de realizar uma nova tentativa.

### Limitações conhecidas

A aplicação representa um sistema de agendamento
financeiro para avaliação técnica.

Não realiza movimentação efetiva de recursos.

O backend utiliza H2 em memória, portanto os dados
são descartados quando a aplicação é encerrada.

O sistema não possui autenticação, autorização ou
garantia de idempotência distribuída.

Esses recursos não fazem parte do escopo obrigatório
da avaliação técnica.

## Regras financeiras

As taxas são calculadas pelo backend conforme a
antecedência entre o agendamento e a transferência.

| Antecedência | Taxa fixa | Taxa percentual |
|--------------|-----------|-----------------|
| 0 dias | R$ 3,00 | 2,5% |
| 1 a 10 dias | R$ 12,00 | 0% |
| 11 a 20 dias | R$ 0,00 | 8,2% |
| 21 a 30 dias | R$ 0,00 | 6,9% |
| 31 a 40 dias | R$ 0,00 | 4,7% |
| 41 a 50 dias | R$ 0,00 | 1,7% |

Transferências com datas anteriores ao agendamento
ou sem uma taxa aplicável não são permitidas.

## Pré-requisitos

- Node.js 24.15.0.
- npm 11.12.1.
- Backend TransferFlow disponível na porta 8080.

Não é necessário instalar o Angular CLI globalmente.

## Instalação

Na raiz do projeto:

```bash
npm ci
```

## Execução local

Inicie o backend TransferFlow conforme as instruções
do README do respectivo repositório.

Em seguida, execute o frontend:

```bash
npm start
```

Endereços locais:

| Aplicação | Endereço |
|-----------|----------|
| Frontend | http://localhost:4200 |
| Backend | http://localhost:8080 |
| Swagger | http://localhost:8080/swagger-ui/index.html |
| Health Check | http://localhost:8080/actuator/health |

O Swagger deve estar habilitado no perfil utilizado
pelo backend.

## Integração com a API

Durante o desenvolvimento, o arquivo proxy.conf.json
encaminha as requisições da aplicação Angular para
o backend local.

O frontend utiliza o caminho relativo /api/v1,
evitando o acoplamento com um endereço absoluto
do backend.

```text
Navegador
    |
    v
Angular - localhost:4200
    |
    v
Proxy HTTP - /api/v1
    |
    v
Spring Boot - localhost:8080
    |
    v
H2 - Banco em memória
```

## Rotas da aplicação

| Rota | Finalidade |
|------|------------|
| / | Redirecionamento inicial |
| /transfers/schedule | Agendamento de transferências |
| /transfers/statement | Extrato de transferências |
| /transfers/:id/details | Detalhes da transferência |
| /not-found | Página não encontrada |

## Contrato da API

| Método | Endpoint | Finalidade |
|--------|----------|------------|
| POST | /api/v1/transfers | Agendar transferência |
| POST | /api/v1/transfers/simulation | Simular taxa |
| GET | /api/v1/transfers | Listar transferências |
| GET | /api/v1/transfers/{id} | Consultar transferência |

### Exemplo de agendamento

```json
{
  "sourceAccount": "0000000001",
  "destinationAccount": "0000000002",
  "transferAmount": 1000.00,
  "transferDate": "2026-12-24"
}
```

A data apresentada corresponde ao cenário de homologação.

Para uma nova execução, utilize uma data válida
considerando o dia atual.

### Exemplo de resposta

```json
{
  "id": "4b235a76-a67c-45a3-96fd-5d212a43031d",
  "sourceAccount": "0000000001",
  "destinationAccount": "0000000002",
  "transferAmount": 1000.00,
  "feeAmount": 28.00,
  "totalAmount": 1028.00,
  "transferDate": "2026-12-24",
  "scheduleDate": "2026-12-24"
}
```

## Testes automatizados

```bash
npx ng test --watch=false
```

Os testes abrangem:

- Componentes Angular.
- Serviços HTTP.
- Modelos e mapeamento JSON.
- Precisão monetária.
- Manipulação de datas.
- Validadores.
- Interceptadores HTTP.
- Tratamento de erros.
- Internacionalização.
- Integração de rotas.
- Agendamento de transferências.
- Extrato de transferências.
- Detalhes de transferências.

## Validação TypeScript

Código de produção:

```bash
npx tsc --noEmit -p tsconfig.app.json
```

Código de testes:

```bash
npx tsc --noEmit -p tsconfig.spec.json
```

## Build de produção

```bash
npx ng build --configuration=production
```

Os arquivos gerados estarão disponíveis em:

```text
dist/transferflow-web/browser
```

## Homologação

Baseline da fase F03, homologada em 24/12/2026.

### Testes automatizados

| Indicador | Resultado |
|-----------|-----------|
| Testes frontend | 494 aprovados |
| Suítes frontend | 26 aprovadas |
| Testes backend | 467 aprovados |
| Suítes backend | 26 aprovadas |
| Total de testes do projeto | 961 |
| Total de suítes do projeto | 52 |
| Testes reprovados | 0 |
| TypeScript produção | Aprovado |
| TypeScript testes | Aprovado |
| Build de produção | Aprovado |

Os resultados do backend correspondem à baseline
homologada anteriormente.

### Desempenho do build

| Indicador | Resultado |
|-----------|-----------|
| Bundle inicial | 393,62 kB |
| Transferência inicial estimada | 103,72 kB |
| Orçamento do bundle inicial | 500 kB |
| Margem disponível | 106,38 kB |
| Lazy loading | Preservado |
| Paginador no bundle inicial | Não |

Durante a fase F03, foi identificada uma regressão
no tamanho do bundle inicial, que atingiu 637,10 kB.

A reorganização do provider de internacionalização
do paginador reduziu o bundle para 393,62 kB,
representando uma redução de 38,22%.

O orçamento de compilação foi preservado.

### Homologação HTTP

| Indicador | Resultado |
|-----------|-----------|
| Requisições HTTP | 19 |
| Verificações realizadas | 233 |
| Verificações aprovadas | 233 |
| Verificações reprovadas | 0 |
| Registros backend | 3 |
| Registros proxy | 3 |
| Cenários financeiros | 3 |
| Requisições de escrita | 0 |
| Tempo de execução | 3,77 segundos |

Foram validados:

- Disponibilidade do frontend e backend.
- Consulta direta da API.
- Consulta da API pelo proxy Angular.
- Consistência dos registros.
- Consulta individual de transferências.
- Disponibilidade das rotas de detalhes.
- Regras financeiras.
- Respostas HTTP 400 e 404.
- Respostas application/problem+json.
- Integridade dos registros.

A homologação HTTP não substitui a validação visual
e as interações realizadas no navegador.

### Cenários financeiros homologados

| Prazo | Transferência | Taxa | Total |
|-------|---------------|------|-------|
| D+0 | R$ 1.000,00 | R$ 28,00 | R$ 1.028,00 |
| D+10 | R$ 2.000,00 | R$ 12,00 | R$ 2.012,00 |
| D+20 | R$ 3.000,00 | R$ 246,00 | R$ 3.246,00 |
| Total | R$ 6.000,00 | R$ 286,00 | R$ 6.286,00 |

## Roadmap

- [x] F01 - Fundação e infraestrutura Angular.
- [x] F02 - Agendamento e simulação de transferências.
- [x] F03 - Extrato e detalhes de transferências.
- [ ] F04 - Docker, Nginx e integração contínua.
- [ ] I01 - Homologação integrada final.
- [ ] E01 - Entrega definitiva.

## Estado atual

As funcionalidades obrigatórias do frontend estão
implementadas e homologadas.

O projeto encontra-se na etapa de preparação da
infraestrutura de entrega e homologação integrada final.

## Versionamento

O projeto utiliza Git e Conventional Commits.

Cada fase é implementada, testada e homologada antes
da publicação de suas alterações.

Os repositórios de frontend e backend são mantidos
separadamente para preservar a independência de
versionamento e entrega.

## Autor

Francisco Viana

- GitHub: https://github.com/FranciscoSViana
- LinkedIn: https://www.linkedin.com/in/franciscovianadev/