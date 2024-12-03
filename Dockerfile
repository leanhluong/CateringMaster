FROM node:20-alpine

WORKDIR /app

COPY package.json yarn.lock ./
RUN npm run install

COPY . .

RUN npm run build

ENV NODE_ENV=production

EXPOSE 3000

CMD ["node", "server.js"]