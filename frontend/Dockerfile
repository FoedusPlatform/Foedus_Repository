FROM node:22-bookworm-slim AS base

WORKDIR /app

COPY package*.json ./

RUN npm ci

FROM base AS development

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]

FROM base AS build

COPY . .

RUN npm run build