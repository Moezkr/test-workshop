# Workshop image: needs node_modules + source so participants can edit and rebuild OFFLINE.
# Slimmed: alpine base, npm cache never stored in a layer, Next build cache removed.
FROM node:22-alpine
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund --cache /tmp/npm-cache && rm -rf /tmp/npm-cache
COPY . .
RUN npm run build && rm -rf .next/cache
EXPOSE 3000
CMD ["npm", "run", "start"]
