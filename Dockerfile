# ============================================================
# TRANSFERFLOW WEB
# Estagio 1 - Compilacao e validacao Angular
# ============================================================

FROM node:24.15.0-bookworm-slim AS builder

WORKDIR /app

ENV CI=true \
    NG_CLI_ANALYTICS=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_AUDIT=false

COPY package.json package-lock.json ./

RUN npm ci --include=dev --no-audit --no-fund --ignore-scripts

COPY . .

RUN npx --no-install tsc \
    --noEmit \
    -p tsconfig.app.json

RUN npx --no-install tsc \
    --noEmit \
    -p tsconfig.spec.json

RUN npx --no-install ng test \
    --watch=false

RUN npx --no-install ng build \
    --configuration=production

RUN test -s /app/dist/transferflow-web/browser/index.html \
    && test -s /app/dist/transferflow-web/browser/favicon.svg


# ============================================================
# Estagio 2 - Servidor web Nginx
# ============================================================

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

LABEL org.opencontainers.image.title="TransferFlow Web" \
      org.opencontainers.image.description="Frontend para agendamento de transferencias financeiras" \
      org.opencontainers.image.source="https://github.com/FranciscoSViana/transferflow-web" \
      org.opencontainers.image.authors="Francisco Viana"

ENV BACKEND_URL=http://transferflow-api:8080 \
    NGINX_ENVSUBST_FILTER="^BACKEND_URL$" \
    NGINX_ENVSUBST_OUTPUT_DIR=/tmp/nginx/conf.d

USER root

RUN rm -rf /usr/share/nginx/html/* \
    && rm -f /etc/nginx/conf.d/default.conf \
    && mkdir -p /etc/nginx/templates \
    && mkdir -p /tmp/nginx/conf.d \
    && chown -R 101:101 /tmp/nginx

COPY nginx/nginx.conf /etc/nginx/nginx.conf

COPY nginx/default.conf.template \
    /etc/nginx/templates/default.conf.template

COPY --from=builder \
    /app/dist/transferflow-web/browser/ \
    /usr/share/nginx/html/

RUN chmod -R a=rX /usr/share/nginx/html \
    && chmod 644 /etc/nginx/nginx.conf \
    && chmod 644 /etc/nginx/templates/default.conf.template

USER 101:101

# ============================================================
# Validacao antecipada da configuracao Nginx
# ============================================================

RUN envsubst '${BACKEND_URL}' \
        < /etc/nginx/templates/default.conf.template \
        > /tmp/nginx/conf.d/default.conf \
    && nginx -t \
    && rm -f /tmp/nginx/conf.d/default.conf

EXPOSE 8080

HEALTHCHECK --interval=30s \
    --timeout=5s \
    --start-period=10s \
    --retries=3 \
    CMD wget -q -O /dev/null \
        http://127.0.0.1:8080/health || exit 1

STOPSIGNAL SIGQUIT

CMD ["nginx", "-g", "daemon off;"]
