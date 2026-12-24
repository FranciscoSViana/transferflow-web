# TransferFlow Web

Frontend da aplicação TransferFlow, desenvolvida para
um desafio técnico de agendamento de transferências
financeiras.

A aplicação utiliza Angular e integra-se com uma API
REST desenvolvida em Java e Spring Boot.

## Repositórios

- Frontend:
  https://github.com/FranciscoSViana/transferflow-web

- Backend:
  https://github.com/FranciscoSViana/transferflow-api

## Tecnologias

| Tecnologia | Versão |
|------------|--------|
| Angular | 21.2.28 |
| Angular CLI | 21.2.34 |
| Angular Material | 21.2.14 |
| TypeScript | 5.9.3 |
| RxJS | 7.8.2 |
| Node.js | 24.15.0 |
| npm | 11.12.1 |
| Vitest | 4.1.12 |
| Lossless JSON | 4.3.4 |
| SCSS | Angular Build |

## Arquitetura

O frontend utiliza uma arquitetura modular,
organizada por funcionalidades e responsabilidades.

A aplicação está estruturada com NgModules,
carregamento sob demanda de módulos, componentes
reutilizáveis e serviços especializados.

### Core

Responsável pela infraestrutura central da aplicação:

- Configuração do cliente HTTP.
- Interceptação de erros da API.
- Normalização de respostas de erro.
- Desserialização JSON sem perda de precisão numérica.

### Shared

Responsável pelos recursos compartilhados:

- Componentes de carregamento.
- Componentes de estado vazio.
- Componentes de erro.
- Serviços monetários.
- Serviços de manipulação de datas.
- Notificações.
- Validadores reutilizáveis.
- Integração com Angular Material.

### Layout

Responsável pela estrutura visual da aplicação:

- Cabeçalho.
- Navegação.
- Conteúdo principal.
- Rodapé.
- Estrutura responsiva.

### Features

Responsável pelos módulos funcionais:

- Agendamento de transferências.
- Simulação de taxas.
- Extrato de transferências.
- Detalhes de transferências.
- Página não encontrada.

## Decisões arquiteturais

### Organização modular

Os módulos funcionais são carregados sob demanda,
reduzindo o tamanho do bundle inicial.

### Precisão monetária

Valores monetários são representados internamente
por strings decimais.

Operações auxiliares utilizam BigInt para evitar
perdas de precisão associadas ao tipo number.

A biblioteca lossless-json preserva a representação
numérica durante a comunicação com o backend.

### Regras financeiras

O backend é a fonte de verdade para o cálculo das
taxas financeiras.

O frontend não replica as regras de cálculo de taxas.

### Tratamento de erros

Os erros da API são normalizados para um modelo
centralizado, permitindo mensagens consistentes
e tratamento adequado pelas interfaces.

Respostas inválidas são identificadas e tratadas.

Requisições de criação de transferências não são
repetidas automaticamente.

### Datas

As datas de negócio utilizam o formato ISO yyyy-MM-dd.

O fuso horário de referência é America/Sao_Paulo.

### Comunicação com a API

O frontend utiliza HttpClient e serviços tipados.

Durante o desenvolvimento, o proxy Angular encaminha
as requisições para o backend local.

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

```bash
npm start
```

A aplicação estará disponível em:

http://localhost:4200

O backend deverá estar disponível em:

http://localhost:8080

## Testes automatizados

```bash
npx ng test --watch=false
```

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

dist/transferflow-web/browser

## Contrato da API

| Método | Endpoint | Finalidade |
|--------|----------|------------|
| POST | /api/v1/transfers | Agendar transferência |
| POST | /api/v1/transfers/simulation | Simular taxa |
| GET | /api/v1/transfers | Listar transferências |
| GET | /api/v1/transfers/{id} | Consultar transferência |

## Homologação inicial

Baseline da fase F01, homologada em 24/12/2026.

| Indicador | Resultado |
|-----------|-----------|
| Testes automatizados | 357 aprovados |
| Suites de testes | 25 aprovadas |
| Verificações de homologação | 72 aprovadas |
| Arquivos TypeScript de produção | 45 |
| Arquivos TypeScript de testes | 25 |
| Bundle inicial | 381,28 kB |
| Transferência inicial estimada | 100,94 kB |
| Orçamento do bundle inicial | 500 kB |
| Compilação TypeScript | Aprovada |
| Build de produção | Aprovado |
| Regressão completa | Aprovada |

## Roadmap

- [x] F01 - Fundação e infraestrutura Angular.
- [ ] F02 - Agendamento e simulação de transferências.
- [ ] F03 - Extrato e detalhes de transferências.
- [ ] F04 - Docker, integração contínua e documentação.
- [ ] I01 - Homologação integrada com o backend.
- [ ] E01 - Entrega definitiva.

## Estado atual

A infraestrutura Angular está implementada e homologada.

Os serviços de integração com a API, modelos, validadores,
rotas, componentes compartilhados e tratamento de erros
estão disponíveis.

As páginas funcionais de agendamento, extrato e detalhes
serão concluídas nas próximas fases.

## Versionamento

O projeto utiliza Git e Conventional Commits.

Cada fase é implementada, testada e homologada antes
da publicação de suas alterações.

## Autor

Francisco Viana

- GitHub: https://github.com/FranciscoSViana
- LinkedIn: https://www.linkedin.com/in/franciscovianadev/