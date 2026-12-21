# syntax=docker/dockerfile:1.7
# fanfarr frontend image (ADR 0010): static build served by Caddy, which also proxies /api.

ARG NODE_VERSION=24

# ---- build (runs on the build host; output is architecture-independent) ---------------------
FROM --platform=$BUILDPLATFORM node:${NODE_VERSION}-slim AS build
ARG PNPM_VERSION=12.30.1
RUN npm install --global --no-fund --no-audit "pnpm@${PNPM_VERSION}"
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# ---- runtime -------------------------------------------------------------------------------
FROM caddy:2-alpine
ARG FANFARR_VERSION=0.0.0-dev
LABEL org.opencontainers.image.title="fanfarr-frontend" \
      org.opencontainers.image.version="${FANFARR_VERSION}" \
      org.opencontainers.image.description="Web UI for fanfarr" \
      org.opencontainers.image.licenses="GPL-3.0-or-later"

# Run unprivileged: port 8687 needs no capability, so drop the image's cap_net_bind_service
# (file capabilities break under no-new-privileges).
RUN apk add --no-cache libcap \
 && setcap -r /usr/bin/caddy \
 && apk del libcap \
 && chown -R 1000:1000 /config /data

COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv

ENV FANFARR_API_UPSTREAM=http://backend:8686
USER 1000:1000
EXPOSE 8687
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD ["wget", "-q", "--spider", "http://127.0.0.1:8687/healthz"]
