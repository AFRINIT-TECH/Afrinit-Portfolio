# Stage 1: Build the React/Vite frontend
FROM node:22-slim AS frontend-builder

WORKDIR /src/afrinit-web

COPY afrinit-web/package.json afrinit-web/package-lock.json ./
RUN npm ci

COPY afrinit-web/ ./
RUN npm run build

# Stage 2: Build the Go Fiber backend
FROM golang:1.24-alpine AS backend-builder

WORKDIR /src/Backend

COPY Backend/go.mod Backend/go.sum ./
RUN go mod download

COPY Backend/ ./
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/server .

# Stage 3: Minimal runtime image serving both backend API and static SPA
FROM alpine:3.21 AS runtime

RUN apk add --no-cache ca-certificates tzdata \
  && adduser -D -H -u 10001 appuser

WORKDIR /app

COPY --from=backend-builder /out/server /app/server
COPY --from=frontend-builder /src/afrinit-web/dist /app/static

RUN mkdir -p /app/uploads && chown -R appuser:appuser /app

USER appuser

ENV APP_PORT=3000 \
    STATIC_DIR=/app/static \
    UPLOAD_DIR=/app/uploads

EXPOSE 3000

CMD ["/app/server"]
