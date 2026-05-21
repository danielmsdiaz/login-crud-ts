FROM node:20-alpine

# Instalar OpenSSL (necessário para o Prisma no Alpine)
RUN apk add --no-cache openssl

WORKDIR /app

# Copiar dependências primeiro (cache de camadas do Docker)
COPY package.json package-lock.json ./
COPY prisma ./prisma/

RUN npm ci

# Gerar o Prisma Client para o ambiente correto
RUN npx prisma generate

# Copiar o restante do código
COPY . .

EXPOSE 4000

# Iniciar com ts-node (dev)
CMD ["npx", "nodemon", "-e", "json,ts", "src/server.ts"]
