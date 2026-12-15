FROM node:24-bookworm-slim AS dev

WORKDIR /app

COPY package*.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund --loglevel=error

COPY . .

EXPOSE 3000

CMD ["npm", "run", "start:dev"]

# --- Etapa de producción (solo se ejecuta si compilas para desplegar) ---
FROM dev AS build
RUN npm run build && npm prune --omit=dev --no-audit --no-fund --loglevel=error

FROM node:24-bookworm-slim AS prod

WORKDIR /app

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

USER node

EXPOSE 3000

CMD ["node", "dist/main.js"]
