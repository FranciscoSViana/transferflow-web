# Arquitetura do TransferFlow Web

## 1. Objetivo

Documentar a arquitetura frontend, suas responsabilidades,
decisões técnicas e integração com o backend TransferFlow.

## 2. Contexto arquitetural

O TransferFlow é composto por duas aplicações independentes:

- TransferFlow API: backend Java e Spring Boot.
- TransferFlow Web: frontend Angular.

A comunicação ocorre por meio de uma API REST.

```mermaid
flowchart LR
    USER[Usuario]
    WEB[Angular SPA]
    PROXY[Proxy HTTP]
    API[Spring Boot REST API]
    DOMAIN[Dominio financeiro]
    DB[(H2 em memoria)]

    USER --> WEB
    WEB --> PROXY
    PROXY --> API
    API --> DOMAIN
    API --> DB
```

O backend é responsável pela validação definitiva
dos dados, cálculo das taxas e persistência.

O frontend é responsável pela experiência de uso,
validação de entrada e apresentação dos resultados.

## 3. Organização modular

```text
app/
├── core/
├── shared/
├── layout/
├── features/
│   ├── transfers/
│   └── not-found/
├── app-routing.module.ts
└── app.module.ts
```

### Core

Responsável pela infraestrutura global:

- Interceptadores HTTP.
- Normalização de erros.
- Notificações.
- Configuração do cliente HTTP.
- Serviços compartilhados de infraestrutura.

### Shared

Responsável pelos recursos reutilizáveis:

- Componentes de carregamento.
- Componentes de lista vazia.
- Componentes de erro.
- Validadores.
- Serviços monetários.
- Serviços de datas.
- Modelos compartilhados.
- Integração com Angular Material.

### Layout

Responsável pela estrutura visual:

- Cabeçalho.
- Navegação.
- Rodapé.
- Área principal de conteúdo.

### Features

Responsável pelas funcionalidades de negócio.

O módulo transfers contém as páginas de agendamento,
extrato e detalhes, além dos serviços e modelos
específicos de transferências.

## 4. Fluxo de dependências

```mermaid
flowchart TD
    APP[AppModule]
    CORE[CoreModule]
    LAYOUT[LayoutModule]
    ROUTING[AppRoutingModule]
    TRANSFERS[TransfersModule]
    NOTFOUND[NotFoundModule]
    SHARED[SharedModule]
    MATERIAL[MaterialModule]

    APP --> CORE
    APP --> LAYOUT
    APP --> ROUTING
    ROUTING -->|Lazy loading| TRANSFERS
    ROUTING -->|Lazy loading| NOTFOUND
    TRANSFERS --> SHARED
    TRANSFERS --> MATERIAL
```

O módulo de transferências é carregado sob demanda.

O módulo de layout não importa desnecessariamente
todo o conjunto de componentes Angular Material.

## 5. Decisões arquiteturais

### ADR-001 - Angular

Angular foi escolhido por atender ao escopo da avaliação
e pela experiência do desenvolvedor com o framework.

A escolha permite utilizar TypeScript, Reactive Forms,
injeção de dependências e ferramentas integradas de teste.

### ADR-002 - NgModules

A aplicação utiliza módulos explícitos para organizar
funcionalidades e responsabilidades.

Standalone Components não foram adotados como padrão
neste projeto.

### ADR-003 - Lazy loading

Os módulos de negócio são carregados sob demanda.

A internacionalização do paginador é configurada
no módulo de transferências.

Essa decisão evita incorporar dependências específicas
de paginação ao bundle inicial.

### ADR-004 - Gerenciamento de estado

Angular Signals são utilizados para estados locais
e valores derivados.

RxJS é utilizado para operações HTTP e fluxos assíncronos.

Não foi adotada uma biblioteca externa de estado global,
pois a complexidade do projeto não exige essa infraestrutura.

### ADR-005 - Precisão monetária

Valores monetários são representados por strings decimais.

A biblioteca lossless-json preserva a precisão
durante a serialização e desserialização JSON.

BigInt é utilizado em operações de comparação
e consolidação monetária.

