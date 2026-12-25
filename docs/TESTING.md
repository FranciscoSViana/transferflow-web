# Estratégia de testes

## 1. Objetivo

Garantir a qualidade do frontend TransferFlow,
preservar as regras de apresentação e reduzir
regressões durante sua evolução.

## 2. Ferramentas

- Vitest.
- Angular TestBed.
- HttpTestingController.
- RouterTestingHarness.
- TypeScript.
- Docker.
- Bash.
- PowerShell.
- Actionlint.

## 3. Categorias

### Testes unitários

Validam responsabilidades isoladas:

- Serviços monetários.
- Serviços de datas.
- Validadores.
- Mapeamento JSON.
- Tratamento de erros.
- Internacionalização.
- Serviços HTTP.

### Testes de componentes

Validam:

- Renderização.
- Formulários.
- Estados de carregamento.
- Estados de erro.
- Estados vazios.
- Simulação de transferências.
- Confirmação de agendamentos.
- Extrato.
- Pesquisa.
- Ordenação.
- Paginação.
- Detalhes.

### Testes de integração Angular

Validam:

- Navegação entre rotas.
- Redirecionamentos.
- Carregamento lazy.
- Integração dos componentes com os módulos.
- Configuração de providers.
- Internacionalização do paginador.
- Comunicação HTTP simulada.

### Homologação HTTP

Valida a comunicação real entre frontend,
proxy HTTP e backend.

### Smoke tests Docker

Validam a disponibilidade do container,
a configuração Nginx e os principais
comportamentos da infraestrutura HTTP.

## 4. Execução

Instalação:

```bash
npm ci
```

Testes:

```bash
npm test -- --watch=false
```

Validação TypeScript:

```bash
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.spec.json
```

Build:

```bash
npm run build -- --configuration=production
```

Smoke tests em ambiente Bash com Docker disponível:

```bash
bash scripts/ci/smoke-test.sh transferflow-web:local
```

A imagem indicada deve existir antes da execução.

## 5. Baseline

| Fase | Testes frontend aprovados |
|------|---------------------------|
| F01 | 357 |
| F02 | 398 |
| F03 | 494 |

A fase F04 preservou a baseline funcional da F03.

## 6. Resultado consolidado

| Indicador | Frontend | Backend |
|-----------|----------|---------|
| Testes aprovados | 494 | 467 |
| Suítes aprovadas | 26 | 26 |
| Testes reprovados | 0 | 0 |

Total de testes automatizados: 961.

Total de suítes: 52.

Os resultados correspondem às baselines homologadas
de cada aplicação.

## 7. Cenários financeiros

São considerados cenários envolvendo:

- Valores monetários positivos.
- Valores com duas casas decimais.
- Valores monetários de grande magnitude.
- Preservação da precisão decimal.
- Contas com zeros à esquerda.
- Contas de origem e destino diferentes.
- Datas válidas e inválidas.
- Antecedência máxima de 50 dias.
- Taxas financeiras retornadas pelo backend.

O frontend não substitui os testes das regras
financeiras existentes no backend.

## 8. Cenários de erro

- Dados inválidos.
- Identificador inválido.
- Transferência inexistente.
- Taxa não aplicável.
- Erros de rede.
- Indisponibilidade do servidor.
- Resposta incompatível com o contrato.
- Resultado incerto de confirmação.

## 9. Infraestrutura

| Etapa | Verificações aprovadas |
|-------|------------------------|
| F03.H.R2 | 233 |
| F04.1.H2 | 176 |
| F04.1.H3 | 595 |
| F04.2.H | 89 |

Essas verificações complementam os testes
automatizados e não devem ser contabilizadas
como testes unitários adicionais.

## 10. Critérios de aprovação

- Nenhum teste automatizado reprovado.
- Baseline mínima de 494 testes frontend.
- TypeScript de produção válido.
- TypeScript dos testes válido.
- Build de produção aprovado.
- Configuração Nginx válida.
- Smoke tests aprovados.
- Integração HTTP consistente.

## 11. Limitações

A cobertura percentual do frontend não é declarada,
pois não há relatório consolidado de cobertura
homologado nesta etapa.

Os testes HTTP não substituem testes end-to-end
executados em um navegador real.

A validação visual responsiva final permanece
prevista na fase I01.

<!-- E01-FINAL -->

## Baseline final I01/E01

| Fase | Testes frontend |
|------|-----------------|
| F01 | 357 |
| F02 | 398 |
| F03 | 494 |
| F04 | 494 |
| I01 | 521 |

A suite adicional de responsividade contempla
27 testes automatizados.

Cenarios cobertos:

- Renderizacao dos cartoes.
- Identificacao dos agendamentos.
- Apresentacao de valores e datas.
- Links de detalhes.
- Ordenacao.
- Pesquisa.
- Paginacao.
- Estados vazios.
- Carregamento.
- Erros.
- Compartilhamento dos dados do extrato.

Resultado consolidado:

- Backend: 467 testes em 26 suites.
- Frontend: 521 testes em 27 suites.
- Total: 988 testes em 53 suites.

Os testes de DOM nao substituem testes
visuais completos em navegadores reais.
