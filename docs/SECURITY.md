# Segurança do TransferFlow Web

## 1. Objetivo

Documentar os controles de segurança implementados,
os resultados das auditorias e os riscos residuais.

O TransferFlow é uma aplicação desenvolvida para
uma avaliação técnica, não um sistema bancário
autorizado a executar movimentações financeiras reais.

## 2. Controles implementados

- Content-Security-Policy.
- X-Content-Type-Options: nosniff.
- X-Frame-Options: DENY.
- Referrer-Policy.
- Permissions-Policy.
- Bloqueio de arquivos ocultos.
- Cache restritivo para respostas da API.
- Execução do Nginx sem privilégios de root.
- Imagem Docker multi-stage.
- Validação dos dados de entrada.
- Normalização de erros HTTP.
- Ausência de repetição automática de requisições
  de criação de agendamentos.
- Configuração explícita de origens CORS no backend.

## 3. Segurança financeira

O backend é responsável pelas regras financeiras,
validação definitiva e cálculo das taxas.

O frontend utiliza strings decimais, BigInt e
lossless-json para preservar a precisão monetária.

A aplicação não executa transferências bancárias reais.

## 4. Auditoria de dependências

Data: 24/12/2026.

Ambiente:

- Node.js 24.15.0.
- npm 11.12.1.
- Angular 21.
- Angular CLI 21.2.34.

Comandos utilizados:

    npm audit --json
    npm audit --omit=dev --json

### Resultado

| Severidade | Auditoria completa | Sem dev |
|------------|--------------------|---------|
| Informativa | 0 | 0 |
| Baixa | 0 | 0 |
| Moderada | 13 | 0 |
| Alta | 5 | 0 |
| Crítica | 0 | 0 |
| Total | 18 | 0 |

Os resultados representam os pacotes sinalizados
pela auditoria npm na data de execução.

### Dependências de severidade alta

- beasties.
- css-select.
- domutils.
- htmlparser2.
- tar.

A dependência transitiva glob também apresentou
vulnerabilidades de severidade moderada.

## 5. Riscos residuais

As vulnerabilidades identificadas estão associadas
à árvore de dependências de desenvolvimento.

A imagem final utiliza Nginx e os artefatos
compilados do Angular, sem instalar Node.js
ou copiar o diretório node_modules.

Essa arquitetura reduz a exposição em execução,
mas não elimina riscos na cadeia de fornecimento,
na instalação de dependências ou durante o build.

A auditoria npm não substitui a análise de
vulnerabilidades das imagens Docker, do Nginx,
do sistema operacional ou das dependências Java.

## 6. Decisão de manutenção

A baseline Angular 21 foi temporariamente preservada
para a entrega da avaliação técnica.

Não foram executados:

- npm audit fix --force.
- Atualizações major automáticas.
- Overrides de dependências.
- Alterações no package-lock.json.

As correções disponíveis não foram homologadas
nesta etapa.

Esta decisão não representa a resolução das
vulnerabilidades identificadas.

## 7. Plano de remediação

Antes de uma publicação em produção:

1. Avaliar correções compatíveis com Angular 21.
2. Atualizar dependências em branch isolada.
3. Avaliar a migração para Angular 22 ou versão
   suportada mais recente.
4. Executar novamente todos os testes.
5. Executar auditorias npm.
6. Analisar vulnerabilidades das imagens Docker.
7. Gerar inventário de componentes SBOM.
8. Revisar a cadeia de fornecimento da CI.
9. Homologar novamente a integração HTTP.
10. Avaliar formalmente os riscos remanescentes.

## 8. Limitações de segurança

Não fazem parte do escopo da avaliação:

- Autenticação e autorização.
- Integração com instituições financeiras.
- Persistência durável.
- Idempotência garantida pelo backend.
- Gestão de segredos em produção.
- Infraestrutura HTTPS pública.
- Monitoramento contínuo de segurança.

A aplicação deve permanecer restrita ao ambiente
de avaliação até que os controles necessários
para produção sejam implementados.
