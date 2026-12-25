# TransferFlow Web

Aplicação web para agendamento e consulta de transferências
financeiras, desenvolvida como parte de uma avaliação técnica
de desenvolvimento de software.

O frontend integra-se à API REST TransferFlow, responsável
pelas regras financeiras, cálculo das taxas e armazenamento
dos agendamentos.

## Repositórios

| Projeto | Repositório |
|---------|-------------|
| Backend | https://github.com/FranciscoSViana/transferflow-api |
| Frontend | https://github.com/FranciscoSViana/transferflow-web |

## Funcionalidades

### Agendamento de transferências

- Informar contas de origem e destino.
- Informar o valor da transferência.
- Selecionar a data da transferência.
- Validar os dados informados.
- Simular a taxa financeira.
- Apresentar o valor total da operação.
- Confirmar o agendamento.
- Apresentar o comprovante do agendamento.
- Tratar falhas de comunicação e validação.

### Extrato de transferências

- Consultar todos os agendamentos.
- Apresentar indicadores financeiros consolidados.
- Pesquisar por identificador ou número de conta.
- Ordenar e paginar os registros.
- Atualizar os dados.
- Acessar os detalhes de uma transferência.
- Apresentar estados de carregamento, erro e lista vazia.

### Detalhes da transferência

- Consultar uma transferência pelo identificador.
- Apresentar contas de origem e destino.
- Apresentar valor, taxa e total.
- Apresentar datas de agendamento e transferência.
- Tratar identificadores inválidos.
- Tratar transferências inexistentes.
- Retornar ao extrato.
- Iniciar um novo agendamento.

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
| Docker | Containerização |
| Nginx | Servidor web e proxy reverso |
| GitHub Actions | Integração contínua |

As versões exatas das dependências JavaScript são
controladas pelo arquivo package-lock.json.

## Arquitetura

A aplicação utiliza uma arquitetura modular organizada
por funcionalidades e responsabilidades.

