# Admin site for TranscriptAI, deployed on Fly.io as transcriptai-admin.
# Build stage: compile the React app. Runtime stage: serve it with server.mjs,
# which also forwards /api to the API and adds the API key on the server.
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/dist ./dist
COPY server.mjs ./

# The node image ships a non-root "node" user.
USER node

EXPOSE 8080

CMD ["node", "server.mjs"]
