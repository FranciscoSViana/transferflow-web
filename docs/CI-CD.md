# Integração contínua

## 1. Objetivo

Automatizar as verificações de qualidade, compilação
e execução do frontend TransferFlow.

A infraestrutura atual implementa integração contínua,
sem publicação ou implantação automática.

## 2. Arquivos

```text
.github/workflows/frontend-ci.yml
scripts/ci/smoke-test.sh
```

## 3. Workflow

Nome:

```text
TransferFlow Frontend CI
```

Eventos:

- Push para main.
- Pull request destinado a main.
- Execução manual.

## 4. Fluxo

```mermaid
flowchart TD
    A[Push ou Pull Request]
    B[Checkout]
    C[Node.js e npm ci]
    D[Validacao TypeScript]
    E[Testes automatizados]
    F[Validacao baseline]
    G[Build Angular]
    H[Publicacao de artefatos]
    I[Build Docker]
    J[Inspecao da imagem]
    K[Smoke tests]
    L[Publicacao dos relatorios]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
```

## 5. Ambiente

| Configuração | Valor |
|--------------|-------|
| Runner | ubuntu-24.04 |
| Node.js | 24 |
| Fuso horário | America/Sao_Paulo |
| Baseline mínima | 521 testes |
| Imagem CI | transferflow-web:ci |
| Timeout por job | 20 minutos |

O workflow utiliza a versão principal 24 do Node.js.

O Dockerfile utiliza a versão específica 24.15.0.

## 6. Job quality

Responsável pelas verificações Angular:

1. Checkout do repositório.
2. Configuração do Node.js.
3. Instalação com npm ci.
4. Validação TypeScript de produção.
5. Validação TypeScript dos testes.
6. Execução dos testes Vitest.
7. Validação da quantidade de testes aprovados.
8. Build de produção.
9. Verificação dos artefatos.
10. Publicação dos relatórios e build.

A validação exige que todos os testes sejam aprovados
e que a quantidade seja igual ou superior a 521.

## 7. Job docker

Executado após a aprovação do job quality.

Responsabilidades:

1. Checkout.
2. Verificação do Docker.
3. Construção da imagem frontend.
4. Inspeção da imagem.
5. Execução dos smoke tests.
6. Publicação dos relatórios.

O Dockerfile também executa testes e validações
durante a construção da imagem.

## 8. Smoke tests

O script scripts/ci/smoke-test.sh verifica:

- Disponibilidade da imagem.
- Inicialização do container.
- Health check Docker.
- Execução sem root.
- Sintaxe Nginx.
- Rotas Angular.
- Cabeçalhos de segurança.
- MIME de JavaScript e CSS.
- Cache de bundles versionados.
- Arquivos estáticos inexistentes.
- Bloqueio de arquivos ocultos.
- Indisponibilidade do backend.
- Reinicialização do container.
- Ausência de erros fatais nos logs.

O script utiliza um container temporário
e remove os recursos ao finalizar.

## 9. Independência do backend

Os repositórios backend e frontend são independentes.

A pipeline frontend não realiza checkout do backend
nem depende de suas credenciais.

Os testes Angular utilizam dependências simuladas
quando necessário.

Os smoke tests Docker verificam a disponibilidade
do frontend e o comportamento do proxy diante
de um backend indisponível.

A integração com o backend real foi homologada
separadamente em ambiente Docker local.

## 10. Artefatos

| Artefato | Retenção |
|----------|----------|
| frontend-ci-reports | 14 dias |
| transferflow-web-build | 7 dias |
| frontend-docker-reports | 14 dias |

Os relatórios incluem logs de testes, build,
construção Docker e smoke tests.

A inspeção da imagem Docker também é disponibilizada.

## 11. Segurança do workflow

- Permissão contents: read.
- Nenhuma credencial de banco de dados.
- Nenhuma credencial de registry.
- Nenhum token de acesso ao repositório backend.
- Nenhuma publicação de imagem.
- Cancelamento de execuções anteriores concorrentes
  para o mesmo workflow e referência Git.

As actions são referenciadas por tags de versão principal.

A fixação por SHA de commit pode ser adotada
como endurecimento futuro da cadeia de fornecimento.

## 12. Orçamento de build

A configuração Angular estabelece:

| Categoria | Aviso | Erro |
|-----------|-------|------|
| Bundle inicial | 500 kB | 1 MB |
| Estilo de componente | 4 kB | 8 kB |

O workflow utiliza os limites definidos em angular.json.

Não existe uma validação adicional que transforme
o limite de aviso de 500 kB em falha obrigatória.

O bundle inicial homologado na fase F03
foi de 393,62 kB.

## 13. Homologação local

A fase F04.2.H validou:

- UTF-8 sem BOM.
- Quebras de linha LF.
- Sintaxe Bash.
- Sintaxe GitHub Actions com Actionlint.
- Preservação da imagem homologada.
- 28 requisições HTTP.
- 89 verificações aprovadas.
- Nenhuma reprovação.

Tempo total: 37,45 segundos.

## 14. Execução remota

A primeira execução remota deve ser verificada
na aba Actions do repositório frontend.

Critérios:

- Job quality aprovado.
- Job docker aprovado.
- Baseline mínima preservada.
- Artefatos publicados.
- Smoke tests aprovados.

A homologação local não substitui a confirmação
da execução no runner GitHub Actions.

## 15. Evoluções futuras

- Publicação em registry.
- Deploy automatizado.
- Análise de vulnerabilidades.
- SBOM.
- Assinatura de imagens.
- Testes end-to-end com backend real na CI.

Essas evoluções não são necessárias para
o escopo atual da avaliação técnica.

<!-- E01-FINAL -->

## Baseline final E01

A pipeline exige no minimo 521 testes aprovados.

A baseline frontend possui 27 suites.

O bundle inicial final homologado foi de
394,30 kB, abaixo do limite de aviso de 500 kB.

Os orcamentos Angular foram preservados.

A auditoria npm foi realizada separadamente.
Os riscos residuais estao registrados em SECURITY.md.

A aprovacao da ultima revisao depende da
execucao remota apos o commit final.