```text
src/
├── app/
│   ├── core/
│   ├── shared/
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

### Principais decisões

- Organização por funcionalidades utilizando NgModules.
- Lazy loading dos módulos de negócio.
- Angular Signals para estados locais e valores derivados.
- RxJS para comunicação HTTP e operações assíncronas.
- Reactive Forms tipados.
- Tratamento centralizado de erros.
- Valores monetários representados por strings decimais.
- lossless-json para preservar a precisão dos dados JSON.
- BigInt para operações monetárias em unidades mínimas.
- Backend como fonte de verdade das regras financeiras.
- Localidade pt-BR e fuso horário America/Sao_Paulo.
- API acessada pelo caminho relativo /api/v1.
- Nginx como servidor web e proxy reverso.
- Container frontend executado sem privilégios de root.

O frontend não recalcula as taxas financeiras.

Mais informações em [Arquitetura](docs/ARCHITECTURE.md).

## Regras financeiras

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

As regras são processadas e validadas pelo backend.

## Pré-requisitos

Para execução local:

- Node.js 24.15.0.
- npm 11.12.1.
- Backend TransferFlow disponível na porta 8080.

Para execução com containers:

- Docker Engine ou Docker Desktop.
- Imagem Docker do backend TransferFlow.

Não é necessário instalar o Angular CLI globalmente.

## Instalação

Na raiz do projeto:

```bash
npm ci
```

## Execução local

Inicie o backend conforme as instruções do README
do repositório transferflow-api.

Em seguida, execute:

```bash
npm start
```

| Aplicação | Endereço |
|-----------|----------|
| Frontend | http://localhost:4200 |
| Backend | http://localhost:8080 |
| Swagger | http://localhost:8080/swagger-ui/index.html |
| Health check backend | http://localhost:8080/actuator/health |

O Swagger deve estar habilitado no perfil utilizado
pelo backend.

Durante o desenvolvimento, proxy.conf.json encaminha
as requisições /api/** para http://localhost:8080.

## Execução com Docker

Construa a imagem do backend conforme a documentação
do respectivo repositório, utilizando a tag:

```text
transferflow-api:local
```

Na raiz do frontend, construa a imagem:

```bash
docker build -t transferflow-web:local .
```

Crie uma rede Docker:

```bash
docker network create transferflow-network
```

Inicie o backend:

```bash
docker run -d --name transferflow-api --network transferflow-network -e SPRING_PROFILES_ACTIVE=docker transferflow-api:local
```

Inicie o frontend:

```bash
docker run -d --name transferflow-web --network transferflow-network -p 127.0.0.1:4201:8080 -e BACKEND_URL=http://transferflow-api:8080 transferflow-web:local
```

Acesse:

- Aplicação: http://localhost:4201
- Health check: http://localhost:4201/health
- API pelo proxy: http://localhost:4201/api/v1/transfers

Para encerrar:

```bash
docker rm -f transferflow-web transferflow-api
docker network rm transferflow-network
```

O backend utiliza H2 em memória. Os agendamentos são
descartados quando seu processo é encerrado.

Consulte [Docker e Nginx](docs/DOCKER.md) para detalhes
sobre configuração, segurança e execução.

## Rotas da aplicação

| Rota | Finalidade |
|------|------------|
| / | Redirecionamento inicial |
| /transfers/schedule | Agendamento |
| /transfers/statement | Extrato |
| /transfers/:id/details | Detalhes |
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

A data corresponde ao cenário de homologação.
Para novas execuções, utilize uma data válida.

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

Os erros da API utilizam application/problem+json.

## Testes automatizados

```bash
npm test -- --watch=false
```

## Validação TypeScript

```bash
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.spec.json
```

## Build de produção

```bash
npm run build -- --configuration=production
```

Diretório de saída:

```text
dist/transferflow-web/browser
```

## Integração contínua

O workflow está disponível em:

```text
.github/workflows/frontend-ci.yml
```

A pipeline é acionada por push e pull request para
a branch main, além de execução manual.

A pipeline possui dois jobs:

1. Qualidade e build Angular.
2. Docker e smoke tests.

São realizadas validações de TypeScript, testes
automatizados, build de produção, construção da
imagem Docker e smoke tests HTTP.

O workflow exige uma baseline mínima de 521 testes
frontend aprovados.

A validação local do workflow foi concluída.
A primeira execução remota deve ser confirmada
após sua publicação no GitHub.

Mais informações em [Integração contínua](docs/CI-CD.md).

## Resultados de homologação

Baseline homologada em 24/12/2026.

### Testes automatizados

| Indicador | Resultado |
|-----------|-----------|
| Testes frontend | 521 aprovados |
| Suítes frontend | 26 |
| Testes backend | 467 aprovados |
| Suítes backend | 26 |
| Total de testes | 988 |
| Total de suítes | 52 |
| Testes reprovados | 0 |

### Build Angular

| Indicador | Resultado |
|-----------|-----------|
| Bundle inicial | 394,30 kB |
| Transferência inicial estimada | 103,84 kB |
| Limite de aviso | 500 kB |
| Limite de erro | 1 MB |
| Margem até o aviso | 106,38 kB |
| Redução após otimização F03 | 38,11% |
| Lazy loading | Preservado |

### Homologações complementares

| Etapa | Verificações aprovadas |
|-------|------------------------|
| F03.H.R2 - Integração HTTP local | 233 |
| F04.1.H2 - Docker e Nginx | 176 |
| F04.1.H3 - Integração entre containers | 595 |
| F04.2.H - Smoke tests CI | 89 |
| Total das etapas acima | 1093 |

As verificações complementares não representam
novos testes unitários e podem cobrir cenários
já exercitados pelos testes automatizados.

### Imagens Docker homologadas

| Imagem | Tamanho local |
|--------|---------------|
| transferflow-web:f04.1 | 92,7 MB |
| transferflow-api:local | 471 MB |

### Cenários financeiros

| Prazo | Transferência | Taxa | Total |
|-------|---------------|------|-------|
| D+0 | R$ 1.000,00 | R$ 28,00 | R$ 1.028,00 |
| D+10 | R$ 2.000,00 | R$ 12,00 | R$ 2.012,00 |
| D+20 | R$ 3.000,00 | R$ 246,00 | R$ 3.246,00 |
| Total | R$ 6.000,00 | R$ 286,00 | R$ 6.286,00 |

## Limitações conhecidas

- Não realiza movimentação efetiva de recursos.
- Utiliza banco H2 em memória.
- Não possui autenticação ou autorização.
- Não possui garantia de idempotência distribuída.
- Não possui integração com instituições financeiras.
- Não realiza deploy automatizado em nuvem.
- A pipeline frontend não inicia o backend real.
- A homologação HTTP não substitui testes visuais.

Em caso de confirmação com resultado incerto,
a aplicação orienta a consulta ao extrato antes
de uma nova tentativa.

Essas decisões preservam o escopo da avaliação técnica.

## Documentação técnica

| Documento | Finalidade |
|-----------|------------|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Arquitetura e decisões |
| [DOCKER.md](docs/DOCKER.md) | Docker e Nginx |
| [CI-CD.md](docs/CI-CD.md) | Integração contínua |
| [TESTING.md](docs/TESTING.md) | Estratégia de testes |
| [HOMOLOGATION.md](docs/HOMOLOGATION.md) | Evidências e resultados |

## Roadmap

- [x] F01 - Fundação e infraestrutura Angular.
- [x] F02 - Agendamento e simulação de transferências.
- [x] F03 - Extrato e detalhes de transferências.
- [x] F04 - Implementação e homologação local da infraestrutura.
- [ ] F04.G - Confirmação da execução remota da CI.
- [ ] I01 - Homologação integrada final.
- [ ] E01 - Entrega definitiva.

## Versionamento

O projeto utiliza Git e Conventional Commits.

Cada fase é implementada, testada e homologada
antes da publicação de suas alterações.

Os repositórios de frontend e backend são mantidos
separadamente para preservar a independência
de versionamento e entrega.

## Autor

Francisco Viana

- GitHub: https://github.com/FranciscoSViana
- LinkedIn: https://www.linkedin.com/in/franciscovianadev/

<!-- E01-FINAL -->

## Baseline final

| Indicador | Resultado |
|-----------|-----------|
| Testes backend | 467 |
| Testes frontend | 521 |
| Total de testes | 988 |
| Suites backend | 26 |
| Suites frontend | 27 |
| Total de suites | 53 |
| Bundle inicial | 394,30 kB |
| Bundle lazy de transferencias | 479,82 kB |

O extrato possui apresentacao responsiva por
cartoes em telas de ate 768 pixels.

### Documentacao final

- [Seguranca](docs/SECURITY.md)
- [Entrega tecnica](docs/FINAL-DELIVERY.md)

### Configuracao integrada

Para execucao local nas portas 4200 e 4201,
configure no backend:

    TRANSFERFLOW_CORS_ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4201

O banco H2 e volatil. Nao reinicie o backend
caso deseje preservar os agendamentos existentes.

A aplicacao destina-se a avaliacao tecnica.
Consulte SECURITY.md para os riscos residuais.
