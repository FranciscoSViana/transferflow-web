# Docker e Nginx

## 1. Objetivo

Disponibilizar uma forma reproduzível de construir
e executar o frontend TransferFlow.

A execução utiliza Docker diretamente, sem depender
de Docker Compose.

## 2. Arquivos de infraestrutura

```text
transferflow-web/
├── Dockerfile
├── .dockerignore
└── nginx/
    ├── nginx.conf
    └── default.conf.template
```

## 3. Estratégia multi-stage

### Estágio de compilação

Imagem base:

```text
node:24.15.0-bookworm-slim
```

Responsabilidades:

1. Instalar dependências com npm ci.
2. Validar TypeScript da aplicação.
3. Validar TypeScript dos testes.
4. Executar os testes automatizados.
5. Gerar o build de produção.
6. Validar os artefatos gerados.

### Estágio de execução

Imagem base:

```text
nginxinc/nginx-unprivileged:stable-alpine
```

Responsabilidades:

- Servir os arquivos estáticos Angular.
- Encaminhar requisições para a API.
- Configurar cabeçalhos de segurança.
- Controlar cache de arquivos estáticos.
- Disponibilizar health check.

A aplicação é executada com UID e GID 101.

A tag stable-alpine é mutável. A imagem final
homologada corresponde à versão disponível
durante sua construção.

## 4. Topologia dos containers

```mermaid
flowchart LR
    B[Navegador]
    N[Nginx Angular]
    A[Spring Boot API]
    H[(H2 em memoria)]

    B -->|localhost:4201| N
    N -->|Rede Docker porta 8080| A
    A --> H
```

Apenas o frontend precisa ter sua porta publicada
para o navegador.

O backend pode permanecer acessível somente
pela rede interna Docker.

## 5. Configuração

| Variável | Valor padrão |
|----------|--------------|
| BACKEND_URL | http://transferflow-api:8080 |
| NGINX_ENVSUBST_FILTER | ^BACKEND_URL$ |
| NGINX_ENVSUBST_OUTPUT_DIR | /tmp/nginx/conf.d |

BACKEND_URL deve representar a origem HTTP do backend,
sem incluir o caminho /api/v1 ou barra final.

A variável é uma configuração administrativa confiável,
não uma entrada fornecida por usuários da aplicação.

O entrypoint do Nginx processa o template durante
a inicialização do container.

A substituição é restrita à variável BACKEND_URL.

O proxy utiliza o resolvedor DNS interno do Docker.

## 6. Construção da imagem

Na raiz do frontend:

```bash
docker build -t transferflow-web:local .
```

A construção falha caso os testes, a compilação
TypeScript ou o build Angular sejam reprovados.

A sintaxe Nginx também é validada durante o build.

## 7. Execução integrada

A imagem transferflow-api:local deve estar disponível.

Crie a rede:

```bash
docker network create transferflow-network
```

Inicie o backend:

```bash
docker run -d --name transferflow-api --network transferflow-network -e SPRING_PROFILES_ACTIVE=docker -e TRANSFERFLOW_CORS_ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4201 transferflow-api:local
```

Inicie o frontend:

```bash
docker run -d --name transferflow-web --network transferflow-network -p 127.0.0.1:4201:8080 --memory 256m --cpus 1 --pids-limit 256 --cap-drop ALL --security-opt no-new-privileges:true -e BACKEND_URL=http://transferflow-api:8080 transferflow-web:local
```

## 8. Endereços

| Recurso | Endereço |
|---------|----------|
| Aplicação | http://localhost:4201 |
| Agendamento | http://localhost:4201/transfers/schedule |
| Extrato | http://localhost:4201/transfers/statement |
| Health check | http://localhost:4201/health |
| API pelo proxy | http://localhost:4201/api/v1/transfers |

## 9. Health check

O endpoint /health retorna:

```json
{
  "status": "UP"
}
```

Esse endpoint verifica a disponibilidade do Nginx.

Ele não representa a disponibilidade do backend.

A imagem utiliza health check Docker com:

- Intervalo de 30 segundos.
- Timeout de 5 segundos.
- Período inicial de 10 segundos.
- Até 3 falhas consecutivas.

## 10. Roteamento Angular

O Nginx utiliza fallback para index.html
nas rotas de navegação da SPA.

Arquivos estáticos inexistentes retornam HTTP 404.

Requisições da API não utilizam fallback Angular.

Essa separação evita que arquivos JavaScript
inexistentes recebam conteúdo HTML indevidamente.

## 11. Política de cache

| Recurso | Política |
|---------|----------|
| index.html | no-store |
| Rotas SPA | no-store |
| Bundles JS e CSS versionados | immutable |
| Respostas da API | no-store |
| Respostas de erro | no-store |

Bundles versionados elegíveis utilizam cache
de até 31536000 segundos.

O conteúdo principal da aplicação não utiliza
cache persistente.

## 12. Cabeçalhos de segurança

| Cabeçalho | Configuração |
|-----------|--------------|
| X-Content-Type-Options | nosniff |
| X-Frame-Options | DENY |
| Referrer-Policy | strict-origin-when-cross-origin |
| Permissions-Policy | Recursos não utilizados desabilitados |
| Content-Security-Policy | Política restritiva por origem |

A política de estilos permite unsafe-inline
para compatibilidade com a interface Angular.

Scripts inline não são autorizados pela política.

A configuração utiliza HTTP para execução local.
Uma publicação real exigiria HTTPS e controles
adicionais de segurança.

## 13. Indisponibilidade do backend

Caso o backend esteja indisponível:

- O Nginx permanece disponível.
- O health check frontend permanece funcional.
- As rotas Angular continuam acessíveis.
- As requisições da API podem retornar HTTP 502 ou 504.
- Não são realizadas novas tentativas automáticas
  de encaminhamento pelo proxy.

## 14. Diagnóstico

Consultar containers:

```bash
docker ps -a
```

Consultar logs:

```bash
docker logs transferflow-web
docker logs transferflow-api
```

Validar configuração Nginx:

```bash
docker exec transferflow-web nginx -t
```

Verificar usuário:

```bash
docker exec transferflow-web id
```

## 15. Encerramento

```bash
docker rm -f transferflow-web transferflow-api
docker network rm transferflow-network
```

A remoção ou encerramento do backend implica perda
dos dados armazenados no banco H2 em memória.

## 16. Resultado homologado

| Imagem | Identificador abreviado | Tamanho |
|--------|-------------------------|---------|
| transferflow-web:f04.1 | 495be8e02b23 | 92,7 MB |
| transferflow-api:local | e988072b4790 | 471 MB |

Os identificadores correspondem às imagens locais
homologadas em 24/12/2026.

## 17. Limitações

Não fazem parte da infraestrutura atual:

- Docker Compose.
- Publicação automática em registry.
- Orquestração Kubernetes.
- Deploy automatizado em nuvem.
- Certificados TLS.
- Persistência durável do banco.

<!-- E01-FINAL -->

## Configuracao CORS integrada

A origem http://localhost:4201 deve estar
explicitamente autorizada pelo backend.

Variavel:

    TRANSFERFLOW_CORS_ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4201

Nao utilizar wildcard para liberar origens
indiscriminadamente.

A imagem frontend posterior a F04 inclui
as melhorias responsivas do extrato.

Os comandos de criacao de containers destinam-se
a ambientes novos.

Nao remover ou reiniciar um backend existente
sem considerar a perda dos dados H2.
