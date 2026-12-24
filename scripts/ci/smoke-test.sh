
#!/usr/bin/env bash

set -Eeuo pipefail

IMAGE="${1:-transferflow-web:ci}"

CONTAINER="transferflow-web-ci-$$"

PORT="${SMOKE_TEST_PORT:-18081}"

BASE_URL="http://127.0.0.1:${PORT}"

TEMP_DIR="$(mktemp -d)"

HEADERS="${TEMP_DIR}/headers.txt"

BODY="${TEMP_DIR}/body.txt"

PASSED=0
FAILED=0
REQUESTS=0

HTTP_STATUS=""

CONTAINER_CREATED=false

log() {
    printf '%s\n' "$*"
}

pass() {
    PASSED=$((PASSED + 1))
    log "[OK] $*"
}

fail() {
    FAILED=$((FAILED + 1))
    log "[ERRO] $*" >&2
    exit 1
}

cleanup() {
    local exit_code=$?

    trap - EXIT

    set +e

    if [[ "${CONTAINER_CREATED}" == "true" ]]; then

        if [[ "${exit_code}" -ne 0 ]]; then
            log "LOGS DO CONTAINER:"
            docker logs --tail 100 "${CONTAINER}"
        fi

        if ! docker rm -f "${CONTAINER}" >/dev/null; then
            log "[ERRO] Falha na limpeza do container."
            exit_code=1
        fi
    fi

    rm -rf "${TEMP_DIR}"

    log ""
    log "========================================"
    log "RESULTADO DOS SMOKE TESTS"
    log "========================================"
    log "Requisicoes HTTP: ${REQUESTS}"
    log "Verificacoes aprovadas: ${PASSED}"
    log "Verificacoes reprovadas: ${FAILED}"

    if [[ "${exit_code}" -eq 0 ]]; then
        log "SMOKE TESTS APROVADOS."
    else
        log "SMOKE TESTS REPROVADOS."
    fi

    exit "${exit_code}"
}

trap cleanup EXIT

request() {
    local path="$1"

    REQUESTS=$((REQUESTS + 1))

    HTTP_STATUS="$(
        curl \
            --silent \
            --show-error \
            --connect-timeout 5 \
            --max-time 45 \
            --dump-header "${HEADERS}" \
            --output "${BODY}" \
            --write-out '%{http_code}' \
            "${BASE_URL}${path}"
    )"

    log "GET ${path} -> HTTP ${HTTP_STATUS}"
}

assert_status() {
    local expected="$1"

    if [[ "${HTTP_STATUS}" != "${expected}" ]]; then
        fail "HTTP esperado ${expected}, recebido ${HTTP_STATUS}"
    fi

    pass "HTTP ${expected}"
}

assert_header() {
    local pattern="$1"
    local description="$2"

    if ! grep -Eiq "${pattern}" "${HEADERS}"; then
        fail "${description}"
    fi

    pass "${description}"
}

assert_body() {
    local pattern="$1"
    local description="$2"

    if ! grep -Eq "${pattern}" "${BODY}"; then
        fail "${description}"
    fi

    pass "${description}"
}

wait_healthy() {
    local state

    for ((attempt = 1; attempt <= 60; attempt++)); do

        state="$(
            docker inspect \
                --format='{{.State.Status}}|{{.State.Health.Status}}' \
                "${CONTAINER}"
        )"

        log "Container: ${state}"

        case "${state}" in
            running\|healthy)
                pass "Container running e healthy"
                return
                ;;
            exited\|*|dead\|*)
                fail "Container interrompido"
                ;;
        esac

        sleep 2
    done

    fail "Timeout aguardando health check"
}

log "========================================"
log "TRANSFERFLOW WEB - SMOKE TESTS CI"
log "========================================"

log "Imagem: ${IMAGE}"
log "Container: ${CONTAINER}"
log "URL: ${BASE_URL}"

log ""
log "1. VALIDACAO DA IMAGEM"

docker image inspect "${IMAGE}" >/dev/null

pass "Imagem Docker disponivel"

log ""
log "2. INICIALIZACAO DO CONTAINER"

docker run \
    --detach \
    --name "${CONTAINER}" \
    --publish "127.0.0.1:${PORT}:8080" \
    --memory 256m \
    --cpus 1 \
    --pids-limit 256 \
    --cap-drop ALL \
    --security-opt no-new-privileges:true \
    --env BACKEND_URL=http://127.0.0.1:65535 \
    "${IMAGE}"

CONTAINER_CREATED=true

wait_healthy

log ""
log "3. USUARIO E CONFIGURACAO NGINX"

USER_ID="$(
    docker exec "${CONTAINER}" id -u
)"

if [[ "${USER_ID}" != "101" ]]; then
    fail "Usuario inesperado: ${USER_ID}"
fi

pass "Nginx executado como usuario 101"

docker exec "${CONTAINER}" nginx -t

pass "Configuracao Nginx valida"

log ""
log "4. HEALTH CHECK"

request "/health"

assert_status 200

log ""
log "5. ROTAS DA SPA"

ROUTES=(
    "/"
    "/transfers"
    "/transfers/schedule"
    "/transfers/statement"
    "/transfers/00000000-0000-4000-8000-000000000001/details"
    "/not-found"
    "/rota-inexistente"
)