A aplicação evita utilizar operações de ponto flutuante
para somar valores financeiros.

### ADR-006 - Regras financeiras centralizadas

O backend é a fonte de verdade das regras financeiras.

O frontend realiza validações de entrada para melhorar
a experiência de uso, mas não substitui as validações
do backend.

A taxa financeira é obtida pela API de simulação.

### ADR-007 - Datas

O projeto utiliza:

- Localidade pt-BR.
- Fuso horário America/Sao_Paulo.
- Datas ISO yyyy-MM-dd na comunicação.
- Datas dd/MM/yyyy na apresentação.

Datas de transferência são tratadas como datas civis,
sem depender de conversões indevidas de horário UTC.

### ADR-008 - Tratamento de erros

Os erros HTTP são normalizados por um interceptor
e um serviço centralizado.

O contrato application/problem+json é utilizado
para interpretar os erros retornados pela API.

A interface apresenta mensagens apropriadas
para falhas de validação, comunicação e servidor.

### ADR-009 - Proxy HTTP

A aplicação utiliza o endereço relativo /api/v1.

Em desenvolvimento, o Angular CLI utiliza proxy.conf.json.

Na execução com Docker, o Nginx encaminha as requisições
para o backend configurado pela variável BACKEND_URL.

Essa abordagem evita incorporar o endereço absoluto
do backend ao código JavaScript.

### ADR-010 - Containerização

O frontend utiliza uma imagem Docker multi-stage.

Node.js é utilizado durante a compilação.

Nginx é utilizado durante a execução.

A imagem final não necessita de Node.js ou Angular CLI.

### ADR-011 - Confirmação de agendamento

A confirmação depende de uma simulação válida.

Alterações nos dados invalidam a simulação anterior.

Durante a confirmação, a interface impede novas
submissões concorrentes.

Não são realizadas tentativas automáticas de repetir
requisições de criação.

Em caso de resultado incerto, o usuário é orientado
a consultar o extrato.

Essa abordagem reduz o risco de duplicidade, mas não
substitui um mecanismo de idempotência no backend.

## 6. Fluxo de agendamento

```mermaid
sequenceDiagram
    actor U as Usuario
    participant W as Angular
    participant A as TransferFlow API
    participant D as H2

    U->>W: Informa dados
    W->>W: Valida formulario
    W->>A: POST /api/v1/transfers/simulation
    A-->>W: Taxa e total
    W-->>U: Apresenta simulacao
    U->>W: Confirma agendamento
    W->>A: POST /api/v1/transfers
    A->>A: Valida e calcula taxa
    A->>D: Persiste agendamento
    D-->>A: Registro persistido
    A-->>W: HTTP 201
    W-->>U: Apresenta comprovante
```

## 7. Segurança

A aplicação possui controles de segurança HTTP
configurados no Nginx.

São utilizados:

- Content-Security-Policy.
- X-Content-Type-Options.
- X-Frame-Options.
- Referrer-Policy.
- Permissions-Policy.
- Bloqueio de arquivos ocultos nas rotas estáticas.
- Política de cache diferenciada.
- Execução do container sem root.

A aplicação não possui autenticação ou autorização,
pois esses requisitos não fazem parte do desafio.

A configuração não deve ser considerada suficiente
para operar um sistema financeiro real em produção.

## 8. Limitações e evolução

Possíveis evoluções futuras:

- Autenticação e autorização.
- Idempotência no backend.
- Persistência durável.
- Paginação e pesquisa no servidor.
- Observabilidade distribuída.
- Testes end-to-end automatizados em navegador.
- HTTPS e infraestrutura de produção.

Essas evoluções não integram o escopo atual.

<!-- E01-FINAL -->

## ADR-012 - Extrato responsivo

O extrato utiliza tabela em telas maiores e
cartoes individuais em telas de ate 768 pixels.

As duas apresentacoes utilizam a mesma colecao
paginada e os mesmos estados de pesquisa,
ordenacao e carregamento.

Nao existe duplicacao de chamadas HTTP para
alimentar as diferentes apresentacoes.

Foram adicionados 27 testes automatizados
para validar os comportamentos do extrato mobile.
