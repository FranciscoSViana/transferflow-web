# TransferFlow - Entrega técnica

## 1. Identificação

Projeto: TransferFlow.

Desenvolvedor: Francisco Viana.

Data da baseline: 24/12/2026.

Objetivo: avaliação técnica de desenvolvimento
Java, Spring Boot e Angular.

## 2. Repositórios

Backend:

https://github.com/FranciscoSViana/transferflow-api

Frontend:

https://github.com/FranciscoSViana/transferflow-web

Os repositórios possuem histórico de implementação,
documentação, testes e pipelines independentes.

## 3. Tecnologias

### Backend

- Java 11.
- Spring Boot 2.7.18.
- Maven.
- Spring Data JPA.
- Hibernate.
- Bean Validation.
- H2 em memória.
- Spring Boot Actuator.
- OpenAPI e Swagger.
- JUnit 5.
- Mockito.
- MockMvc.
- JaCoCo.

### Frontend

- Angular 21.
- Angular Material.
- TypeScript.
- RxJS.
- Angular Signals.
- Reactive Forms.
- SCSS.
- Vitest.
- lossless-json.

### Infraestrutura

- Docker.
- Nginx.
- GitHub Actions.
- PowerShell.
- Bash.

## 4. Requisitos funcionais

| Requisito | Situação |
|-----------|----------|
| Agendamento de transferências | Implementado |
| Conta de origem | Implementado |
| Conta de destino | Implementado |
| Valor da transferência | Implementado |
| Data da transferência | Implementado |
| Data do agendamento | Implementado |
| Cálculo automático da taxa | Implementado |
| Bloqueio de prazo sem taxa aplicável | Implementado |
| Extrato de agendamentos | Implementado |
| Banco H2 em memória | Implementado |
| Backend Java 11 | Implementado |
| Interface Angular | Implementado |
| Documentação técnica | Implementado |
| Histórico Git | Implementado |

## 5. Regras financeiras

| Antecedência | Taxa fixa | Percentual |
|--------------|-----------|------------|
| Mesmo dia | R$ 3,00 | 2,5% |
| 1 a 10 dias | R$ 12,00 | 0% |
| 11 a 20 dias | R$ 0,00 | 8,2% |
| 21 a 30 dias | R$ 0,00 | 6,9% |
| 31 a 40 dias | R$ 0,00 | 4,7% |
| 41 a 50 dias | R$ 0,00 | 1,7% |

Datas anteriores ao agendamento e prazos
superiores a 50 dias não são permitidos.

## 6. Funcionalidades complementares

- Simulação antes da confirmação.
- Comprovante de agendamento.
- Consulta individual.
- Indicadores financeiros consolidados.
- Pesquisa.
- Ordenação.
- Paginação.
- Extrato responsivo.
- Tratamento padronizado de erros.
- Preservação da precisão monetária.
- Documentação OpenAPI.
- Health checks.
- Containerização.
- Integração contínua.

## 7. Testes automatizados

| Indicador | Backend | Frontend | Total |
|-----------|---------|----------|-------|
| Testes aprovados | 467 | 521 | 988 |
| Suítes aprovadas | 26 | 27 | 53 |
| Testes reprovados | 0 | 0 | 0 |

Os números representam as baselines homologadas
das duas aplicações.

As verificações HTTP, Docker e de infraestrutura
são evidências complementares e não foram somadas
ao total de testes automatizados.

## 8. Build frontend

| Indicador | Resultado |
|-----------|-----------|
| Bundle inicial | 394,30 kB |
| Transferência inicial estimada | 103,84 kB |
| Bundle lazy de transferências | 479,82 kB |
| Transferência lazy estimada | 86,96 kB |
| Avisos de orçamento Angular | 0 |

## 9. Homologação integrada

O ambiente integrado foi executado utilizando
containers independentes em uma rede Docker.

A homologação funcional utilizou seis
agendamentos de R$ 1.000,00.

| Prazo | Valor | Taxa | Total |
|-------|-------|------|-------|
| D+0 | R$ 1.000,00 | R$ 28,00 | R$ 1.028,00 |
| D+10 | R$ 1.000,00 | R$ 12,00 | R$ 1.012,00 |
| D+20 | R$ 1.000,00 | R$ 82,00 | R$ 1.082,00 |
| D+30 | R$ 1.000,00 | R$ 69,00 | R$ 1.069,00 |
| D+40 | R$ 1.000,00 | R$ 47,00 | R$ 1.047,00 |
| D+50 | R$ 1.000,00 | R$ 17,00 | R$ 1.017,00 |
| Total | R$ 6.000,00 | R$ 255,00 | R$ 6.255,00 |

## 10. Responsividade

O extrato utiliza tabela em telas maiores e
cartões individuais em telas de até 768 pixels.

As duas apresentações compartilham os mesmos
dados, filtros, ordenação e paginação.

Foram adicionados 27 testes automatizados
específicos para o extrato responsivo.

A apresentação dos cartões mobile foi
verificada visualmente.

A cobertura visual manual não foi exaustiva
para todos os tamanhos de tela e interações.

## 11. Segurança

A auditoria npm identificou 18 pacotes
com vulnerabilidades na árvore completa:

- 13 de severidade moderada.
- 5 de severidade alta.
- Nenhuma de severidade crítica.

A auditoria sem dependências de desenvolvimento
não reportou vulnerabilidades.

Consultar SECURITY.md para detalhes,
limitações e plano de remediação.

## 12. Execução

Consultar README.md e DOCKER.md.

Não é necessário utilizar Docker Compose.

O banco H2 é volátil. O encerramento do backend
implica perda dos agendamentos armazenados.

## 13. Limitações

- Aplicação destinada à avaliação técnica.
- Não realiza movimentações financeiras reais.
- Não possui autenticação ou autorização.
- Não possui persistência durável.
- Não possui idempotência garantida no backend.
- Não possui implantação pública automatizada.
- Não possui testes E2E completos em navegador.

O Java 11 foi preservado por exigência
da avaliação técnica.

O Spring Boot 2.7.18 foi utilizado por
compatibilidade com essa versão do Java,
apesar do encerramento do suporte comunitário
regular dessa linha.

## 14. Checklist de entrega

- [x] Backend implementado.
- [x] Frontend implementado.
- [x] Regras financeiras implementadas.
- [x] Testes automatizados homologados.
- [x] Integração Docker homologada.
- [x] Extrato responsivo implementado.
- [x] Auditoria npm realizada.
- [x] Riscos residuais documentados.
- [ ] Homologação da consolidação final.
- [ ] Commit e push finais.
- [ ] Confirmação das pipelines finais.
- [ ] Verificação de acesso pelo avaliador.
- [ ] Entrega definitiva.