for route in "${ROUTES[@]}"; do

    request "${route}"

    assert_status 200

    assert_header \
        '^Content-Type:[[:space:]]*text/html' \
        "Content-Type HTML"

    assert_body \
        '<app-root' \
        "Aplicacao Angular presente"

done

log ""
log "6. CABECALHOS DE SEGURANCA"

request "/"

assert_status 200

assert_header \
    '^X-Content-Type-Options:[[:space:]]*nosniff' \
    "Protecao MIME nosniff"

assert_header \
    '^X-Frame-Options:' \
    "Protecao contra clickjacking"

assert_header \
    '^Referrer-Policy:' \
    "Referrer-Policy presente"

assert_header \
    '^Content-Security-Policy:' \
    "Content-Security-Policy presente"

assert_header \
    '^Permissions-Policy:' \
    "Permissions-Policy presente"

assert_header \
    '^Cache-Control:.*(no-cache|no-store)' \
    "HTML sem cache persistente"

log ""
log "7. DESCOBERTA DOS BUNDLES"

mapfile -t ASSETS < <(
    grep -Eo \
        '(src|href)="[^"]+\.(js|css)"' \
        "${BODY}" |
    cut -d '"' -f 2 |
    sort -u
)

if [[ "${#ASSETS[@]}" -eq 0 ]]; then
    fail "Nenhum bundle encontrado"
fi

pass "Bundles encontrados: ${#ASSETS[@]}"

JS_COUNT=0
CSS_COUNT=0

for asset in "${ASSETS[@]}"; do

    asset="${asset#/}"

    request "/${asset}"

    assert_status 200

    if [[ "${asset}" == *.js ]]; then

        assert_header \
            '^Content-Type:.*(javascript|ecmascript)' \
            "JavaScript com MIME correto"

        JS_COUNT=$((JS_COUNT + 1))

    elif [[ "${asset}" == *.css ]]; then

        assert_header \
            '^Content-Type:[[:space:]]*text/css' \
            "CSS com MIME correto"

        CSS_COUNT=$((CSS_COUNT + 1))
    fi

    if grep -Eq '<app-root' "${BODY}"; then
        fail "Bundle retornou HTML da SPA"
    fi

    pass "Bundle nao retorna HTML"

    assert_header \
        '^Cache-Control:.*immutable' \
        "Bundle versionado com cache immutable"

done

if [[ "${JS_COUNT}" -lt 1 || "${CSS_COUNT}" -lt 1 ]]; then
    fail "Bundles JavaScript ou CSS ausentes"
fi

pass "Bundles JavaScript e CSS validados"

log ""
log "8. ASSETS INEXISTENTES"

MISSING_ASSETS=(
    "/chunk-INEXISTENTE.js"
    "/styles-INEXISTENTE.css"
    "/imagem-inexistente.png"
    "/arquivo-inexistente.svg"
    "/arquivo-inexistente.woff2"
    "/arquivo-inexistente.js.map"
)

for asset in "${MISSING_ASSETS[@]}"; do

    request "${asset}"

    assert_status 404

    if grep -Eq '<app-root' "${BODY}"; then
        fail "Asset inexistente retornou SPA"
    fi

    pass "Asset inexistente sem fallback SPA"

    assert_header \
        '^Cache-Control:.*no-store' \
        "Erro sem cache persistente"

done

log ""
log "9. PROTECAO DE ARQUIVOS OCULTOS"

HIDDEN_FILES=(
    "/.env"
    "/.git/config"
    "/.gitignore"
    "/.dockerignore"
    "/.npmrc"
)

for file in "${HIDDEN_FILES[@]}"; do

    request "${file}"

    assert_status 403

    assert_header \
        '^Cache-Control:.*no-store' \
        "Arquivo bloqueado sem cache"

done

log ""
log "10. INDISPONIBILIDADE DO BACKEND"

request "/api/v1/transfers"

case "${HTTP_STATUS}" in
    502|504)
        pass "Proxy sinaliza backend indisponivel"
        ;;
    *)
        fail "Esperado HTTP 502 ou 504"
        ;;
esac

assert_header \
    '^Cache-Control:.*no-store' \
    "Erro do proxy sem cache persistente"

if grep -Eq '<app-root' "${BODY}"; then
    fail "Erro da API retornou HTML Angular"
fi

pass "API sem fallback indevido para SPA"

log ""
log "11. FRONTEND APOS FALHA DO BACKEND"

request "/health"

assert_status 200

request "/transfers/statement"

assert_status 200

assert_body \
    '<app-root' \
    "SPA permanece disponivel"

log ""
log "12. REINICIALIZACAO DO FRONTEND"

docker restart "${CONTAINER}" >/dev/null

wait_healthy

request "/"

assert_status 200

assert_body \
    '<app-root' \
    "Aplicacao disponivel apos restart"

log ""
log "13. VERIFICACAO DOS LOGS"

CONTAINER_LOGS="$(
    docker logs "${CONTAINER}" 2>&1
)"

if grep -Eq '\[emerg\]|\[alert\]' <<< "${CONTAINER_LOGS}"; then
    fail "Erro fatal encontrado nos logs Nginx"
fi

pass "Nenhum erro fatal Nginx"

log ""
log "Todas as etapas foram executadas."
