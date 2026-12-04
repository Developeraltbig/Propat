FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
COPY shared/ /app/shared/
RUN npm run build

FROM node:22-alpine AS backend-dependencies
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8080
WORKDIR /app/backend
COPY --from=backend-dependencies /app/backend/node_modules ./node_modules
COPY backend/package.json backend/package-lock.json ./
COPY backend/src/ ./src/
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist
EXPOSE 8080
CMD ["node", "src/server.js"]
